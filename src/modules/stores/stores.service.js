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

async function resolveUniqueSlug(rawSlugOrName, excludeStoreId = null) {
  const baseSlug = generateSlug(rawSlugOrName || '') || 'tienda';
  const existingStores = await storesRepository.findConflictingSlugs(baseSlug, excludeStoreId);
  const existingSlugs = new Set(existingStores.map(s => s.slug));

  if (!existingSlugs.has(baseSlug)) {
    return baseSlug;
  }

  let counter = 1;
  while (existingSlugs.has(`${baseSlug}-${counter}`)) {
    counter++;
  }

  return `${baseSlug}-${counter}`;
}

async function suggestSlug(name) {
  if (!name || !name.trim()) {
    return { slug: '' };
  }
  const slug = await resolveUniqueSlug(name);
  return { slug };
}

async function createStore(payload, user) {
  if (!payload || !payload.name || !payload.address) {
    throw new Error('name y address son requeridos');
  }

  const data = { ...payload };
  data.slug = await resolveUniqueSlug(payload.slug || payload.name);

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

  if (data.slug) {
    data.slug = await resolveUniqueSlug(data.slug, id);
  }

  return storesRepository.update(id, data);
}

async function updateStoreStatus(id, isActive) {
  return storesRepository.updateStatus(id, isActive);
}

async function generateStoreQr(identifier) {
  const QRCode = require('qrcode');
  let store = null;
  
  if (/^\d+$/.test(String(identifier))) {
    store = await storesRepository.getById(identifier);
  }
  if (!store) {
    store = await storesRepository.getBySlug(identifier);
  }

  if (!store) {
    const error = new Error('Tienda no encontrada');
    error.status = 404;
    throw error;
  }

  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
  const targetUrl = `${frontendUrl}/tiendas/${store.slug}`;

  const qrBuffer = await QRCode.toBuffer(targetUrl, {
    errorCorrectionLevel: 'H',
    type: 'png',
    margin: 2,
    width: 600,
    color: {
      dark: '#1e1b4b',
      light: '#ffffff'
    }
  });

  return { buffer: qrBuffer, targetUrl, store };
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
  resolveUniqueSlug,
  generateStoreQr
};