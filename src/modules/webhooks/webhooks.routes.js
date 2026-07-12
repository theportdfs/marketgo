const { Router } = require('express');
const webhooksController = require('./webhooks.controller');

const router = Router();

// Endpoint for Meta to verify the webhook URL
router.get('/whatsapp', webhooksController.verifyWebhook);

// Endpoint for receiving WhatsApp messages from Meta
router.post('/whatsapp', webhooksController.handleIncomingMessage);

module.exports = router;
