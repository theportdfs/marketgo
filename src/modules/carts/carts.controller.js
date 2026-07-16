const cartsService = require('./carts.service');

async function getActiveCart(req, res, next) {
  try {
    const cart = await cartsService.getActiveCart({
      userId: req.user.id,
      storeId: req.body.storeId
    });
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

async function getCartById(req, res, next) {
  try {
    const cart = await cartsService.getCartById(req.params.id, req.user);
    if (!cart) {
      const error = new Error('Carrito no encontrado');
      error.status = 404;
      throw error;
    }

    res.json(cart);
  } catch (error) {
    next(error);
  }
}

async function addItem(req, res, next) {
  try {
    const cart = await cartsService.addItem(req.params.id, req.body, req.user);
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
}

async function addDirectItem(req, res, next) {
  try {
    const cart = await cartsService.addDirectItem({
      userId: req.user.id,
      storeId: req.body.storeId,
      productId: req.body.productId,
      quantity: req.body.quantity,
      unitPrice: req.body.unitPrice // opcional
    });
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
}

async function addMultipleDirectItems(req, res, next) {
  try {
    const cart = await cartsService.addMultipleDirectItems({
      userId: req.user.id,
      storeId: req.body.storeId,
      items: req.body.items // [{ productId, quantity, unitPrice }]
    });
    res.status(200).json(cart);
  } catch (error) {
    next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    const cart = await cartsService.updateItem(req.params.id, req.params.productId, req.body, req.user);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

async function removeItem(req, res, next) {
  try {
    const cart = await cartsService.removeItem(req.params.id, req.params.productId, req.user);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

async function applyCoupon(req, res, next) {
  try {
    const cart = await cartsService.applyCoupon(req.params.id, req.body, req.user);
    res.json(cart);
  } catch (error) {
    next(error);
  }
}

async function checkout(req, res, next) {
  try {
    const order = await cartsService.checkout(req.params.id, req.body, req.user);
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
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