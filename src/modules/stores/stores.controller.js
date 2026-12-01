const storesService = require('./stores.service');

async function listStores(req, res, next) {
  try {
    const stores = await storesService.listStores(req.query);
    res.json(stores);
  } catch (error) {
    next(error);
  }
}

async function listAllAdmin(req, res, next) {
  try {
    const stores = await storesService.listAllAdmin();
    res.json(stores);
  } catch (error) {
    next(error);
  }
}

async function nearbyStores(req, res, next) {
  try {
    const stores = await storesService.nearbyStores(req.query);
    res.json(stores);
  } catch (error) {
    next(error);
  }
}

async function getStore(req, res, next) {
  try {
    const store = await storesService.getStore(req.params.id);
    if (!store) {
      const error = new Error('Sucursal no encontrada');
      error.status = 404;
      throw error;
    }

    res.json(store);
  } catch (error) {
    next(error);
  }
}

async function getStoreBySlug(req, res, next) {
  try {
    const store = await storesService.getStoreBySlug(req.params.slug);
    if (!store) {
      const error = new Error('Tienda no encontrada');
      error.status = 404;
      throw error;
    }
    res.json(store);
  } catch (error) {
    next(error);
  }
}

async function getMyStore(req, res, next) {
  try {
    const store = await storesService.getMyStore(req.user);
    res.json(store);
  } catch (error) {
    next(error);
  }
}

async function createStore(req, res, next) {
  try {
    const store = await storesService.createStore(req.body, req.user);
    res.status(201).json(store);
  } catch (error) {
    next(error);
  }
}

async function updateStore(req, res, next) {
  try {
    const store = await storesService.updateStore(req.params.id, req.body, req.user);
    res.json(store);
  } catch (error) {
    next(error);
  }
}

async function updateStoreStatus(req, res, next) {
  try {
    const { isActive } = req.body;
    if (isActive === undefined) {
      return res.status(400).json({ message: 'isActive es requerido' });
    }
    const store = await storesService.updateStoreStatus(req.params.id, isActive);
    res.json(store);
  } catch (error) {
    next(error);
  }
}

async function suggestSlug(req, res, next) {
  try {
    const { name } = req.query;
    const result = await storesService.suggestSlug(name);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getStoreQr(req, res, next) {
  try {
    const identifier = req.params.identifier || req.params.id || req.params.slug;
    const { buffer } = await storesService.generateStoreQr(identifier);
    res.type('png').send(buffer);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listStores,
  listAllAdmin,
  nearbyStores,
  getStore,
  getMyStore,
  createStore,
  updateStore,
  updateStoreStatus,
  getStoreBySlug,
  suggestSlug,
  getStoreQr
};