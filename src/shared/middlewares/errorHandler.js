function errorHandler(error, req, res, next) {
  console.error('API Error:', error);
  const status = error.status || 500;
  const message = error.message || 'Internal Server Error';

  res.status(status).json({
    message: message,
    error: message,
    ...(error.code && { code: error.code })
  });
}

module.exports = {
  errorHandler
};
