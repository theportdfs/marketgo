const { Store } = require('../../database/models');

async function storeSlugMiddleware(req, res, next) {
  try {
    const { slug } = req.params;
    if (!slug) {
      return res.status(400).json({ message: 'Store slug is required' });
    }

    const store = await Store.findOne({ where: { slug } });
    if (!store) {
      return res.status(404).json({ message: 'Store not found' });
    }

    req.store = store; // Attach store object to the request
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = storeSlugMiddleware;
