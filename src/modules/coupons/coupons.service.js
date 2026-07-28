const couponsRepository = require('./coupons.repository');

async function listCoupons(filters) {
  return couponsRepository.list(filters);
}

async function getCoupon(id) {
  return couponsRepository.getById(id);
}

async function createCoupon(payload) {
  if (!payload || !payload.code || !payload.title || !payload.discountType) {
    throw new Error('code, title y discountType son requeridos');
  }

  return couponsRepository.create(payload);
}

async function updateCoupon(id, payload) {
  return couponsRepository.update(id, payload);
}

async function deactivateCoupon(id) {
  return couponsRepository.deactivate(id);
}

async function getMyAvailableCoupons(userId, storeId) {
  return couponsRepository.getMyAvailableCoupons(userId, storeId);
}

module.exports = {
  listCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  deactivateCoupon,
  getMyAvailableCoupons
};