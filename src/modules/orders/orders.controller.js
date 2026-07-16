const ordersService = require('./orders.service');

async function createOrder(req, res, next) {
  try {
    const order = await ordersService.createOrder(req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

async function getStoreOrders(req, res, next) {
  try {
    // req.user.id is the merchant ID
    const orders = await ordersService.getStoreOrders(req.user.id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

async function getCustomerOrders(req, res, next) {
  try {
    // req.user.id is the customer ID
    const orders = await ordersService.getCustomerOrders(req.user.id);
    res.json(orders);
  } catch (error) {
    next(error);
  }
}

async function getActiveCustomerOrder(req, res, next) {
  try {
    const order = await ordersService.getActiveCustomerOrder(req.user.id);
    res.json(order || null);
  } catch (error) {
    next(error);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    // req.user.id is the merchant ID
    const { status } = req.body;
    const order = await ordersService.updateOrderStatus(req.user.id, req.params.id, status);
    res.json(order);
  } catch (error) {
    next(error);
  }
}

async function getStoreStats(req, res, next) {
  try {
    const stats = await ordersService.getStoreStats(req.user.id);
    res.json(stats);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrder,
  getStoreOrders,
  getCustomerOrders,
  getActiveCustomerOrder,
  updateOrderStatus,
  getStoreStats
};
