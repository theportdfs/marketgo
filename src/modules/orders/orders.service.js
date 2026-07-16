const ordersRepository = require('./orders.repository');

async function createOrder(payload) {
  if (!payload || typeof payload !== 'object') {
    throw new Error('No se recibió información del pedido');
  }

  return ordersRepository.create(payload);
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

module.exports = {
  createOrder,
  getStoreOrders,
  getCustomerOrders,
  getActiveCustomerOrder,
  updateOrderStatus,
  getStoreStats
};
