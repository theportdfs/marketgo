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

async function getMyAvailableCoupons(userId, storeId) {
  const { Op } = require('sequelize');
  const now = new Date();

  const whereClause = {
    isActive: true,
    [Op.and]: [
      {
        [Op.or]: [
          { userId: userId },
          { userId: null }
        ]
      },
      {
        [Op.or]: [
          { storeId: storeId },
          { storeId: null }
        ]
      },
      {
        [Op.or]: [
          { endsAt: null },
          { endsAt: { [Op.gt]: now } }
        ]
      }
    ]
  };

  const coupons = await Coupon.findAll({
    where: whereClause,
    order: [['createdAt', 'DESC']]
  });

  // Filter out coupons where usage limit is reached
  return coupons.filter(c => !c.usageLimit || c.usageCount < c.usageLimit);
}

module.exports = {
  list,
  getById,
  create,
  update,
  deactivate,
  getMyAvailableCoupons
};