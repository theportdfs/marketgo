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
  getStoreBySlug
} = require('./stores.controller');

const router = Router();

router.get('/', listStores);
router.get('/public/:slug', getStoreBySlug);
router.get('/nearby', nearbyStores); // se requiere al crear tienda logitud y latitud
router.get('/mine', verifyToken, checkRole('admin', 'merchant'), getMyStore);
router.get('/admin/all', verifyToken, checkRole('admin'), listAllAdmin);
router.patch('/admin/:id/status', verifyToken, checkRole('admin'), updateStoreStatus);
router.get('/:id', getStore);
router.post('/', verifyToken, checkRole('admin', 'merchant'), createStore);
router.patch('/:id', verifyToken, checkRole('admin', 'merchant'), updateStore);

module.exports = router;