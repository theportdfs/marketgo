const cartsRepository = require('./carts.repository');
const paymentsService = require('../payments/payments.service');
const socketService = require('../../shared/services/socket.service');

async function getActiveCart(payload) {
  if (!payload || !payload.userId) {
    throw new Error('Se requiere userId para obtener el carrito');
  }

  return cartsRepository.createOrGetCart(payload);
}

async function getCartById(id, currentUser) {
  return cartsRepository.getCartById(id, currentUser);
}

async function addItem(cartId, payload, currentUser) {
  return cartsRepository.addItem(cartId, payload, currentUser);
}

async function addDirectItem(payload) {
  if (!payload || !payload.userId || !payload.productId || !payload.storeId) {
    throw new Error('Faltan datos requeridos para agregar al carrito');
  }
  
  // 1. Obtener o crear carrito activo para este usuario y tienda
  const cart = await cartsRepository.createOrGetCart({
    userId: payload.userId,
    storeId: payload.storeId
  });

  // 2. Agregar el item usando el repositorio (pasando un currentUser simulado para validación)
  return cartsRepository.addItem(cart.id, payload, { id: payload.userId, role: 'customer' });
}

async function addMultipleDirectItems(payload) {
  if (!payload || !payload.userId || !payload.storeId || !payload.items || !Array.isArray(payload.items)) {
    throw new Error('Faltan datos requeridos para agregar múltiples items');
  }

  const cart = await cartsRepository.createOrGetCart({
    userId: payload.userId,
    storeId: payload.storeId
  });

  const currentUser = { id: payload.userId, role: 'customer' };
  
  // Could optimize by doing bulkAdd in repository, but for now loop is fine
  for (const item of payload.items) {
    await cartsRepository.addItem(cart.id, item, currentUser);
  }

  return cartsRepository.getCartById(cart.id, currentUser);
}

async function updateItem(cartId, productId, payload, currentUser) {
  return cartsRepository.updateItem(cartId, productId, payload, currentUser);
}

async function removeItem(cartId, productId, currentUser) {
  return cartsRepository.removeItem(cartId, productId, currentUser);
}

async function applyCoupon(cartId, payload, currentUser) {
  return cartsRepository.applyCoupon(cartId, payload, currentUser);
}

async function checkout(cartId, payload, currentUser) {
  if (!payload || !payload.fulfillmentType) {
    throw new Error('Se requiere fulfillmentType para confirmar la compra');
  }

  const cart = await cartsRepository.getCartById(cartId, currentUser);
  if (!cart) throw new Error('Carrito no encontrado');

  let paymentStatus = 'pending';
  
  if (payload.paymentMethod === 'card_simulated') {
    const result = await paymentsService.processAuthorization(cart.total, payload.cardToken);
    if (!result.success) {
      const err = new Error(result.error || 'Pago rechazado');
      err.status = 400;
      throw err;
    }
    paymentStatus = 'authorized';
  }

  // Inject payment data into payload for the repository
  payload.paymentStatus = paymentStatus;

  const order = await cartsRepository.checkout(cartId, payload, currentUser);

  // Emitir evento de socket para el merchant
  socketService.emitNewOrder(cart.storeId, order);

  return order;
}

module.exports = {
  getActiveCart,
  getCartById,
  addItem,
  addDirectItem,
  addMultipleDirectItems,
  updateItem,
  removeItem,
  applyCoupon,
  checkout
};