const bundlesRepository = require('./bundles.repository');

async function createBundle(storeId, data) {
  return bundlesRepository.createBundle(storeId, data);
}

async function getBundlesByStore(storeId) {
  return bundlesRepository.getBundlesByStore(storeId);
}

async function getAllGlobalBundles() {
  return bundlesRepository.getBundlesByStore(null);
}

async function getBundleById(bundleId) {
  return bundlesRepository.getBundleById(bundleId);
}

async function updateBundle(bundleId, storeId, data) {
  return bundlesRepository.updateBundle(bundleId, storeId, data);
}

async function deleteBundle(bundleId, storeId) {
  return bundlesRepository.deleteBundle(bundleId, storeId);
}

async function getGlobalBundlesForStore(storeId) {
  return bundlesRepository.getGlobalBundlesForStore(storeId);
}

async function setGlobalBundleParticipation(storeId, bundleId, status) {
  return bundlesRepository.setGlobalBundleParticipation(storeId, bundleId, status);
}

module.exports = {
  createBundle,
  getBundlesByStore,
  getAllGlobalBundles,
  getBundleById,
  updateBundle,
  deleteBundle,
  getGlobalBundlesForStore,
  setGlobalBundleParticipation
};
