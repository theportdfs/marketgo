const companiesService = require('./companies.service');

async function createCompany(req, res, next) {
  try {
    const company = await companiesService.createCompany(req.user.id, req.body);
    res.status(201).json(company);
  } catch (error) {
    next(error);
  }
}

async function getMyCompany(req, res, next) {
  try {
    const company = await companiesService.getMyCompany(req.user);
    res.json(company || null);
  } catch (error) {
    next(error);
  }
}

async function createBranch(req, res, next) {
  try {
    const branch = await companiesService.createBranch(req.user, req.body);
    res.status(201).json(branch);
  } catch (error) {
    next(error);
  }
}

async function createCashier(req, res, next) {
  try {
    const cashier = await companiesService.createCashier(req.user, req.body);
    res.status(201).json(cashier);
  } catch (error) {
    next(error);
  }
}

async function getCompanyAnalytics(req, res, next) {
  try {
    const analytics = await companiesService.getCompanyAnalytics(req.user);
    res.json(analytics);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createCompany,
  getMyCompany,
  createBranch,
  createCashier,
  getCompanyAnalytics
};
