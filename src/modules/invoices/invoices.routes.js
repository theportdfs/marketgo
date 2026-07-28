const express = require('express');
const router = express.Router();
const invoicesController = require('./invoices.controller');
const verifyToken = require('../../shared/middlewares/verifyToken');

// Generar factura para una orden
router.post('/:orderId', verifyToken, invoicesController.generateInvoice);

// Obtener o descargar factura por orderId
router.get('/:orderId/download', verifyToken, invoicesController.downloadInvoice);

module.exports = router;
