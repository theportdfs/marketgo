const { StoreBundle, StoreBundleItem, Product, StoreProduct, StoreGlobalBundleParticipation } = require('../../database/models');

async function createBundle(storeId, data) {
  const bundle = await StoreBundle.create({
    storeId,
    name: data.name,
    description: data.description,
    imageUrl: data.imageUrl,
    isActive: data.isActive !== undefined ? data.isActive : true,
    discountPercentage: data.discountPercentage || 0
  });

  if (data.items && data.items.length > 0) {
    const itemsToCreate = data.items.map(item => ({
      bundleId: bundle.id,
      productId: item.productId,
      quantity: item.quantity || 1
    }));
    await StoreBundleItem.bulkCreate(itemsToCreate);
  }

  return getBundleById(bundle.id);
}

async function getBundlesByStore(storeId) {
  return StoreBundle.findAll({
    where: { storeId },
    include: [{
      model: StoreBundleItem,
      as: 'items',
      include: [{
        model: Product,
        as: 'product'
      }]
    }]
  });
}

async function getBundleById(bundleId) {
  return StoreBundle.findByPk(bundleId, {
    include: [{
      model: StoreBundleItem,
      as: 'items',
      include: [{
        model: Product,
        as: 'product'
      }]
    }]
  });
}

async function updateBundle(bundleId, storeId, data) {
  const bundle = await StoreBundle.findOne({ where: { id: bundleId, storeId } });
  if (!bundle) throw new Error('Bundle no encontrado o no autorizado');

  await bundle.update({
    name: data.name,
    description: data.description,
    imageUrl: data.imageUrl,
    isActive: data.isActive,
    discountPercentage: data.discountPercentage !== undefined ? data.discountPercentage : bundle.discountPercentage
  });

  if (data.items) {
    // Delete old items and recreate
    await StoreBundleItem.destroy({ where: { bundleId } });
    const itemsToCreate = data.items.map(item => ({
      bundleId: bundle.id,
      productId: item.productId,
      quantity: item.quantity || 1
    }));
    await StoreBundleItem.bulkCreate(itemsToCreate);
  }

  return getBundleById(bundle.id);
}

async function deleteBundle(bundleId, storeId) {
  const bundle = await StoreBundle.findOne({ where: { id: bundleId, storeId } });
  if (!bundle) throw new Error('Bundle no encontrado o no autorizado');

  await StoreBundleItem.destroy({ where: { bundleId } });
  await bundle.destroy();
  return true;
}

async function getGlobalBundlesForStore(storeId) {
  // Return all global bundles with their participation status for this store
  return StoreBundle.findAll({
    where: { storeId: null, isActive: true },
    include: [
      {
        model: StoreBundleItem,
        as: 'items',
        include: [{ model: Product, as: 'product' }]
      },
      {
        model: StoreGlobalBundleParticipation,
        as: 'participations',
        where: { storeId },
        required: false // LEFT JOIN so we get bundles even if no participation record exists
      }
    ]
  });
}

async function setGlobalBundleParticipation(storeId, bundleId, status) {
  const [participation, created] = await StoreGlobalBundleParticipation.findOrCreate({
    where: { storeId, bundleId },
    defaults: { status }
  });
  
  if (!created) {
    await participation.update({ status });
  }
  
  return participation;
}

module.exports = {
  createBundle,
  getBundlesByStore,
  getBundleById,
  updateBundle,
  deleteBundle,
  getGlobalBundlesForStore,
  setGlobalBundleParticipation
};
