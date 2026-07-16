const Joi = require('joi');

const getActiveCartSchema = Joi.object({
  storeId: Joi.number().integer().required()
});

const addDirectItemSchema = Joi.object({
  storeId: Joi.number().integer().required(),
  productId: Joi.number().integer().required(),
  quantity: Joi.number().integer().min(1).required(),
  unitPrice: Joi.number().min(0).optional()
});

const addMultipleDirectItemsSchema = Joi.object({
  storeId: Joi.number().integer().required(),
  items: Joi.array().items(
    Joi.object({
      productId: Joi.number().integer().required(),
      quantity: Joi.number().integer().min(1).required(),
      unitPrice: Joi.number().min(0).optional()
    })
  ).min(1).required()
});

const updateItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1).required()
});

const checkoutSchema = Joi.object({
  fulfillmentType: Joi.string().valid('pickup', 'delivery').required(),
  deliveryAddress: Joi.string().trim().max(255).optional().allow('', null)
});

module.exports = {
  getActiveCartSchema,
  addDirectItemSchema,
  addMultipleDirectItemsSchema,
  updateItemSchema,
  checkoutSchema
};
