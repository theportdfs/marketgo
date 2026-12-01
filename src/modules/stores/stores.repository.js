const { Store } = require('../../database/models');

async function list(filters = {}) {
  const where = {};
  if (filters.isActive != null) {
    where.isActive = filters.isActive === 'true' || filters.isActive === true;
  }

  return Store.findAll({
    where,
    order: [['name', 'ASC']]
  });
}

async function listAllAdmin() {
  return Store.findAll({
    order: [['created_at', 'DESC']]
  });
}

async function nearby({ latitude, longitude, radiusKm }) {
  const stores = await Store.findAll({ where: { isActive: true } });
  const originLatitude = Number(latitude);
  const originLongitude = Number(longitude);
  const maxRadius = Number(radiusKm || 10);

  const withDistance = stores
    .map((store) => {
      const storeLatitude = Number(store.latitude);
      const storeLongitude = Number(store.longitude);

      if (Number.isNaN(storeLatitude) || Number.isNaN(storeLongitude)) {
        return null;
      }

      const distance = haversineDistance(originLatitude, originLongitude, storeLatitude, storeLongitude);
      return distance <= maxRadius ? { store, distance } : null;
    })
    .filter(Boolean)
    .sort((first, second) => first.distance - second.distance);

  return withDistance.map((entry) => ({
    ...entry.store.toJSON(),
    distanceKm: Number(entry.distance.toFixed(2))
  }));
}

function haversineDistance(lat1, lon1, lat2, lon2) {
  const earthRadiusKm = 6371;
  const deltaLat = toRadians(lat2 - lat1);
  const deltaLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(deltaLon / 2) * Math.sin(deltaLon / 2);
  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

async function getById(id) {
  return Store.findByPk(id);
}

async function getBySlug(slug) {
  return Store.findOne({ where: { slug, isActive: true } });
}

async function getByMerchantId(merchantId) {
  return Store.findOne({
    where: { merchantId }
  });
}

async function findConflictingSlugs(baseSlug, excludeStoreId = null) {
  const { Op } = require('sequelize');
  const where = {
    slug: {
      [Op.or]: [
        baseSlug,
        { [Op.like]: `${baseSlug}-%` }
      ]
    }
  };

  if (excludeStoreId) {
    where.id = { [Op.ne]: excludeStoreId };
  }

  return Store.findAll({
    where,
    attributes: ['id', 'slug']
  });
}

async function create(payload) {
  return Store.create(payload);
}

async function update(id, payload) {
  const store = await Store.findByPk(id);
  if (!store) {
    const error = new Error('Sucursal no encontrada');
    error.status = 404;
    throw error;
  }

  await store.update(payload);
  return getById(id);
}

async function updateStatus(id, isActive) {
  const store = await Store.findByPk(id);
  if (!store) {
    const error = new Error('Sucursal no encontrada');
    error.status = 404;
    throw error;
  }
  await store.update({ isActive });
  return getById(id);
}

module.exports = {
  list,
  listAllAdmin,
  nearby,
  getById,
  getBySlug,
  getByMerchantId,
  findConflictingSlugs,
  create,
  update,
  updateStatus
};