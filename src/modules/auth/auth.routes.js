const { Router } = require('express');
const verifyToken = require('../../shared/middlewares/verifyToken');
const checkRole = require('../../shared/middlewares/checkRole');
const { register, createMerchant, login, confirm, resend, me } = require('./auth.controller');

const router = Router();

router.post('/register', register);
router.post('/merchant', verifyToken, checkRole('admin'), createMerchant);
router.post('/login', login);
router.post('/confirm', confirm);
router.post('/resend', resend);
router.get('/me', verifyToken, me);

module.exports = router;