const express = require('express');
const bannersController = require('./banners.controller');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');

const router = express.Router();

router.get('/active', bannersController.getActiveBanners);
router.get('/store/:slug', bannersController.getActiveStoreBanners);

// Admin and Merchant routes
router.use(verifyToken, checkRole(['admin', 'merchant']));
router.get('/', bannersController.getAllBanners);
router.post('/', bannersController.createBanner);
router.put('/:id', bannersController.updateBanner);
router.delete('/:id', bannersController.deleteBanner);

module.exports = router;
