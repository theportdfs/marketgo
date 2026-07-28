const ordersService = require('./orders.service');

async function createOrder(req, res, next) {
  try {
    const order = await ordersService.createOrder(req.body);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
}

async function createPosOrder(req, res, next) {
  try {
    const order = await ordersService.createPosOrder(req.body, req.user);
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

async function getOrderChat(req, res, next) {
  try {
    const messages = await ordersService.getOrderChat(req.params.id, req.user);
    res.json(messages);
  } catch (error) {
    next(error);
  }
}

async function sendOrderMessage(req, res, next) {
  try {
    const message = await ordersService.sendOrderMessage(req.params.id, req.body.message, req.user);
    res.status(201).json(message);
  } catch (error) {
    next(error);
  }
}

async function addOrderItem(req, res, next) {
  try {
    const order = await ordersService.addOrderItem(req.params.id, req.body, req.user);
    res.json(order);
  } catch (error) {
    next(error);
  }
}

async function getActiveChats(req, res, next) {
  try {
    const chats = await ordersService.getActiveChats(req.user);
    res.json(chats);
  } catch (error) {
    next(error);
  }
}

async function getFrequentBundle(req, res, next) {
  try {
    const bundle = await ordersService.getFrequentBundle(req.user.id);
    res.json(bundle || null);
  } catch (error) {
    next(error);
  }
}

async function getCustomerLoyalties(req, res, next) {
  try {
    const loyalties = await ordersService.getCustomerLoyalties(req.user.id);
    res.json(loyalties);
  } catch (error) {
    next(error);
  }
}

async function proposeAdjustment(req, res, next) {
  try {
    const order = await ordersService.proposeAdjustment(req.user.id, req.params.id, req.body);
    res.json(order);
  } catch (error) {
    next(error);
  }
}

async function respondAdjustment(req, res, next) {
  try {
    const order = await ordersService.respondAdjustment(req.user.id, req.params.id, req.body);
    res.json(order);
  } catch (error) {
    next(error);
  }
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
