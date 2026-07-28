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
      paymentStatus: payload.paymentStatus || 'pending',
      cashierId: payload.cashierId || null,
      cashierTerminal: payload.cashierTerminal || null,
      paymentVoucherUrl: payload.paymentVoucherUrl || null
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

    const completeOrder = await Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items' },
        { model: require('../../database/models').Store, as: 'store' }
      ],
      transaction
    });

    if (useOwnTransaction) {
      await transaction.commit();
    }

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
  const { Op } = require('sequelize');
  
  // Obtener pedidos de los últimos 7 días y los entregados en general
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const orders = await Order.findAll({
    where: { 
      storeId,
      status: 'delivered' // Solo contamos entregados para los ingresos totales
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
  let posRevenue = 0;
  let onlineRevenue = 0;
  
  let totalOrders = orders.length;
  let posOrders = 0;
  let onlineOrders = 0;

  const productSales = {};
  
  // Timeline para los últimos 7 días
  const timelineMap = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    timelineMap[dateStr] = { date: dateStr, pos: 0, online: 0 };
  }

  orders.forEach(order => {
    const orderTotal = parseFloat(order.total);
    totalRevenue += orderTotal;
    
    if (order.type === 'pos') {
      posRevenue += orderTotal;
      posOrders++;
    } else {
      onlineRevenue += orderTotal;
      onlineOrders++;
    }

    // Agregar a timeline si es de los últimos 7 días
    const orderDateStr = new Date(order.createdAt).toISOString().split('T')[0];
    if (timelineMap[orderDateStr]) {
      if (order.type === 'pos') {
        timelineMap[orderDateStr].pos += orderTotal;
      } else {
        timelineMap[orderDateStr].online += orderTotal;
      }
    }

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
  
  // Ordenar timeline cronológicamente (de más antiguo a más reciente)
  const timeline = Object.values(timelineMap).sort((a, b) => new Date(a.date) - new Date(b.date));

  return {
    totalOrders,
    posOrders,
    onlineOrders,
    totalRevenue,
    posRevenue,
    onlineRevenue,
    timeline,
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

async function getFrequentBundle(userId) {
  const orders = await Order.findAll({
    where: { userId },
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product' }]
      },
      { model: Store, as: 'store' }
    ],
    order: [['createdAt', 'DESC']],
    limit: 30
  });

  if (!orders || orders.length === 0) return null;

  const currentHour = new Date().getHours();
  let timeLabel = 'Tu compra de siempre';
  if (currentHour >= 5 && currentHour < 12) {
    timeLabel = 'Tu desayuno de siempre 🥐☕';
  } else if (currentHour >= 12 && currentHour < 18) {
    timeLabel = 'Tu mecatás / merienda de siempre 🍪🧃';
  } else {
    timeLabel = 'Tu antojo de la noche 🍕🌙';
  }

  // Filter orders by time window if possible (+- 3 hours)
  const matchingTimeOrders = orders.filter(o => {
    const orderHour = new Date(o.createdAt).getHours();
    return Math.abs(orderHour - currentHour) <= 3;
  });

  const targetOrders = matchingTimeOrders.length > 0 ? matchingTimeOrders : orders;

  // Find most frequent store
  const storeCounts = {};
  targetOrders.forEach(o => {
    if (o.storeId) {
      storeCounts[o.storeId] = (storeCounts[o.storeId] || 0) + 1;
    }
  });

  let topStoreId = null;
  let maxStoreCount = 0;
  for (const sId in storeCounts) {
    if (storeCounts[sId] > maxStoreCount) {
      maxStoreCount = storeCounts[sId];
      topStoreId = parseInt(sId);
    }
  }

  if (!topStoreId) return null;

  // Get orders from top store
  const storeOrders = targetOrders.filter(o => o.storeId === topStoreId);
  const store = storeOrders[0].store;

  // Count product frequency
  const productMap = {};
  storeOrders.forEach(o => {
    o.items.forEach(item => {
      if (item.product) {
        const pId = item.productId;
        if (!productMap[pId]) {
          const rawProd = item.product.toJSON ? item.product.toJSON() : item.product;
          productMap[pId] = {
            product: {
              ...rawProd,
              price: item.unitPrice || rawProd.price || 0
            },
            count: 0,
            quantitySum: 0
          };
        }
        productMap[pId].count += 1;
        productMap[pId].quantitySum += item.quantity;
      }
    });
  });

  const sortedProducts = Object.values(productMap).sort((a, b) => b.count - a.count);
  const topBundleProducts = sortedProducts.slice(0, 3).map(p => ({
    product: p.product,
    quantity: Math.max(1, Math.round(p.quantitySum / p.count))
  }));

  if (topBundleProducts.length === 0) return null;

  return {
    store,
    label: timeLabel,
    items: topBundleProducts
  };
}

async function getCustomerLoyalties(userId) {
  const { CustomerLoyalty, Store } = require('../../database/models');
  return CustomerLoyalty.findAll({
    where: { userId },
    include: [{ model: Store, as: 'store' }]
  });
}

async function proposeAdjustment(orderId, storeId, payload) {
  const order = await Order.findOne({
    where: { id: orderId, storeId },
    include: [{ model: OrderItem, as: 'items', include: [{ model: Product, as: 'product' }] }]
  });

  if (!order) {
    throw new Error('Pedido no encontrado');
  }

  const { removedProductId, merchantNote, proposedProduct } = payload;

  const removedItem = order.items.find(i => Number(i.productId) === Number(removedProductId));
  if (!removedItem) {
    throw new Error('El producto a retirar no forma parte de la orden');
  }

  const adjustmentData = {
    removedProduct: {
      productId: removedItem.productId,
      name: removedItem.product?.name || 'Producto',
      quantity: removedItem.quantity,
      unitPrice: Number(removedItem.unitPrice),
      lineTotal: Number(removedItem.lineTotal)
    },
    merchantNote: merchantNote || 'El producto seleccionado no cuenta con stock disponible en tienda.',
    proposedProduct: proposedProduct ? {
      productId: proposedProduct.productId,
      name: proposedProduct.name,
      price: Number(proposedProduct.price),
      quantity: proposedProduct.quantity || 1,
      lineTotal: Number(proposedProduct.price) * (proposedProduct.quantity || 1)
    } : null,
    createdAt: new Date().toISOString()
  };

  order.status = 'preparing';
  order.adjustmentStatus = 'pending_customer';
  order.adjustmentData = adjustmentData;
  await order.save();

  if (socketService.emitOrderAdjustmentProposed) {
    socketService.emitOrderAdjustmentProposed(order.id, order.userId, order.storeId, adjustmentData);
  }

  return order;
}

async function respondAdjustment(orderId, userId, payload) {
  const transaction = await sequelize.transaction();

  try {
    const order = await Order.findOne({
      where: { id: orderId, userId },
      include: [{ model: OrderItem, as: 'items' }],
      transaction
    });

    if (!order) {
      throw new Error('Pedido no encontrado o no pertenece al usuario');
    }

    if (!['pending_customer', 'customer_replied'].includes(order.adjustmentStatus) || !order.adjustmentData) {
      throw new Error('El pedido no requiere reajuste o ya fue procesado');
    }

    const { action, customProduct, customerNote } = payload;
    const adjData = typeof order.adjustmentData === 'string' ? JSON.parse(order.adjustmentData) : order.adjustmentData;
    const removedProdId = adjData.removedProduct?.productId;

    if (action === 'send_note') {
      adjData.customerNote = customerNote || 'El cliente ha enviado un mensaje sobre el reajuste.';
      order.adjustmentData = adjData;
      order.adjustmentStatus = 'customer_replied';
      await order.save({ transaction });
      await transaction.commit();

      if (socketService.emitOrderAdjustmentResponded) {
        socketService.emitOrderAdjustmentResponded(order.id, order.storeId, {
          action: 'send_note',
          customerNote,
          adjustmentStatus: 'customer_replied'
        });
      }
      return order;
    }

    // Process item replacement / removal
    if (removedProdId) {
      await OrderItem.destroy({
        where: { orderId: order.id, productId: removedProdId },
        transaction
      });
    }

    let addedItemInfo = null;

    if (action === 'accept_suggestion' && adjData.proposedProduct) {
      const prop = adjData.proposedProduct;
      await OrderItem.create({
        orderId: order.id,
        productId: prop.productId,
        quantity: prop.quantity || 1,
        unitPrice: prop.price,
        lineTotal: prop.lineTotal || (prop.price * (prop.quantity || 1))
      }, { transaction });
      addedItemInfo = prop;
    } else if (action === 'choose_custom' && customProduct) {
      const lineTotal = Number(customProduct.price) * (customProduct.quantity || 1);
      await OrderItem.create({
        orderId: order.id,
        productId: customProduct.productId,
        quantity: customProduct.quantity || 1,
        unitPrice: customProduct.price,
        lineTotal
      }, { transaction });
      addedItemInfo = { ...customProduct, lineTotal };
      adjData.customerSelection = customProduct;
    }

    // Recalculate remaining OrderItems
    const remainingItems = await OrderItem.findAll({ where: { orderId: order.id }, transaction });
    let newSubtotal = 0;
    remainingItems.forEach(item => {
      newSubtotal += Number(item.lineTotal || 0);
    });

    order.subtotal = newSubtotal;
    order.total = newSubtotal + Number(order.deliveryFee || 0);
    order.status = 'preparing';
    order.adjustmentStatus = action === 'reject_no_replacement' ? 'rejected' : 'accepted';
    order.adjustmentData = adjData;

    await order.save({ transaction });
    await transaction.commit();

    if (socketService.emitOrderAdjustmentResponded) {
      socketService.emitOrderAdjustmentResponded(order.id, order.storeId, {
        action,
        adjustmentStatus: order.adjustmentStatus,
        newTotal: order.total,
        addedItem: addedItemInfo
      });
    }

    return order;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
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
  getActiveChats,
  getFrequentBundle,
  getCustomerLoyalties,
  proposeAdjustment,
  respondAdjustment
};
