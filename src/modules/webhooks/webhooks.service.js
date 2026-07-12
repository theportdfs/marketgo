const { Order } = require('../../database/models');
const socketService = require('../../shared/services/socket.service');

/**
 * Process incoming WhatsApp Webhook payload
 * Expects a standard Meta WhatsApp Cloud API JSON structure.
 */
async function processWhatsappWebhook(payload) {
  try {
    // Navigate Meta's deeply nested payload structure
    // e.g. payload.entry[0].changes[0].value.messages[0]
    if (payload.object === 'whatsapp_business_account' && payload.entry) {
      for (const entry of payload.entry) {
        if (!entry.changes) continue;
        
        for (const change of entry.changes) {
          const value = change.value;
          
          if (value && value.messages) {
            for (const message of value.messages) {
              // We only care about interactive button replies
              if (message.type === 'interactive' && message.interactive && message.interactive.type === 'button_reply') {
                const buttonReply = message.interactive.button_reply;
                const buttonId = buttonReply.id; // e.g. "confirm_order_15"
                
                await handleButtonReply(buttonId, message);
              }
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Error procesando webhook de WhatsApp:', error);
    // Notice: We don't throw the error back to the controller
    // because we want the controller to always respond 200 OK to Meta
  }
}

async function handleButtonReply(buttonId, messageContext) {
  // Validate button action type
  if (buttonId && buttonId.startsWith('confirm_order_')) {
    // Extract Order ID
    const orderId = buttonId.split('confirm_order_')[1];
    
    if (orderId) {
      // Find the order
      const order = await Order.findByPk(orderId);
      
      if (order && order.status === 'pending') {
        // Update status to confirmed
        order.status = 'confirmed';
        await order.save();
        
        // Emit Socket event to notify the frontend (Store and Customer)
        if (socketService.emitOrderStatusUpdated) {
          socketService.emitOrderStatusUpdated(order.storeId, order.id, order.status);
        }
        
        console.log(`Orden #${order.id} confirmada exitosamente vía WhatsApp Webhook.`);
      } else if (order) {
        console.log(`Orden #${order.id} ignorada. Estado actual: ${order.status}.`);
      } else {
        console.log(`Orden #${orderId} no encontrada al procesar confirmación.`);
      }
    }
  }
}

module.exports = {
  processWhatsappWebhook
};
