const { Coupon, Store, Product } = require('../../database/models');

async function list(filters = {}) {
  const where = {};
  if (filters.storeId) {
    where.storeId = filters.storeId;
  }
  if (filters.productId) {
    where.productId = filters.productId;
  }
  if (filters.isActive != null) {
    where.isActive = filters.isActive === 'true' || filters.isActive === true;
  }

  return Coupon.findAll({
    where,
    include: [
      { model: Store, as: 'store' },
      { model: Product, as: 'product' }
    ],
    order: [['createdAt', 'DESC']]
  });
}

async function getById(id) {
  return Coupon.findByPk(id, {
    include: [
      { model: Store, as: 'store' },
      { model: Product, as: 'product' }
    ]
  });
}

async function create(payload) {
  return Coupon.create(payload);
}

async function update(id, payload) {
  const coupon = await Coupon.findByPk(id);
  if (!coupon) {
    const error = new Error('Cupón no encontrado');
    error.status = 404;
    throw error;
  }

  await coupon.update(payload);
  return getById(id);
}

async function deactivate(id) {
  return update(id, { isActive: false });
}

module.exports = {
  list,
  getById,
  create,
  update,
  deactivate
};