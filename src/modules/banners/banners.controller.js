const bannersService = require('./banners.service');

async function getActiveBanners(req, res, next) {
  try {
    const banners = await bannersService.getActiveBanners();
    res.json(banners);
  } catch (error) {
    next(error);
  }
}

async function getAllBanners(req, res, next) {
  try {
    const banners = await bannersService.getAllBanners();
    res.json(banners);
  } catch (error) {
    next(error);
  }
}

async function createBanner(req, res, next) {
  try {
    const banner = await bannersService.createBanner(req.body);
    res.status(201).json(banner);
  } catch (error) {
    next(error);
  }
}

async function updateBanner(req, res, next) {
  try {
    const banner = await bannersService.updateBanner(req.params.id, req.body);
    res.json(banner);
  } catch (error) {
    next(error);
  }
}

async function deleteBanner(req, res, next) {
  try {
    await bannersService.deleteBanner(req.params.id);
    res.json({ message: 'Banner eliminado' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getActiveBanners,
  getAllBanners,
  createBanner,
  updateBanner,
  deleteBanner
};
