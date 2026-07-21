const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');
const catalogController = require('./catalog.controller');
const bundlesController = require('../bundles/bundles.controller');
const storeSlugMiddleware = require('../../shared/middlewares/storeSlugMiddleware');
const validateRequest = require('../../shared/middlewares/validateRequest');
const validators = require('./catalog.validator');

const router = Router();

router.get('/public', catalogController.listPublicMaster);

// --- MASTER CATALOG (Admin) ---
// Note: In a real scenario, you'd add verifyToken and checkRole('admin') here.
// But we might want merchants to read it too.
router.get('/master', verifyToken, catalogController.listMaster);
router.post('/master', verifyToken, checkRole('admin'), validateRequest(validators.createMasterSchema), catalogController.createMaster);
router.put('/master/:id', verifyToken, checkRole('admin'), validateRequest(validators.updateMasterSchema), catalogController.updateMaster);
router.patch('/master/:id/approve', verifyToken, checkRole('admin'), catalogController.approveToGlobal);

// --- CUSTOM PRODUCTS (Merchant) ---
router.post('/custom', verifyToken, checkRole('admin', 'merchant'), validateRequest(validators.createCustomProductSchema), catalogController.createCustomProduct);

// --- STORE CATALOG (Public & Merchant) ---
router.get('/public/store/:slug', catalogController.getPublicStoreCatalog);
router.get('/public/store/:slug/bundles', storeSlugMiddleware, bundlesController.getPublicBundles);

router.get('/store/alerts/expiring', verifyToken, checkRole('admin', 'merchant'), catalogController.getExpiringBatches);
router.get('/store/alerts/low-stock', verifyToken, checkRole('admin', 'merchant'), catalogController.getLowStockAlerts);
router.get('/store', verifyToken, checkRole('admin', 'merchant'), catalogController.listStoreProducts);
router.post('/store', verifyToken, checkRole('admin', 'merchant'), validateRequest(validators.addStoreProductSchema), catalogController.addStoreProduct);
router.put('/store/:productId', verifyToken, checkRole('admin', 'merchant'), validateRequest(validators.updateStoreProductSchema), catalogController.updateStoreProduct);
router.delete('/store/:productId', verifyToken, checkRole('admin', 'merchant'), catalogController.removeStoreProduct);

// --- BATCHES (Lotes) ---
router.post('/store/:productId/batches', verifyToken, checkRole('admin', 'merchant'), validateRequest(validators.addBatchSchema), catalogController.addBatch);
router.patch('/store/batches/:batchId/sale', verifyToken, checkRole('admin', 'merchant'), validateRequest(validators.setBatchSaleSchema), catalogController.setBatchSale);

// --- IMPORT ---
router.post('/import', verifyToken, checkRole('admin'), catalogController.importCatalog);

module.exports = router;
