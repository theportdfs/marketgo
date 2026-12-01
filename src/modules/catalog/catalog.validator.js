const Joi = require('joi');

const createMasterSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  category: Joi.string().trim().max(100).optional().allow('', null),
  sku: Joi.string().trim().max(50).optional().allow('', null),
  barcode: Joi.string().trim().max(50).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
  imageUrl: Joi.string().uri().optional().allow('', null)
});

const updateMasterSchema = createMasterSchema;

const createCustomProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  category: Joi.string().trim().max(100).optional().allow('', null),
  sku: Joi.string().trim().max(50).optional().allow('', null),
  barcode: Joi.string().trim().max(50).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
  imageUrl: Joi.string().uri().optional().allow('', null),
  unit: Joi.string().optional().allow('', null),
  unitType: Joi.string().optional().allow('', null),
  price: Joi.number().min(0).required(),
  stock: Joi.number().integer().min(0).optional().default(0),
  isLot: Joi.boolean().optional().default(false),
  expirationDate: Joi.date().iso().optional().allow(null)
});

const addStoreProductSchema = Joi.object({
  masterProductId: Joi.number().integer().optional(),
  productId: Joi.number().integer().optional(),
  price: Joi.number().min(0).required(),
  stock: Joi.number().integer().min(0).optional().default(0)
}).or('masterProductId', 'productId');

const updateStoreProductSchema = Joi.object({
  price: Joi.number().min(0).optional(),
  stock: Joi.number().integer().min(0).optional(),
  isActive: Joi.boolean().optional()
});

const addBatchSchema = Joi.object({
  expirationDate: Joi.date().iso().required(),
  quantity: Joi.number().integer().min(1).required(),
  cost: Joi.number().min(0).optional()
});

const setBatchSaleSchema = Joi.object({
  salePrice: Joi.number().min(0).allow(null).optional(),
  isActive: Joi.boolean().optional()
});

module.exports = {
  createMasterSchema,
  updateMasterSchema,
  createCustomProductSchema,
  addStoreProductSchema,
  updateStoreProductSchema,
  addBatchSchema,
  setBatchSaleSchema
};
