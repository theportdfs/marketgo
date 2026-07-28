const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');
const { createCompany, getMyCompany, createBranch, createCashier, getCompanyAnalytics } = require('./companies.controller');

const router = Router();

router.post('/', verifyToken, checkRole('admin', 'merchant', 'company_admin'), createCompany);
router.get('/my-company', verifyToken, getMyCompany);
router.post('/branches', verifyToken, checkRole('admin', 'company_admin', 'merchant'), createBranch);
router.post('/cashiers', verifyToken, checkRole('admin', 'company_admin', 'merchant'), createCashier);
router.get('/analytics', verifyToken, checkRole('admin', 'company_admin', 'merchant'), getCompanyAnalytics);

module.exports = router;
