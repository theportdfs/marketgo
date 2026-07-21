const Banner = require('../../database/models/Banner');

async function getActiveBanners(storeId = null) {
  return Banner.findAll({
    where: { isActive: true, storeId },
    order: [['position', 'ASC']]
  });
}

async function getActiveStoreBanners(slug) {
  const Store = require('../../database/models/Store');
  const store = await Store.findOne({ where: { slug, isActive: true } });
  if (!store) return [];
  return Banner.findAll({
    where: { isActive: true, storeId: store.id },
    order: [['position', 'ASC']]
  });
}

async function getAllBanners(storeId = null) {
  return Banner.findAll({
    where: { storeId },
    order: [['position', 'ASC']]
  });
}

async function createBanner(data) {
  return Banner.create(data);
}

async function updateBanner(id, data, storeId = null) {
  const banner = await Banner.findByPk(id);
  if (!banner) throw new Error('Banner no encontrado');
  if (storeId && banner.storeId !== storeId) throw new Error('No tienes permiso para editar este banner');
  return banner.update(data);
}

async function deleteBanner(id, storeId = null) {
  const banner = await Banner.findByPk(id);
  if (!banner) throw new Error('Banner no encontrado');
  if (storeId && banner.storeId !== storeId) throw new Error('No tienes permiso para eliminar este banner');
  await banner.destroy();
  return true;
}

module.exports = {
  getActiveBanners,
  getActiveStoreBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner
};
