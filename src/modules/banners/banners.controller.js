const bannersService = require('./banners.service');

const storesService = require('../stores/stores.service');

async function getStoreIdForMerchant(req) {
  if (req.user.role === 'merchant') {
    const store = await storesService.getMyStore(req.user);
    if (!store) throw new Error('Tienda no encontrada');
    return store.id;
  }
  return null;
}

async function getActiveBanners(req, res, next) {
  try {
    const banners = await bannersService.getActiveBanners();
    res.json(banners);
  } catch (error) {
    next(error);
  }
}

async function getActiveStoreBanners(req, res, next) {
  try {
    const banners = await bannersService.getActiveStoreBanners(req.params.slug);
    res.json(banners);
  } catch (error) {
    next(error);
  }
}

async function getAllBanners(req, res, next) {
  try {
    const storeId = await getStoreIdForMerchant(req);
    const banners = await bannersService.getAllBanners(storeId);
    res.json(banners);
  } catch (error) {
    next(error);
  }
}

async function createBanner(req, res, next) {
  try {
    const storeId = await getStoreIdForMerchant(req);
    const data = { ...req.body, storeId };
    const banner = await bannersService.createBanner(data);
    res.status(201).json(banner);
  } catch (error) {
    next(error);
  }
}

async function updateBanner(req, res, next) {
  try {
    const storeId = await getStoreIdForMerchant(req);
    const banner = await bannersService.updateBanner(req.params.id, req.body, storeId);
    res.json(banner);
  } catch (error) {
    next(error);
  }
}

async function deleteBanner(req, res, next) {
  try {
    const storeId = await getStoreIdForMerchant(req);
    await bannersService.deleteBanner(req.params.id, storeId);
    res.json({ message: 'Banner eliminado' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getActiveBanners,
  getActiveStoreBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner
};
