const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');
const {
  listStores,
  listAllAdmin,
  nearbyStores,
  getStore,
  getMyStore,
  createStore,
  updateStore,
  updateStoreStatus,
  getStoreBySlug,
  suggestSlug,
  getStoreQr
} = require('./stores.controller');
const validateRequest = require('../../shared/middlewares/validateRequest');
const validators = require('./stores.validator');

const router = Router();

router.get('/', listStores);
router.get('/suggest-slug', suggestSlug);
router.get('/public/:slug/qr', getStoreQr);
router.get('/public/:slug', getStoreBySlug);
router.get('/nearby', validateRequest(validators.nearbyStoresSchema, 'query'), nearbyStores); // se requiere al crear tienda logitud y latitud
router.get('/mine', verifyToken, checkRole('admin', 'merchant'), getMyStore);
router.get('/admin/all', verifyToken, checkRole('admin'), listAllAdmin);
router.patch('/admin/:id/status', verifyToken, checkRole('admin'), validateRequest(validators.updateStoreStatusSchema), updateStoreStatus);
router.get('/:id/qr', getStoreQr);
router.get('/:id', getStore);
router.post('/', verifyToken, checkRole('admin', 'merchant'), validateRequest(validators.createStoreSchema), createStore);
router.patch('/:id', verifyToken, checkRole('admin', 'merchant'), validateRequest(validators.updateStoreSchema), updateStore);

module.exports = router;