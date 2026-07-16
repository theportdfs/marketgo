const Banner = require('../../database/models/Banner');

async function getActiveBanners() {
  return Banner.findAll({
    where: { isActive: true },
    order: [['position', 'ASC']]
  });
}

async function getAllBanners() {
  return Banner.findAll({
    order: [['position', 'ASC']]
  });
}

async function createBanner(data) {
  return Banner.create(data);
}

async function updateBanner(id, data) {
  const banner = await Banner.findByPk(id);
  if (!banner) throw new Error('Banner no encontrado');
  return banner.update(data);
}

async function deleteBanner(id) {
  const banner = await Banner.findByPk(id);
  if (!banner) throw new Error('Banner no encontrado');
  await banner.destroy();
  return true;
}

module.exports = {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner
};
