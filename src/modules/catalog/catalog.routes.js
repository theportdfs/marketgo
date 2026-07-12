const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');
const catalogController = require('./catalog.controller');

const router = Router();

// --- MASTER CATALOG (Admin) ---
// Note: In a real scenario, you'd add verifyToken and checkRole('admin') here.
// But we might want merchants to read it too.
router.get('/master', verifyToken, catalogController.listMaster);
router.post('/master', verifyToken, checkRole('admin'), catalogController.createMaster);
router.put('/master/:id', verifyToken, checkRole('admin'), catalogController.updateMaster);

// --- CUSTOM PRODUCTS (Merchant) ---
router.post('/custom', verifyToken, checkRole('admin', 'merchant'), catalogController.createCustomProduct);

// --- STORE CATALOG (Public & Merchant) ---
router.get('/public/store/:slug', catalogController.getPublicStoreCatalog);

router.get('/store/alerts/expiring', verifyToken, checkRole('admin', 'merchant'), catalogController.getExpiringBatches);
router.get('/store', verifyToken, checkRole('admin', 'merchant'), catalogController.listStoreProducts);
router.post('/store', verifyToken, checkRole('admin', 'merchant'), catalogController.addStoreProduct);
router.put('/store/:productId', verifyToken, checkRole('admin', 'merchant'), catalogController.updateStoreProduct);
router.delete('/store/:productId', verifyToken, checkRole('admin', 'merchant'), catalogController.removeStoreProduct);

// --- BATCHES (Lotes) ---
router.post('/store/:productId/batches', verifyToken, checkRole('admin', 'merchant'), catalogController.addBatch);
router.patch('/store/batches/:batchId/sale', verifyToken, checkRole('admin', 'merchant'), catalogController.setBatchSale);

// --- IMPORT ---
router.post('/import', verifyToken, checkRole('admin'), catalogController.importCatalog);

module.exports = router;
