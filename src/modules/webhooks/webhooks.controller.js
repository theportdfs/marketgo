const webhooksService = require('./webhooks.service');

// Verify Token used by Meta to validate the Webhook URL
// In production, this should be in an environment variable (e.g. process.env.META_WEBHOOK_VERIFY_TOKEN)
const VERIFY_TOKEN = 'mi_token_secreto_123';

/**
 * Handle GET request for Webhook Verification from Meta
 */
function verifyWebhook(req, res, next) {
  try {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
      if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('Webhook de Meta verificado correctamente.');
        return res.status(200).send(challenge);
      } else {
        return res.status(403).send('Forbidden');
      }
    }
    
    return res.status(400).send('Bad Request');
  } catch (error) {
    next(error);
  }
}

/**
 * Handle POST request for incoming WhatsApp messages
 */
function handleIncomingMessage(req, res) {
  // CRITICAL: Always respond with 200 OK immediately to Meta
  // so they know the message was received and don't retry sending it.
  res.status(200).send('EVENT_RECEIVED');

  // Process the payload asynchronously
  const payload = req.body;
  
  if (payload) {
    webhooksService.processWhatsappWebhook(payload).catch((err) => {
      console.error('Error no capturado procesando Webhook:', err);
    });
  }
}

module.exports = {
  verifyWebhook,
  handleIncomingMessage
};
