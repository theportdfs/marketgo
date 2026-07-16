const bundlesService = require('./bundles.service');
const { Store } = require('../../database/models');

async function getStoreId(user) {
  if (user.role === 'admin') return null;
  const store = await Store.findOne({ where: { merchant_id: user.id } });
  if (!store) throw new Error('Tienda no encontrada para este merchant');
  return store.id;
}

async function createBundle(req, res, next) {
  try {
    const storeId = await getStoreId(req.user);
    const bundle = await bundlesService.createBundle(storeId, req.body);
    res.status(201).json(bundle);
  } catch (error) {
    next(error);
  }
}

async function getStoreBundles(req, res, next) {
  try {
    const storeId = await getStoreId(req.user);
    let bundles;
    if (storeId === null) {
      bundles = await bundlesService.getAllGlobalBundles();
    } else {
      bundles = await bundlesService.getBundlesByStore(storeId);
    }
    res.json(bundles);
  } catch (error) {
    next(error);
  }
}

async function updateBundle(req, res, next) {
  try {
    const storeId = await getStoreId(req.user);
    const { id } = req.params;
    const bundle = await bundlesService.updateBundle(id, storeId, req.body);
    res.json(bundle);
  } catch (error) {
    next(error);
  }
}

async function deleteBundle(req, res, next) {
  try {
    const storeId = await getStoreId(req.user);
    const { id } = req.params;
    await bundlesService.deleteBundle(id, storeId);
    res.json({ message: 'Bundle deleted successfully' });
  } catch (error) {
    next(error);
  }
}

// Public API
async function getPublicBundles(req, res, next) {
  try {
    const storeId = req.store.id; // from storeSlug middleware
    const localBundles = await bundlesService.getBundlesByStore(storeId);
    const globalBundlesWithParticipation = await bundlesService.getGlobalBundlesForStore(storeId);
    
    const acceptedGlobalBundles = globalBundlesWithParticipation.filter(b => {
      const participation = b.participations && b.participations.length > 0 ? b.participations[0] : null;
      return participation && participation.status === 'accepted';
    });
    
    // filter active only
    const allBundles = [...acceptedGlobalBundles, ...localBundles].filter(b => b.isActive);
    res.json(allBundles);
  } catch (error) {
    next(error);
  }
}

async function getGlobalBundlesSuggestions(req, res, next) {
  try {
    const storeId = await getStoreId(req.user);
    if (storeId === null) return res.status(403).json({ error: 'Only merchants can access suggestions' });
    const suggestions = await bundlesService.getGlobalBundlesForStore(storeId);
    res.json(suggestions);
  } catch (error) {
    next(error);
  }
}

async function optInGlobalBundle(req, res, next) {
  try {
    const storeId = await getStoreId(req.user);
    if (storeId === null) return res.status(403).json({ error: 'Only merchants can opt-in' });
    const { id } = req.params;
    const { status } = req.body;
    
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    const participation = await bundlesService.setGlobalBundleParticipation(storeId, id, status);
    res.json(participation);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createBundle,
  getStoreBundles,
  updateBundle,
  deleteBundle,
  getPublicBundles,
  getGlobalBundlesSuggestions,
  optInGlobalBundle
};
