const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const {
  getActiveCart,
  getCartById,
  addItem,
  addDirectItem,
  updateItem,
  removeItem,
  applyCoupon,
  checkout
} = require('./carts.controller');

const router = Router();

router.use(verifyToken);

router.post('/active', getActiveCart);
router.post('/add', addDirectItem);
router.get('/:id', getCartById);
router.post('/:id/items', addItem);
router.patch('/:id/items/:productId', updateItem);
router.delete('/:id/items/:productId', removeItem);
router.post('/:id/coupon', applyCoupon);
router.post('/:id/checkout', checkout);

module.exports = router;