let io = null;

function init(server) {
  const { Server } = require('socket.io');
  const environments = require('../../config/environments');

  io = new Server(server, {
    cors: {
      origin: environments.corsOrigin,
      methods: ['GET', 'POST']
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Allow clients to join a specific store room to get live stock updates
    socket.on('join_store', (storeSlugOrId) => {
      const room = `store:${storeSlugOrId}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on('leave_store', (storeSlugOrId) => {
      const room = `store:${storeSlugOrId}`;
      socket.leave(room);
      console.log(`Socket ${socket.id} left room ${room}`);
    });

    socket.on('join_order', (orderId) => {
      const room = `order:${orderId}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on('leave_order', (orderId) => {
      const room = `order:${orderId}`;
      socket.leave(room);
      console.log(`Socket ${socket.id} left room ${room}`);
    });

    socket.on('join_user', (userId) => {
      const room = `user:${userId}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    });

    socket.on('leave_user', (userId) => {
      const room = `user:${userId}`;
      socket.leave(room);
      console.log(`Socket ${socket.id} left room ${room}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

function getIO() {
  if (!io) {
    throw new Error('Socket.io no ha sido inicializado.');
  }
  return io;
}

function emitStockUpdate(storeId, productId, newStock) {
  if (io) {
    const room = `store:${storeId}`;
    io.to(room).emit('stock_updated', {
      productId,
      newStock
    });
  }
}

function emitOrderStatusUpdated(storeId, orderId, status) {
  if (io && storeId) {
    const room = `store:${storeId}`;
    console.log(`[Socket] Emitting order_status_updated to room ${room}: order #${orderId} -> ${status}`);
    io.to(room).emit('order_status_updated', {
      orderId,
      status
    });
  }
}

function emitNewOrder(storeId, order) {
  if (io && storeId) {
    const room = `store:${storeId}`;
    console.log(`[Socket] Emitting new_order to room ${room} for order #${order ? (order.orderNumber || order.id) : ''}`);
    io.to(room).emit('new_order', order);

    // Also emit to store slug room if present
    if (order?.store?.slug && String(order.store.slug) !== String(storeId)) {
      const slugRoom = `store:${order.store.slug}`;
      console.log(`[Socket] Also emitting new_order to slug room ${slugRoom}`);
      io.to(slugRoom).emit('new_order', order);
    }
  }
}

function emitOrderAdjustmentProposed(orderId, userId, storeId, adjustmentData) {
  if (io) {
    io.to(`order:${orderId}`).emit('order_adjustment_proposed', { orderId, adjustmentData });
    if (userId) {
      io.to(`user:${userId}`).emit('order_adjustment_proposed', { orderId, adjustmentData });
    }
    io.to(`store:${storeId}`).emit('order_status_updated', { orderId, status: 'needs_adjustment' });
  }
}

function emitOrderAdjustmentResponded(orderId, storeId, response) {
  if (io) {
    io.to(`store:${storeId}`).emit('order_adjustment_responded', { orderId, ...response });
    io.to(`order:${orderId}`).emit('order_adjustment_responded', { orderId, ...response });
  }
}

module.exports = {
  init,
  getIO,
  emitStockUpdate,
  emitOrderStatusUpdated,
  emitNewOrder,
  emitOrderAdjustmentProposed,
  emitOrderAdjustmentResponded
};
