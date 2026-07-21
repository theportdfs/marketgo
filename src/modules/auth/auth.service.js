const authRepository = require('./auth.repository');
const cognitoService = require('../../shared/services/cognito.service');
// Generación de tokens local ya no se usa para login principal, pero si se necesitara temporalmente:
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
  if (!payload || !payload.name || !payload.email) {
    throw new Error('name y email son requeridos');
  }

  const role = payload.role || 'customer';
  
  if (role === 'customer' && !payload.password) {
    throw new Error('contraseña es requerida para clientes');
  }

  if (!ALLOWED_PUBLIC_ROLES.includes(role)) {
    throw new Error('Solo se puede registrar customer o merchant desde este endpoint');
  }

  const existingUser = await authRepository.findByEmail(payload.email);
  if (existingUser) {
    const error = new Error('El correo ya está registrado localmente');
    error.status = 409;
    throw error;
  }

  // 1. Register in Cognito
  try {
    if (role === 'merchant') {
      await cognitoService.adminCreateUser(payload.email, [
        { Name: 'name', Value: payload.name }
      ]);
    } else {
      await cognitoService.signUp(payload.email, payload.password, [
        { Name: 'name', Value: payload.name }
      ]);
    }
  } catch (err) {
    const error = new Error(`Error en Cognito: ${err.message}`);
    error.status = 400;
    throw error;
  }

  // 2. Save user in local SQLite DB
  const user = await authRepository.createUser({
    name: payload.name,
    email: payload.email,
    phone: payload.phone || null,
    passwordHash: 'COGNITO', // Ya no guardamos hash local
    role,
    isActive: true
  });

  return sanitizeUser(user);
}

async function login(payload) {
  if (!payload || !payload.email || !payload.password) {
    throw new Error('email y contraseña son requeridos');
  }

  let cognitoAuthResult;
  let authResponse;
  try {
    // 1. Authenticate with Cognito
    authResponse = await cognitoService.signIn(payload.email, payload.password);
    cognitoAuthResult = authResponse.AuthenticationResult;
  } catch (err) {
    console.error('AWS Cognito Error en Login:', err.name, err.message);
    const error = new Error(
      err.message === 'User is not confirmed.' ? 'Usuario no confirmado. Revisa tu correo.' : 
      'Credenciales inválidas o error en AWS.'
    );
    error.status = err.name === 'UserNotConfirmedException' ? 403 : 401;
    error.code = err.name;
    throw error;
  }

  // Si Cognito devuelve un Challenge (ej: NEW_PASSWORD_REQUIRED para usuarios creados por Admin)
  if (authResponse.ChallengeName) {
    return {
      challengeName: authResponse.ChallengeName,
      session: authResponse.Session,
      email: payload.email // necesario para responder al challenge
    };
  }

  cognitoAuthResult = authResponse.AuthenticationResult;

  // 2. Check local user existence
  const user = await authRepository.findByEmail(payload.email);
  if (!user) {
    const error = new Error('Usuario autenticado en AWS pero no encontrado localmente');
    error.status = 404;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error('Usuario inactivo localmente');
    error.status = 403;
    throw error;
  }

  return {
    token: cognitoAuthResult.IdToken, // Usamos el IdToken o AccessToken de Cognito
    accessToken: cognitoAuthResult.AccessToken,
    refreshToken: cognitoAuthResult.RefreshToken,
    user: sanitizeUser(user)
  };
}

async function confirmRegistration(payload) {
  if (!payload || !payload.email || !payload.code) {
    throw new Error('email y código son requeridos');
  }

  try {
    await cognitoService.confirmSignUp(payload.email, payload.code);
    return { success: true, message: 'Cuenta confirmada con éxito' };
  } catch (err) {
    const error = new Error(`Error confirmando cuenta: ${err.message}`);
    error.status = 400;
    throw error;
  }
}

async function resendCode(payload) {
  if (!payload || !payload.email) {
    throw new Error('email es requerido');
  }

  try {
    await cognitoService.resendSignUpCode(payload.email);
    return { success: true, message: 'Código reenviado' };
  } catch (err) {
    const error = new Error(`Error reenviando código: ${err.message}`);
    error.status = 400;
    throw error;
  }
}

async function handleNewPassword(payload) {
  if (!payload || !payload.email || !payload.password || !payload.session) {
    throw new Error('email, password y session son requeridos para cambiar la contraseña');
  }

  let authResponse;
  try {
    const response = await cognitoService.respondToNewPasswordChallenge(
      payload.email,
      payload.password,
      payload.session
    );
    authResponse = response.AuthenticationResult;
  } catch (err) {
    console.error('AWS Cognito Error en New Password:', err.name, err.message);
    const error = new Error('Error al establecer la nueva contraseña.');
    error.status = 400;
    error.code = err.name;
    throw error;
  }

  // 2. Check local user existence
  const user = await authRepository.findByEmail(payload.email);
  if (!user) {
    const error = new Error('Usuario autenticado en AWS pero no encontrado localmente');
    error.status = 404;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error('Usuario inactivo localmente');
    error.status = 403;
    throw error;
  }

  return {
    token: authResponse.IdToken,
    accessToken: authResponse.AccessToken,
    refreshToken: authResponse.RefreshToken,
    user: sanitizeUser(user)
  };
}

module.exports = {
  createUser,
  login,
  confirmRegistration,
  resendCode,
  handleNewPassword
};