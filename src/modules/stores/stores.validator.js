const Joi = require('joi');

const createStoreSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required(),
  slug: Joi.string().trim().max(200).optional().allow('', null),
  address: Joi.string().trim().min(5).max(255).required(),
  phone: Joi.string().trim().max(20).optional().allow('', null),
  email: Joi.string().email().optional().allow('', null),
  city: Joi.string().trim().max(120).required(),
  state: Joi.string().trim().max(120).required(),
  latitude: Joi.number().optional().allow(null),
  longitude: Joi.number().optional().allow(null),
  logoUrl: Joi.string().uri().optional().allow(null, ''),
  photos: Joi.array().items(Joi.string().uri()).max(3).optional(),
  isActive: Joi.boolean().optional(),
  hasDelivery: Joi.boolean().optional()
});

const updateStoreSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).optional(),
  slug: Joi.string().trim().max(200).optional().allow('', null),
  address: Joi.string().trim().min(5).max(255).optional(),
  phone: Joi.string().trim().max(20).optional().allow('', null),
  email: Joi.string().email().optional().allow('', null),
  city: Joi.string().trim().max(120).optional(),
  state: Joi.string().trim().max(120).optional(),
  latitude: Joi.number().optional().allow(null),
  longitude: Joi.number().optional().allow(null),
  logoUrl: Joi.string().uri().optional().allow(null, ''),
  photos: Joi.array().items(Joi.string().uri()).max(3).optional(),
  isActive: Joi.boolean().optional(),
  hasDelivery: Joi.boolean().optional()
});

const updateStoreStatusSchema = Joi.object({
  isActive: Joi.boolean().required()
});

const nearbyStoresSchema = Joi.object({
  latitude: Joi.number().required(),
  longitude: Joi.number().required(),
  radiusKm: Joi.number().positive().optional().default(10)
});

module.exports = {
  createStoreSchema,
  updateStoreSchema,
  updateStoreStatusSchema,
  nearbyStoresSchema
};
