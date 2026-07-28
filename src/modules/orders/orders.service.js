const ordersRepository = require('./orders.repository');

async function createOrder(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('No se recibió información del pedido');
  }

  return ordersRepository.create(payload);
}

async function createPosOrder(payload, merchantUser) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('No se recibió información del pedido');
  }

  let storeId = merchantUser.storeId;
  if (!storeId) {
    const store = await storesRepository.getByMerchantId(merchantUser.id);
    if (store) storeId = store.id;
  }

  if (!storeId && payload.storeId) {
    storeId = payload.storeId;
  }

  if (!storeId) {
    throw new Error('No tienes una tienda asignada para realizar ventas POS');
  }

  // POS orders are immediately delivered and paid in person
  const posPayload = {
    ...payload,
    storeId,
    cashierId: merchantUser.id,
    cashierTerminal: merchantUser.cashierTerminal || payload.cashierTerminal || 'Caja 1',
    userId: null,
    type: 'pos',
    status: 'delivered',
    paymentStatus: 'paid',
    fulfillmentType: 'pickup'
  };

  return ordersRepository.create(posPayload);
}

const storesRepository = require('../stores/stores.repository');
const socketService = require('../../shared/services/socket.service');
const paymentsService = require('../payments/payments.service');

async function getStoreOrders(merchantId) {
  const store = await storesRepository.getByMerchantId(merchantId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  return ordersRepository.getStoreOrders(store.id);
}

async function getCustomerOrders(userId) {
  return ordersRepository.getCustomerOrders(userId);
}

async function getActiveCustomerOrder(userId) {
  return ordersRepository.getActiveCustomerOrder(userId);
}

async function updateOrderStatus(merchantId, orderId, status) {
  const store = await storesRepository.getByMerchantId(merchantId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  
  const order = await ordersRepository.updateOrderStatus(orderId, status, store.id);
  
  // Emit Socket event to notify the frontend (Customer)
  if (socketService.emitOrderStatusUpdated) {
    socketService.emitOrderStatusUpdated(store.id, order.id, status);
  }
  
  // Payment gateway simulation logic
  if (['confirmed', 'preparing'].includes(status)) {
    await paymentsService.capturePayment(order.id);
  } else if (status === 'cancelled') {
    await paymentsService.refundPayment(order.id);
  }

  // Loyalty Stamp & Coupon Generation logic
  const { CustomerLoyalty, Coupon } = require('../../database/models');
  if (status === 'delivered' && order.userId && store.loyaltyEnabled) {
    try {
      const [loyalty] = await CustomerLoyalty.findOrCreate({
        where: { userId: order.userId, storeId: store.id },
        defaults: { stampsCount: 0 }
      });
      loyalty.stampsCount += 1;

      const threshold = store.loyaltyStampsThreshold || 10;
      if (loyalty.stampsCount >= threshold) {
        // Parse discount value from reward description (e.g. "$5.000 de descuento" -> 5000)
        let discountVal = 5000;
        const numMatch = (store.loyaltyRewardDescription || '').match(/(\d+[\.\d]*)/g);
        if (numMatch) {
          const parsed = parseFloat(numMatch.join('').replace(/\./g, ''));
          if (!isNaN(parsed) && parsed > 0) discountVal = parsed;
        }

        const couponCode = `FID-${store.slug.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

        await Coupon.create({
          userId: order.userId,
          storeId: store.id,
          code: couponCode,
          title: `Premio Cuponera: ${store.name}`,
          description: store.loyaltyRewardDescription || 'Descuento ganado por tu fidelidad',
          discountType: 'fixed',
          discountValue: discountVal,
          minSubtotal: 0,
          appliesTo: 'order',
          usageLimit: 1,
          usageCount: 0,
          isActive: true
        });

        // Reset stamps counter and increment rewards claimed
        loyalty.stampsCount = 0;
        loyalty.rewardsClaimed = (loyalty.rewardsClaimed || 0) + 1;
      }

      await loyalty.save();
    } catch (e) {
      console.error('Error al actualizar sellos de fidelidad o generar cupón:', e);
    }
  }

  return order;
}

async function getStoreStats(merchantId) {
  const store = await storesRepository.getByMerchantId(merchantId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  return ordersRepository.getStoreStats(store.id);
}

async function getOrderChat(orderId, user) {
  return ordersRepository.getOrderChat(orderId, user);
}

async function sendOrderMessage(orderId, text, user) {
  return ordersRepository.sendOrderMessage(orderId, text, user);
}

async function addOrderItem(orderId, payload, user) {
  return ordersRepository.addOrderItem(orderId, payload, user);
}

async function getActiveChats(user) {
  return ordersRepository.getActiveChats(user);
}

async function getFrequentBundle(userId) {
  return ordersRepository.getFrequentBundle(userId);
}

async function getCustomerLoyalties(userId) {
  return ordersRepository.getCustomerLoyalties(userId);
}

async function proposeAdjustment(merchantId, orderId, payload) {
  const store = await storesRepository.getByMerchantId(merchantId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  return ordersRepository.proposeAdjustment(orderId, store.id, payload);
}

async function respondAdjustment(userId, orderId, payload) {
  return ordersRepository.respondAdjustment(orderId, userId, payload);
}

module.exports = {
  createOrder,
  createPosOrder,
  getStoreOrders,
  getCustomerOrders,
  getActiveCustomerOrder,
  updateOrderStatus,
  getStoreStats,
  getOrderChat,
  sendOrderMessage,
  addOrderItem,
  getActiveChats,
  getFrequentBundle,
  getCustomerLoyalties,
  proposeAdjustment,
  respondAdjustment
};
