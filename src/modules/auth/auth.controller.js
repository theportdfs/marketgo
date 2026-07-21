const authService = require('./auth.service');

async function register(req, res, next) {
  try {
    const user = await authService.createUser({
      ...req.body,
      role: 'customer'
    });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

async function createMerchant(req, res, next) {
  try {
    const user = await authService.createUser({
      ...req.body,
      role: 'merchant'
    });
    res.status(201).json(user);
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function confirm(req, res, next) {
  try {
    const result = await authService.confirmRegistration(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

async function resend(req, res, next) {
  try {
    const result = await authService.resendCode(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

function me(req, res) {
  res.json({
    user: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    }
  });
}

async function handleNewPassword(req, res, next) {
  try {
    const result = await authService.handleNewPassword(req.body);
    res.json(result);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  createMerchant,
  login,
  confirm,
  resend,
  me,
  handleNewPassword
};