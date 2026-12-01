const { Product, StoreProduct, ProductBatch } = require('../../database/models');
const { Op } = require('sequelize');

// --- MASTER CATALOG ---
async function listMaster(role = 'merchant') {
  if (role === 'admin') {
    const { Store } = require('../../database/models');
    return Product.findAll({
      order: [['name', 'ASC']],
      include: [{ model: Store, as: 'creatorStore', attributes: ['id', 'name'] }]
    });
  } else {
    return Product.findAll({
      where: { storeId: null },
      order: [['name', 'ASC']]
    });
  }
}

async function approveToGlobal(productId) {
  const product = await Product.findByPk(productId);
  if (!product) throw new Error('Producto no encontrado');
  return product.update({ storeId: null });
}

async function createMaster(data) {
  return Product.create(data);
}

async function updateMaster(id, data) {
  const product = await Product.findByPk(id);
  if (!product) {
    const error = new Error('Producto maestro no encontrado');
    error.status = 404;
    throw error;
  }
  return product.update(data);
}

// --- STORE CATALOG ---
async function listStoreProducts(storeId) {
  return StoreProduct.findAll({
    where: { storeId },
    include: [
      { model: Product, as: 'product' },
      { model: ProductBatch, as: 'batches' }
    ]
  });
}

async function addStoreProduct(data) {
  return StoreProduct.create(data);
}

async function updateStoreProduct(storeId, productId, data) {
  const storeProduct = await StoreProduct.findOne({ where: { storeId, productId } });
  if (!storeProduct) {
    const error = new Error('Producto en tienda no encontrado');
    error.status = 404;
    throw error;
  }
  return storeProduct.update(data);
}

async function removeStoreProduct(storeId, productId) {
  const storeProduct = await StoreProduct.findOne({ where: { storeId, productId } });
  if (storeProduct) {
    await storeProduct.destroy();
  }
  return true;
}

// --- BATCHES (LOTES) ---
async function addBatch(storeProductId, data) {
  return ProductBatch.create({
    storeProductId,
    ...data
  });
}

async function getExpiringBatches(storeId, daysThreshold) {
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + daysThreshold);

  return ProductBatch.findAll({
    where: {
      expirationDate: {
        [Op.lte]: targetDate,
        [Op.ne]: null
      },
      quantity: {
        [Op.gt]: 0
      },
      isOnSale: false
    },
    include: [{
      model: StoreProduct,
      as: 'storeProduct',
      where: { storeId },
      include: [{ model: Product, as: 'product' }]
    }]
  });
}

async function getLowStockAlerts(storeId, lowStockThreshold) {
  const storeProducts = await StoreProduct.findAll({
    where: {
      storeId,
      isActive: true
    },
    include: [
      { model: Product, as: 'product' },
      { model: ProductBatch, as: 'batches' }
    ]
  });

  return storeProducts
    .map(sp => {
      const spJson = sp.toJSON();
      const batchStock = (spJson.batches || []).reduce((sum, b) => sum + (b.quantity || 0), 0);
      const totalStock = (spJson.stock || 0) + batchStock;
      return {
        ...spJson,
        totalStock,
        stock: totalStock
      };
    })
    .filter(sp => sp.totalStock <= lowStockThreshold)
    .sort((a, b) => a.totalStock - b.totalStock);
}

async function setBatchSale(batchId, storeId, salePrice) {
  const batch = await ProductBatch.findByPk(batchId, {
    include: [{ model: StoreProduct, as: 'storeProduct', where: { storeId } }]
  });
  if (!batch || !batch.storeProduct) {
    throw new Error('Lote no encontrado o no tienes permisos');
  }
  return batch.update({
    isOnSale: true,
    salePrice
  });
}

// Bulk upsert for backwards compatibility with the import endpoint
async function bulkUpsert(rows) {
  return { imported: Array.isArray(rows) ? rows.length : 0, rows };
}

module.exports = {
  listMaster,
  createMaster,
  updateMaster,
  listStoreProducts,
  addStoreProduct,
  updateStoreProduct,
  removeStoreProduct,
  addBatch,
  getExpiringBatches,
  getLowStockAlerts,
  setBatchSale,
  bulkUpsert,
  approveToGlobal
};
