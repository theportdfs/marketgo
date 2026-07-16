const validateRequest = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], { abortEarly: false, stripUnknown: true });
    
    if (error) {
      const messages = error.details.map(detail => detail.message);
      return res.status(400).json({ 
        message: 'Error de validación de datos', 
        errors: messages 
      });
    }

    // Replace the request data with the validated/sanitized data
    req[property] = value;
    next();
  };
};

module.exports = validateRequest;
