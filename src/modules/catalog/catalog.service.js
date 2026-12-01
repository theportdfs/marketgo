const catalogRepository = require('./catalog.repository');
const { parseExcelFile } = require('../../shared/utils/excelParser');
const storesRepository = require('../stores/stores.repository');
const socketService = require('../../shared/services/socket.service');

// --- MASTER CATALOG ---
async function listMaster(role = 'merchant') {
  return catalogRepository.listMaster(role);
}

async function createMaster(data) {
  return catalogRepository.createMaster(data);
}

async function updateMaster(id, data) {
  return catalogRepository.updateMaster(id, data);
}

async function approveToGlobal(productId) {
  return catalogRepository.approveToGlobal(productId);
}

async function createCustomProduct(userId, data) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }

  // Create product in master catalog
  const newProduct = await catalogRepository.createMaster({
    name: data.name,
    description: data.description,
    category: data.category,
    sku: data.sku || `CUST-${Date.now()}-${store.id}`,
    barcode: data.barcode,
    isCustom: true,
    storeId: store.id,
    unitType: data.unitType || data.unit || 'unit',
    imageUrl: data.imageUrl
  });

  // Link to store
  const storeProduct = await catalogRepository.addStoreProduct({
    storeId: store.id,
    productId: newProduct.id,
    price: data.price,
    stock: data.isLot ? 0 : (data.stock || 0)
  });

  if (data.isLot && data.expirationDate) {
    await catalogRepository.addBatch(storeProduct.id, {
      quantity: data.stock || 0,
      expirationDate: data.expirationDate
    });
  }

  socketService.emitStockUpdate(store.id, newProduct.id, 'added');
  
  return { product: newProduct, storeProduct };
}

// --- STORE CATALOG ---
async function listStoreProducts(userId) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  return catalogRepository.listStoreProducts(store.id);
}

async function getPublicStoreCatalog(slug) {
  const store = await storesRepository.getBySlug(slug);
  if (!store) {
    const error = new Error('Tienda no encontrada');
    error.status = 404;
    throw error;
  }
  return catalogRepository.listStoreProducts(store.id);
}

async function addStoreProduct(userId, data) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  const productId = data.productId || data.masterProductId;
  if (!productId) {
    const error = new Error('productId o masterProductId es requerido');
    error.status = 400;
    throw error;
  }
  const result = await catalogRepository.addStoreProduct({
    ...data,
    productId,
    storeId: store.id
  });
  socketService.emitStockUpdate(store.id, productId, 'added');
  return result;
}

async function updateStoreProduct(userId, productId, data) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  const result = await catalogRepository.updateStoreProduct(store.id, productId, data);
  socketService.emitStockUpdate(store.id, productId, 'updated');
  return result;
}

async function removeStoreProduct(userId, productId) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) {
    const error = new Error('No tienes una tienda asignada');
    error.status = 404;
    throw error;
  }
  const result = await catalogRepository.removeStoreProduct(store.id, productId);
  socketService.emitStockUpdate(store.id, productId, 'removed');
  return result;
}

// --- BATCHES ---
async function addBatch(userId, productId, data) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) throw new Error('No tienes una tienda asignada');

  // Verify the product belongs to the store
  const storeProducts = await catalogRepository.listStoreProducts(store.id);
  const storeProduct = storeProducts.find(sp => sp.productId === Number(productId));
  
  if (!storeProduct) {
    throw new Error('El producto no está en tu inventario');
  }

  const result = await catalogRepository.addBatch(storeProduct.id, data);
  socketService.emitStockUpdate(store.id, productId, 'updated');
  return result;
}

async function getExpiringBatches(userId) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) throw new Error('No tienes una tienda asignada');

  // Default alert: 7 days
  return catalogRepository.getExpiringBatches(store.id, 7);
}

async function getLowStockAlerts(userId) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) throw new Error('No tienes una tienda asignada');

  return catalogRepository.getLowStockAlerts(store.id, store.lowStockThreshold || 5);
}

async function setBatchSale(userId, batchId, salePrice) {
  const store = await storesRepository.getByMerchantId(userId);
  if (!store) throw new Error('No tienes una tienda asignada');

  if (salePrice == null || salePrice <= 0) {
    throw new Error('El precio de oferta debe ser válido');
  }

  const result = await catalogRepository.setBatchSale(batchId, store.id, salePrice);
  socketService.emitStockUpdate(store.id, result.storeProduct.productId, 'updated');
  return result;
}

async function importCatalog(file) {
  if (!file) {
    throw new Error('Se requiere un archivo para importar el catálogo');
  }
  const rows = await parseExcelFile(file.buffer || file.path);
  return catalogRepository.bulkUpsert(rows);
}

module.exports = {
  listMaster,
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
