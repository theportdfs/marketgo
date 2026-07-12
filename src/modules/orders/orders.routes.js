const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const { createOrder, getStoreOrders, getCustomerOrders, updateOrderStatus, getStoreStats } = require('./orders.controller');

const router = Router();

router.post('/', verifyToken, createOrder);
router.get('/store/stats', verifyToken, getStoreStats);
router.get('/store', verifyToken, getStoreOrders);
router.get('/me', verifyToken, getCustomerOrders);
router.patch('/:id/status', verifyToken, updateOrderStatus);

module.exports = router;
