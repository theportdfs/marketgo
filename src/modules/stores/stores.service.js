const storesRepository = require('./stores.repository');
const generateSlug = require('../../shared/helpers/slug');

function assertStoreAccess(store, user) {
  if (!user || user.role === 'admin') {
    return;
  }

  if (!store || Number(store.merchantId) !== Number(user.id)) {
    const error = new Error('No tienes acceso a esta sucursal');
    error.status = 403;
    throw error;
  }
}

async function listStores(filters) {
  return storesRepository.list(filters);
}

async function listAllAdmin() {
  return storesRepository.listAllAdmin();
}

async function nearbyStores(filters) {
  if (filters.latitude == null || filters.longitude == null) {
    throw new Error('latitude y longitude son requeridos');
  }

  return storesRepository.nearby(filters);
}

async function getStore(id) {
  return storesRepository.getById(id);
}

async function getStoreBySlug(slug) {
  return storesRepository.getBySlug(slug);
}

async function getMyStore(user) {
  let store = await storesRepository.getByMerchantId(user.id);

  if (!store && (user.role === 'company_admin' || user.companyId || user.storeId)) {
    if (user.storeId) {
      store = await storesRepository.getById(user.storeId);
    }
    if (!store && user.companyId) {
      const { Store } = require('../../database/models');
      store = await Store.findOne({ where: { companyId: user.companyId } });
    }
  }

  if (!store) {
    const error = new Error('No tienes una sucursal asignada');
    error.status = 404;
    throw error;
  }

  return store;
}

async function createStore(payload, user) {
  if (!payload || !payload.name || !payload.address) {
    throw new Error('name y address son requeridos');
  }

  const data = { ...payload };
  data.slug = generateSlug(payload.name);
  if (user?.role === 'merchant') {
    const existingStore = await storesRepository.getByMerchantId(user.id);

    if (existingStore) {
      const error = new Error('Ya tienes una sucursal asignada');
      error.status = 409;
      throw error;
    }

    data.merchantId = user.id;
  }

  return storesRepository.create(data);
}

async function updateStore(id, payload, user) {
  const store = await storesRepository.getById(id);

  if (!store) {
    const error = new Error('Sucursal no encontrada');
    error.status = 404;
    throw error;
  }

  assertStoreAccess(store, user);

  const data = { ...payload };

  if (user?.role !== 'admin') {
    delete data.merchantId;
  }

  return storesRepository.update(id, data);
}

async function updateStoreStatus(id, isActive) {
  return storesRepository.updateStatus(id, isActive);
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
  getStoreBySlug
};