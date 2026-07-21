const express = require('express');
const router = express.Router();
const uploadsController = require('./uploads.controller');
const verifyToken = require('../../shared/middlewares/verifyToken');

// Endpoint para obtener URLs pre-firmadas de S3.
// Solo usuarios autenticados (Admin o Merchant) pueden solicitarlo.
router.get('/presign', verifyToken, uploadsController.getPresignedUrl);

module.exports = router;
