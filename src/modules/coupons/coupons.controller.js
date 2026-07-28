const couponsService = require('./coupons.service');

async function listCoupons(req, res, next) {
  try {
    const coupons = await couponsService.listCoupons(req.query);
    res.json(coupons);
  } catch (error) {
    next(error);
  }
}

async function getCoupon(req, res, next) {
  try {
    const coupon = await couponsService.getCoupon(req.params.id);
    if (!coupon) {
      const error = new Error('Cupón no encontrado');
      error.status = 404;
      throw error;
    }

    res.json(coupon);
  } catch (error) {
    next(error);
  }
}

async function createCoupon(req, res, next) {
  try {
    const coupon = await couponsService.createCoupon(req.body);
    res.status(201).json(coupon);
  } catch (error) {
    next(error);
  }
}

async function updateCoupon(req, res, next) {
  try {
    const coupon = await couponsService.updateCoupon(req.params.id, req.body);
    res.json(coupon);
  } catch (error) {
    next(error);
  }
}

async function deactivateCoupon(req, res, next) {
  try {
    const coupon = await couponsService.deactivateCoupon(req.params.id);
    res.json(coupon);
  } catch (error) {
    next(error);
  }
}

async function getMyAvailableCoupons(req, res, next) {
  try {
    const storeId = req.query.storeId ? Number(req.query.storeId) : null;
    const coupons = await couponsService.getMyAvailableCoupons(req.user.id, storeId);
    res.json(coupons);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  deactivateCoupon,
  getMyAvailableCoupons
};