const bcrypt = require('bcrypt');
const authRepository = require('./auth.repository');
const { generateToken } = require('../../shared/middlewares/generateToken');

const ALLOWED_PUBLIC_ROLES = ['customer', 'merchant'];

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive
  };
}

async function createUser(payload) {
  if (!payload || !payload.name || !payload.email || !payload.password) {
    throw new Error('name, email y contraseña son requeridos');
  }

  const role = payload.role || 'customer';
  if (!ALLOWED_PUBLIC_ROLES.includes(role)) {
    throw new Error('Solo se puede registrar customer o merchant desde este endpoint');
  }

  const existingUser = await authRepository.findByEmail(payload.email);
  if (existingUser) {
    const error = new Error('El correo ya está registrado');
    error.status = 409;
    throw error;
  }

  const passwordHash = await bcrypt.hash(payload.password, 10);

  const user = await authRepository.createUser({
    name: payload.name,
    email: payload.email,
    phone: payload.phone || null,
    passwordHash,
    role,
    isActive: true
  });

  return sanitizeUser(user);
}

async function login(payload) {
  if (!payload || !payload.email || !payload.password) {
    throw new Error('email y contraseña son requeridos');
  }

  const user = await authRepository.findByEmail(payload.email);
  if (!user) {
    const error = new Error('Usuario no encontrado');
    error.status = 404;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error('Usuario inactivo');
    error.status = 403;
    throw error;
  }

  const isValidPassword = await bcrypt.compare(payload.password, user.passwordHash);
  if (!isValidPassword) {
    const error = new Error('Credenciales inválidas');
    error.status = 401;
    throw error;
  }

  const token = generateToken(user);

  return {
    token,
    user: sanitizeUser(user)
  };
}

module.exports = {
  createUser,
  login
};