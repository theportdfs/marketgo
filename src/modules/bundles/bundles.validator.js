const Joi = require('joi');

const bundleItemSchema = Joi.object({
  productId: Joi.number().integer().required(),
  quantity: Joi.number().integer().min(1).required()
});

const createBundleSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required(),
  description: Joi.string().trim().allow(null, '').optional(),
  discountPercentage: Joi.number().min(0).max(100).optional().default(0),
  items: Joi.array().items(bundleItemSchema).min(1).required()
});

const updateBundleSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).optional(),
  description: Joi.string().trim().allow(null, '').optional(),
  discountPercentage: Joi.number().min(0).max(100).optional(),
  items: Joi.array().items(bundleItemSchema).min(1).optional()
});

const optInSchema = Joi.object({
  status: Joi.string().valid('accepted', 'rejected').required()
});

module.exports = {
  createBundleSchema,
  updateBundleSchema,
  optInSchema
};
