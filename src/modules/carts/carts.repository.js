const { sequelize } = require('../../config/database');
const { Cart, CartItem, Product, StoreProduct, Coupon, Order } = require('../../database/models');
const ordersRepository = require('../orders/orders.repository');
const RESPONSE_CODES = require('../../shared/constants/messages');

function calculateTotals(items, coupon) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.lineTotal), 0);
  let discountTotal = 0;

  if (coupon) {
    const discountValue = Number(coupon.discountValue);
    if (coupon.discountType === 'percent') {
      discountTotal = subtotal * (discountValue / 100);
      if (coupon.maxDiscount != null) {
        discountTotal = Math.min(discountTotal, Number(coupon.maxDiscount));
      }
    } else {
      discountTotal = discountValue;
    }
    discountTotal = Math.min(discountTotal, subtotal);
  }

  return {
    subtotal,
    discountTotal,
    total: Math.max(subtotal - discountTotal, 0)
  };
}

async function getActiveCart({ userId, storeId }) {
  const where = {
    userId,
    status: 'active'
  };

  if (storeId) {
    where.storeId = storeId;
  }

  return Cart.findOne({
    where,
    include: [
      { model: CartItem, as: 'items', include: [{ model: Product, as: 'product' }] },
      { model: Coupon, as: 'coupon' }
    ]
  });
}

function assertCartAccess(cart, currentUser) {
  if (!currentUser) {
    const error = new Error('Se requiere autenticación');
    error.status = 401;
    throw error;
  }

  if (currentUser.role === 'admin') {
    return;
  }

  if (String(cart.userId) !== String(currentUser.id)) {
    const error = new Error('No tienes acceso a este carrito');
    error.status = 403;
    throw error;
  }
}

async function createOrGetCart(payload) {
  const existingCart = await getActiveCart(payload);
  if (existingCart) {
    return existingCart;
  }

  return Cart.create({
    userId: payload.userId,
    storeId: payload.storeId || null,
    status: 'active'
  });
}

async function getCartById(id, currentUser) {
  const cart = await Cart.findByPk(id, {
    include: [
      { model: CartItem, as: 'items', include: [{ model: Product, as: 'product' }] },
      { model: Coupon, as: 'coupon' }
    ]
  });

  if (cart) {
    assertCartAccess(cart, currentUser);
  }

  return cart;
}

