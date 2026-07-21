const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const { createOrder, createPosOrder, getStoreOrders, getCustomerOrders, getActiveCustomerOrder, updateOrderStatus, getStoreStats, getOrderChat, sendOrderMessage, addOrderItem, getActiveChats } = require('./orders.controller');

const router = Router();

router.post('/', verifyToken, createOrder);
router.post('/pos', verifyToken, createPosOrder);
router.get('/store/stats', verifyToken, getStoreStats);
router.get('/store', verifyToken, getStoreOrders);
router.get('/me', verifyToken, getCustomerOrders);
router.get('/me/active', verifyToken, getActiveCustomerOrder);
router.get('/chats/active', verifyToken, getActiveChats);
router.patch('/:id/status', verifyToken, updateOrderStatus);
router.get('/:id/chat', verifyToken, getOrderChat);
router.post('/:id/chat', verifyToken, sendOrderMessage);
router.post('/:id/add-item', verifyToken, addOrderItem);

module.exports = router;
