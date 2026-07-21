const { sequelize } = require('../../config/database');
const { Order, OrderItem, StoreProduct, ProductBatch, OrderMessage, Store, Product } = require('../../database/models');
const socketService = require('../../shared/services/socket.service');

function generateOrderNumber() {
  return `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

async function create(payload, options = {}) {
  const useOwnTransaction = !options.transaction;
  const transaction = options.transaction || (await sequelize.transaction());

  try {
    const items = Array.isArray(payload.items) ? payload.items : Array.isArray(payload.orderItems) ? payload.orderItems : [];

    if (items.length === 0) {
      throw new Error('El pedido debe incluir al menos un producto');
    }

    const orderData = {
      userId: payload.userId || null,
      storeId: payload.storeId || null,
      couponId: payload.couponId || null,
      cartId: payload.cartId || null,
      orderNumber: payload.orderNumber || generateOrderNumber(),
      type: payload.type || 'online',
      status: payload.status || 'pending',
      fulfillmentType: payload.fulfillmentType,
      subtotal: payload.subtotal || 0,
      deliveryFee: payload.deliveryFee || 0,
      total: payload.total || 0,
      notes: payload.notes || null,
      paymentMethod: payload.paymentMethod || 'cash',
      paymentStatus: payload.paymentStatus || 'pending'
    };

    const order = await Order.create(orderData, { transaction });

    const orderItems = items.map((item) => ({
      orderId: order.id,
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal
    }));

    await OrderItem.bulkCreate(orderItems, { transaction });

    // Deduct Stock
    for (const item of items) {
      if (payload.storeId) {
        const storeProduct = await StoreProduct.findOne({
          where: { storeId: payload.storeId, productId: item.productId },
          transaction
        });

        if (storeProduct) {
          let remaining = item.quantity;
          
          const { Op } = require('sequelize');
          const batches = await ProductBatch.findAll({
            where: { 
              storeProductId: storeProduct.id,
              quantity: { [Op.gt]: 0 }
            },
            transaction
          });

          // Sort: NULL expiration dates first, then by closest expiration date
          batches.sort((a, b) => {
            if (!a.expirationDate && !b.expirationDate) return 0;
            if (!a.expirationDate) return -1;
            if (!b.expirationDate) return 1;
            return new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime();
          });

          for (const batch of batches) {
            if (remaining <= 0) break;
            
            if (batch.quantity > 0) {
              const deduct = Math.min(batch.quantity, remaining);
              batch.quantity -= deduct;
              remaining -= deduct;
              
              await batch.save({ transaction });
            }
          }

          if (remaining > 0) {
            storeProduct.stock = Math.max(0, storeProduct.stock - remaining);
          }
          await storeProduct.save({ transaction });

          // Emitir actualización por sockets si no estamos en test
          if (socketService.emitStockUpdate) {
            socketService.emitStockUpdate(payload.storeId, item.productId, 'updated');
          }
        }
      }
    }

    if (useOwnTransaction) {
      await transaction.commit();
    }

    const completeOrder = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items' },
        { model: require('../../database/models').Store, as: 'store' }
      ],
      transaction
    });

    if (socketService.emitNewOrder && payload.storeId) {
      // Emit the new order after it's committed
      // Note: emitNewOrder requires order to be committed, so we might want to do it after commit if useOwnTransaction is true
      if (useOwnTransaction) {
        socketService.emitNewOrder(payload.storeId, completeOrder);
      } else {
        // If passing transaction, we trust the caller to commit shortly, 
        // but for safety we can just emit it now.
        socketService.emitNewOrder(payload.storeId, completeOrder);
      }
    }

    return completeOrder;
  } catch (error) {
    if (useOwnTransaction) {
      await transaction.rollback();
    }
    throw error;
  }
}

async function getStoreOrders(storeId) {
  return Order.findAll({
    where: { storeId },
    include: [
      { 
        model: OrderItem, 
        as: 'items',
        include: [{ model: require('../../database/models').Product, as: 'product' }]
      }
    ],
    order: [['createdAt', 'DESC']]
  });
}

async function getCustomerOrders(userId) {
  return Order.findAll({
    where: { userId },
    include: [
      { 
        model: OrderItem, 
        as: 'items',
        include: [{ model: require('../../database/models').Product, as: 'product' }]
      },
      { model: require('../../database/models').Store, as: 'store' }
    ],
    order: [['createdAt', 'DESC']]
  });
}

async function getActiveCustomerOrder(userId) {
  const { Op } = require('sequelize');
  return Order.findOne({
    where: { 
      userId,
      status: {
        [Op.in]: ['pending', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery']
      }
    },
    include: [
      { 
        model: OrderItem, 
        as: 'items',
        include: [{ model: require('../../database/models').Product, as: 'product' }]
      },
      { model: require('../../database/models').Store, as: 'store' }
    ],
    order: [['createdAt', 'DESC']]
  });
}

async function updateOrderStatus(orderId, status, storeId) {
  const order = await Order.findOne({ where: { id: orderId, storeId } });
  if (!order) {
    const error = new Error('Orden no encontrada en esta tienda');
    error.status = 404;
    throw error;
  }
  
  order.status = status;
  await order.save();
  return order;
}

async function getStoreStats(storeId) {
  const orders = await Order.findAll({
    where: { 
      storeId,
      status: 'delivered' // Only count delivered orders for revenue
    },
    include: [
      { 
        model: OrderItem, 
        as: 'items',
        include: [{ model: require('../../database/models').Product, as: 'product' }]
      }
    ]
  });

  let totalRevenue = 0;
  const productSales = {};

  orders.forEach(order => {
    totalRevenue += parseFloat(order.total);
    order.items.forEach(item => {
      const pId = item.productId;
      if (!productSales[pId]) {
        productSales[pId] = {
          product: item.product,
          quantitySold: 0,
          revenue: 0
        };
      }
      productSales[pId].quantitySold += item.quantity;
      productSales[pId].revenue += parseFloat(item.lineTotal);
    });
  });

  const sortedProducts = Object.values(productSales).sort((a, b) => b.quantitySold - a.quantitySold);

  return {
    totalOrders: orders.length,
    totalRevenue,
    topProducts: sortedProducts.slice(0, 5),
    worstProducts: sortedProducts.slice(-5).reverse()
  };
}

async function getOrderChat(orderId, user) {
  const order = await Order.findByPk(orderId, {
    include: [{ model: Store, as: 'store' }]
  });
  if (!order) throw new Error('Pedido no encontrado');

  if (order.userId !== user.id && order.store?.merchantId !== user.id) {
    throw new Error('No autorizado');
  }

  return OrderMessage.findAll({
    where: { orderId },
    order: [['createdAt', 'ASC']]
  });
}

async function sendOrderMessage(orderId, text, user, isSystem = false) {
  const order = await Order.findByPk(orderId, {
    include: [{ model: Store, as: 'store' }]
  });
  if (!order) throw new Error('Pedido no encontrado');

  let senderType = 'customer';
  if (order.store?.merchantId === user.id) senderType = 'merchant';
  else if (order.userId !== user.id) throw new Error('No autorizado');

  const message = await OrderMessage.create({
    orderId,
    senderType,
    message: text,
    isSystem
  });

  if (socketService.getIO) {
    try {
      const io = socketService.getIO();
      const messageData = message.toJSON ? message.toJSON() : message;
      io.to(`order:${orderId}`).emit('chat_message', messageData);
      io.to(`store:${order.storeId}`).emit('chat_message', messageData);
      io.to(`user:${order.userId}`).emit('chat_message', messageData);
      if (order.store?.merchantId) {
        io.to(`user:${order.store.merchantId}`).emit('chat_message', messageData);
      }
    } catch (e) {
      console.log('Socket no inicializado', e.message);
    }
  }

  return message;
}

async function addOrderItem(orderId, payload, user) {
  const transaction = await sequelize.transaction();
  try {
    const order = await Order.findByPk(orderId, {
      include: [
        { model: Store, as: 'store' },
        { model: OrderItem, as: 'items' }
      ],
      transaction
    });

    if (!order) throw new Error('Pedido no encontrado');
    if (order.status === 'delivered' || order.status === 'cancelled') {
      throw new Error('No se puede modificar un pedido finalizado');
    }

    // Determine who is editing
    let editor = 'El cliente';
    if (order.store?.merchantId === user.id) editor = 'El tendero';
    else if (order.userId !== user.id) throw new Error('No autorizado');

    const product = await Product.findByPk(payload.productId, { transaction });
    if (!product) throw new Error('Producto no encontrado');

    const quantity = parseInt(payload.quantity) || 1;
    const unitPrice = parseFloat(payload.unitPrice) || parseFloat(product.price);
    const lineTotal = quantity * unitPrice;

    // Create item
    const newItem = await OrderItem.create({
      orderId: order.id,
      productId: product.id,
      quantity,
      unitPrice,
      lineTotal
    }, { transaction });

    // Update order totals
    order.subtotal = parseFloat(order.subtotal) + lineTotal;
    order.total = parseFloat(order.total) + lineTotal;
    await order.save({ transaction });

    // System Message
    await OrderMessage.create({
      orderId,
      senderType: editor === 'El tendero' ? 'merchant' : 'customer',
      message: `${editor} añadió ${quantity}x ${product.name} al pedido.`,
      isSystem: true
    }, { transaction });

    await transaction.commit();

    const updatedOrder = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] },
        { model: Store, as: 'store' }
      ]
    });

    if (socketService.getIO) {
      try {
        const io = socketService.getIO();
        io.to(`order:${orderId}`).emit('order_updated', updatedOrder);
        io.to(`store:${order.storeId}`).emit('order_updated', updatedOrder);
        io.to(`user:${order.userId}`).emit('order_updated', updatedOrder);
        if (order.store?.merchantId) {
          io.to(`user:${order.store.merchantId}`).emit('order_updated', updatedOrder);
        }
        
        const chatMsg = { 
          orderId, 
          senderType: editor === 'El tendero' ? 'merchant' : 'customer', 
          message: `${editor} añadió ${quantity}x ${product.name} al pedido.`,
          isSystem: true,
          createdAt: new Date()
        };
        io.to(`order:${orderId}`).emit('chat_message', chatMsg);
        io.to(`store:${order.storeId}`).emit('chat_message', chatMsg);
        io.to(`user:${order.userId}`).emit('chat_message', chatMsg);
        if (order.store?.merchantId) {
          io.to(`user:${order.store.merchantId}`).emit('chat_message', chatMsg);
        }
      } catch (e) {}
    }

    return updatedOrder;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

async function getActiveChats(user) {
  const { Op } = require('sequelize');
  
  // Find store if user is merchant
  const store = await Store.findOne({ where: { merchantId: user.id } });
  
  const whereClause = {
    status: {
      [Op.in]: ['pending', 'confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery']
    }
  };

  // User is either the customer or the merchant
  if (store) {
    whereClause[Op.or] = [
      { storeId: store.id },
      { userId: user.id }
    ];
  } else {
    whereClause.userId = user.id;
  }

  const orders = await Order.findAll({
    where: whereClause,
    include: [
      {
        model: OrderMessage,
        as: 'messages',
        required: true // Only return orders that have messages
      },
      { model: Store, as: 'store' },
      { model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }
    ],
    order: [['createdAt', 'DESC']]
  });

  return orders;
}

module.exports = {
  create,
  getStoreOrders,
  getCustomerOrders,
  getActiveCustomerOrder,
  updateOrderStatus,
  getStoreStats,
  getOrderChat,
  sendOrderMessage,
  addOrderItem,
  getActiveChats
};