async function addItem(cartId, payload, currentUser) {
  const transaction = await sequelize.transaction();

  try {
    const cart = await Cart.findByPk(cartId, { transaction });
    if (!cart) {
      const error = new Error('Carrito no encontrado');
      error.status = 404;
      throw error;
    }

    assertCartAccess(cart, currentUser);

    const product = await Product.findByPk(payload.productId, { transaction });
    if (!product) {
      const error = new Error('Producto no encontrado');
      error.status = 404;
      throw error;
    }

    let storeProductPrice = 0;
    let storeProduct = null;
    if (cart.storeId) {
      storeProduct = await StoreProduct.findOne({
        where: { storeId: cart.storeId, productId: product.id },
        transaction
      });
      if (storeProduct) {
        storeProductPrice = storeProduct.price;
      }
    }

    const quantity = Number(payload.quantity || 1);
    const unitPrice = Number(payload.unitPrice || storeProductPrice);
    const existingItem = await CartItem.findOne({
      where: { cartId, productId: payload.productId },
      transaction
    });

    const totalRequested = existingItem ? existingItem.quantity + quantity : quantity;
    if (storeProduct && storeProduct.stock < totalRequested) {
      const error = new Error(`No hay stock suficiente para ${product.name}`);
      error.status = 400;
      throw error;
    }

    if (existingItem) {
      existingItem.quantity += quantity;
      existingItem.unitPrice = unitPrice;
      existingItem.lineTotal = existingItem.quantity * unitPrice;
      existingItem.productName = product.name;
      existingItem.productImageUrl = product.imageUrl;
      await existingItem.save({ transaction });
    } else {
      await CartItem.create(
        {
          cartId,
          productId: product.id,
          productName: product.name,
          productImageUrl: product.imageUrl,
          quantity,
          unitPrice,
          lineTotal: quantity * unitPrice
        },
        { transaction }
      );
    }

    const cartItems = await CartItem.findAll({ where: { cartId }, transaction });
    const coupon = cart.couponId ? await Coupon.findByPk(cart.couponId, { transaction }) : null;
    const totals = calculateTotals(cartItems, coupon);

    await cart.update(
      {
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        total: totals.total
      },
      { transaction }
    );

    await transaction.commit();

    return getCartById(cartId, currentUser);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function updateItem(cartId, productId, payload, currentUser) {
  const transaction = await sequelize.transaction();

  try {
    const cart = await Cart.findByPk(cartId, { transaction });
    if (!cart) {
      const error = new Error('Carrito no encontrado');
      error.status = 404;
      throw error;
    }

    assertCartAccess(cart, currentUser);

    const item = await CartItem.findOne({ where: { cartId, productId }, transaction });
    if (!item) {
      const error = new Error('Producto no encontrado en el carrito');
      error.status = 404;
      throw error;
    }

    const quantity = Number(payload.quantity);
    if (Number.isNaN(quantity) || quantity < 1) {
      const error = new Error('La cantidad debe ser mayor a cero');
      error.status = 400;
      throw error;
    }

    if (cart.storeId) {
      const storeProduct = await StoreProduct.findOne({
        where: { storeId: cart.storeId, productId },
        transaction
      });
      if (storeProduct && storeProduct.stock < quantity) {
        const error = new Error(`No hay stock suficiente para esta cantidad`);
        error.status = 400;
        throw error;
      }
    }

    item.quantity = quantity;
    item.lineTotal = quantity * Number(item.unitPrice);
    await item.save({ transaction });

    const cartItems = await CartItem.findAll({ where: { cartId }, transaction });
    const coupon = cart.couponId ? await Coupon.findByPk(cart.couponId, { transaction }) : null;
    const totals = calculateTotals(cartItems, coupon);

    await cart.update(
      {
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        total: totals.total
      },
      { transaction }
    );

    await transaction.commit();

    return getCartById(cartId, currentUser);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function removeItem(cartId, productId, currentUser) {
  const transaction = await sequelize.transaction();

  try {
    const cart = await Cart.findByPk(cartId, { transaction });
    if (!cart) {
      const error = new Error('Carrito no encontrado');
      error.status = 404;
      throw error;
    }

    assertCartAccess(cart, currentUser);

    await CartItem.destroy({ where: { cartId, productId }, transaction });

    if (cart) {
      const cartItems = await CartItem.findAll({ where: { cartId }, transaction });
      const coupon = cart.couponId ? await Coupon.findByPk(cart.couponId, { transaction }) : null;
      const totals = calculateTotals(cartItems, coupon);

      await cart.update(
        {
          subtotal: totals.subtotal,
          discountTotal: totals.discountTotal,
          total: totals.total
        },
        { transaction }
      );
    }

    await transaction.commit();

    return getCartById(cartId, currentUser);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function applyCoupon(cartId, payload, currentUser) {
  const transaction = await sequelize.transaction();

  try {
    const cart = await Cart.findByPk(cartId, { transaction });
    if (!cart) {
      const error = new Error('Carrito no encontrado');
      error.status = 404;
      throw error;
    }

    assertCartAccess(cart, currentUser);

    const coupon = await Coupon.findOne({
      where: {
        code: payload.code,
        isActive: true
      },
      transaction
    });

    if (!coupon) {
      const error = new Error('Cupón inválido o no existente');
      error.status = 404;
      error.code = RESPONSE_CODES.ERRORS.COUPON_INVALID;
      throw error;
    }

    // Security check: If coupon is assigned to a specific user, only that user can apply it!
    if (coupon.userId && Number(coupon.userId) !== Number(currentUser.id)) {
      const error = new Error('Este cupón es exclusivo y pertenece a otro usuario');
      error.status = 403;
      error.code = RESPONSE_CODES.ERRORS.COUPON_EXCLUSIVE_USER;
      throw error;
    }

    if (coupon.storeId && cart.storeId && Number(coupon.storeId) !== Number(cart.storeId)) {
      const error = new Error('El cupón no aplica para esta tienda');
      error.status = 400;
      error.code = RESPONSE_CODES.ERRORS.COUPON_WRONG_STORE;
      throw error;
    }

    if (coupon.usageLimit && Number(coupon.usageCount) >= Number(coupon.usageLimit)) {
      const error = new Error('El cupón ya alcanzó su límite de uso');
      error.status = 400;
      error.code = RESPONSE_CODES.ERRORS.COUPON_LIMIT_REACHED;
      throw error;
    }

    const now = new Date();
    if (coupon.startsAt && now < new Date(coupon.startsAt)) {
      const error = new Error('El cupón todavía no está activo');
      error.status = 400;
      error.code = RESPONSE_CODES.ERRORS.COUPON_NOT_ACTIVE_YET;
      throw error;
    }

    if (coupon.endsAt && now > new Date(coupon.endsAt)) {
      const error = new Error('El cupón ya expiró');
      error.status = 400;
      error.code = RESPONSE_CODES.ERRORS.COUPON_EXPIRED;
      throw error;
    }

    const cartItems = await CartItem.findAll({ where: { cartId }, transaction });
    const totals = calculateTotals(cartItems, coupon);

    await cart.update(
      {
        couponId: coupon.id,
        subtotal: totals.subtotal,
        discountTotal: totals.discountTotal,
        total: totals.total
      },
      { transaction }
    );

    await transaction.commit();

    return getCartById(cartId, currentUser);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function checkout(cartId, payload, currentUser) {
  const transaction = await sequelize.transaction();

  try {
    const cart = await Cart.findByPk(cartId, {
      include: [{ model: CartItem, as: 'items' }],
      transaction
    });

    if (!cart) {
      const error = new Error('Carrito no encontrado');
      error.status = 404;
      throw error;
    }

    assertCartAccess(cart, currentUser);

    if (!cart.items || cart.items.length === 0) {
      const error = new Error('El carrito está vacío');
      error.status = 400;
      throw error;
    }

    const order = await ordersRepository.create(
      {
        userId: cart.userId,
        storeId: cart.storeId,
        couponId: cart.couponId,
        cartId: cart.id,
        fulfillmentType: payload.fulfillmentType,
        subtotal: cart.subtotal,
        deliveryFee: payload.deliveryFee || 0,
        total: Number(cart.total) + Number(payload.deliveryFee || 0),
        notes: payload.notes || cart.notes,
        paymentMethod: payload.paymentMethod || 'cash',
        paymentVoucherUrl: payload.paymentVoucherUrl || null,
        status: 'pending',
        items: cart.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal
        }))
      },
      { transaction }
    );

    await cart.update(
      {
        status: 'converted',
        convertedOrderId: order.id
      },
      { transaction }
    );

    await transaction.commit();

    return order;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

module.exports = {
  getActiveCart,
  createOrGetCart,
  getCartById,
  addItem,
  updateItem,
  removeItem,
  applyCoupon,
  checkout
};