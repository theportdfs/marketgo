const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const {
  getActiveCart,
  getCartById,
  addItem,
  addDirectItem,
  addMultipleDirectItems,
  updateItem,
  removeItem,
  applyCoupon,
  checkout
} = require('./carts.controller');
const validateRequest = require('../../shared/middlewares/validateRequest');
const validators = require('./carts.validator');

const router = Router();

router.use(verifyToken);

router.post('/active', validateRequest(validators.getActiveCartSchema), getActiveCart);
router.post('/add', validateRequest(validators.addDirectItemSchema), addDirectItem);
router.post('/add-multiple', validateRequest(validators.addMultipleDirectItemsSchema), addMultipleDirectItems);
router.get('/:id', getCartById);
// router.post('/:id/items', addItem); // Not used directly, addDirectItem is used. Can add validation if needed.
router.patch('/:id/items/:productId', validateRequest(validators.updateItemSchema), updateItem);
router.delete('/:id/items/:productId', removeItem);
router.post('/:id/coupon', applyCoupon);
router.post('/:id/checkout', validateRequest(validators.checkoutSchema), checkout);

module.exports = router;