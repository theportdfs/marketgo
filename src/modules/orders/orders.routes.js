const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const { createOrder, createPosOrder, getStoreOrders, getCustomerOrders, getActiveCustomerOrder, updateOrderStatus, getStoreStats, getOrderChat, sendOrderMessage, addOrderItem, getActiveChats, getFrequentBundle, getCustomerLoyalties, proposeAdjustment, respondAdjustment } = require('./orders.controller');

const router = Router();

router.post('/', verifyToken, createOrder);
router.post('/pos', verifyToken, createPosOrder);
router.get('/store/stats', verifyToken, getStoreStats);
router.get('/store', verifyToken, getStoreOrders);
router.get('/me/frequent-bundle', verifyToken, getFrequentBundle);
router.get('/me/loyalties', verifyToken, getCustomerLoyalties);
router.get('/me/active', verifyToken, getActiveCustomerOrder);
router.get('/me', verifyToken, getCustomerOrders);
router.get('/chats/active', verifyToken, getActiveChats);
router.patch('/:id/status', verifyToken, updateOrderStatus);
router.get('/:id/chat', verifyToken, getOrderChat);
router.post('/:id/chat', verifyToken, sendOrderMessage);
router.post('/:id/add-item', verifyToken, addOrderItem);
router.post('/:id/propose-adjustment', verifyToken, proposeAdjustment);
router.post('/:id/respond-adjustment', verifyToken, respondAdjustment);

module.exports = router;
