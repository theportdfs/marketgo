const { Review, User, Store, Product, Order } = require('../../database/models');

async function list(filters = {}) {
  const where = {};
  if (filters.storeId) {
    where.storeId = filters.storeId;
  }
  if (filters.productId) {
    where.productId = filters.productId;
  }
  if (filters.userId) {
    where.userId = filters.userId;
  }

  return Review.findAll({
    where,
    include: [
      { model: User, as: 'user' },
      { model: Store, as: 'store' },
      { model: Product, as: 'product' },
      { model: Order, as: 'order' }
    ],
    order: [['createdAt', 'DESC']]
  });
}

async function getById(id) {
  return Review.findByPk(id, {
    include: [
      { model: User, as: 'user' },
      { model: Store, as: 'store' },
      { model: Product, as: 'product' },
      { model: Order, as: 'order' }
    ]
  });
}

async function create(payload) {
  return Review.create(payload);
}

async function update(id, payload) {
  const review = await Review.findByPk(id);
  if (!review) {
    const error = new Error('Review no encontrada');
    error.status = 404;
    throw error;
  }

  await review.update(payload);
  return getById(id);
}

async function remove(id) {
  const review = await Review.findByPk(id);
  if (!review) {
    const error = new Error('Review no encontrada');
    error.status = 404;
    throw error;
  }

  await review.destroy();
  return { deleted: true };
}

module.exports = {
  list,
  getById,
  create,
  update,
  remove
};