const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');
const {
  listCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  deactivateCoupon,
  getMyAvailableCoupons
} = require('./coupons.controller');

const router = Router();

router.get('/my-available', verifyToken, getMyAvailableCoupons);
router.get('/', listCoupons);
router.get('/:id', getCoupon);
router.post('/', verifyToken, checkRole('admin', 'merchant'), createCoupon);
router.patch('/:id', verifyToken, checkRole('admin', 'merchant'), updateCoupon);
router.delete('/:id', verifyToken, checkRole('admin', 'merchant'), deactivateCoupon);

module.exports = router;