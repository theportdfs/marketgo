const catalogService = require('./catalog.service');

// --- MASTER CATALOG ---
async function listMaster(req, res, next) {
  try {
    const result = await catalogService.listMaster(req.user?.role || 'merchant');
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function approveToGlobal(req, res, next) {
  try {
    const result = await catalogService.approveToGlobal(req.params.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function listPublicMaster(req, res, next) {
  try {
    // For now, it returns the same master catalog.
    const result = await catalogService.listMaster();
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function createMaster(req, res, next) {
  try {
    const result = await catalogService.createMaster(req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function createCustomProduct(req, res, next) {
  try {
    const result = await catalogService.createCustomProduct(req.user.id, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function updateMaster(req, res, next) {
  try {
    const result = await catalogService.updateMaster(req.params.id, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

// --- STORE CATALOG ---
async function listStoreProducts(req, res, next) {
  try {
    const result = await catalogService.listStoreProducts(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getPublicStoreCatalog(req, res, next) {
  try {
    const result = await catalogService.getPublicStoreCatalog(req.params.slug);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function addStoreProduct(req, res, next) {
  try {
    const result = await catalogService.addStoreProduct(req.user.id, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function updateStoreProduct(req, res, next) {
  try {
    const result = await catalogService.updateStoreProduct(req.user.id, req.params.productId, req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function removeStoreProduct(req, res, next) {
  try {
    await catalogService.removeStoreProduct(req.user.id, req.params.productId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

// --- BATCHES ---
async function addBatch(req, res, next) {
  try {
    const result = await catalogService.addBatch(req.user.id, req.params.productId, req.body);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

async function getExpiringBatches(req, res, next) {
  try {
    const result = await catalogService.getExpiringBatches(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function getLowStockAlerts(req, res, next) {
  try {
    const result = await catalogService.getLowStockAlerts(req.user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function setBatchSale(req, res, next) {
  try {
    const { salePrice } = req.body;
    const result = await catalogService.setBatchSale(req.user.id, req.params.batchId, salePrice);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function importCatalog(req, res, next) {
  try {
    const result = await catalogService.importCatalog(req.file);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listMaster,
  listPublicMaster,
  createMaster,
  createCustomProduct,
  updateMaster,
  listStoreProducts,
  getPublicStoreCatalog,
  addStoreProduct,
  updateStoreProduct,
  removeStoreProduct,
  addBatch,
  getExpiringBatches,
  getLowStockAlerts,
  setBatchSale,
  importCatalog,
  approveToGlobal
};
