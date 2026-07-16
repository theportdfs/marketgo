const express = require('express');
const router = express.Router();
const bundlesController = require('./bundles.controller');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');
const storeSlugMiddleware = require('../../shared/middlewares/storeSlugMiddleware');
const validateRequest = require('../../shared/middlewares/validateRequest');
const { createBundleSchema, updateBundleSchema, optInSchema } = require('./bundles.validator');

// Public Routes
router.get('/public/store/:slug/bundles', storeSlugMiddleware, bundlesController.getPublicBundles);

// Protected Merchant routes for Global Bundles
router.get('/global/suggestions', verifyToken, checkRole('merchant'), bundlesController.getGlobalBundlesSuggestions);
router.post('/global/:id/opt-in', verifyToken, checkRole('merchant'), validateRequest(optInSchema), bundlesController.optInGlobalBundle);

// Protected Routes (Admin/Merchant)
router.use(verifyToken, checkRole('admin', 'merchant'));

router.get('/', bundlesController.getStoreBundles);
router.post('/', validateRequest(createBundleSchema), bundlesController.createBundle);
router.put('/:id', validateRequest(updateBundleSchema), bundlesController.updateBundle);
router.delete('/:id', bundlesController.deleteBundle);

module.exports = router;
