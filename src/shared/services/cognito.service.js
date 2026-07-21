const { CognitoIdentityProviderClient, SignUpCommand, InitiateAuthCommand, ConfirmSignUpCommand, ForgotPasswordCommand, ConfirmForgotPasswordCommand, ChangePasswordCommand, ResendConfirmationCodeCommand, GlobalSignOutCommand, AdminCreateUserCommand, RespondToAuthChallengeCommand } = require('@aws-sdk/client-cognito-identity-provider');

// Configuración inicial del cliente
const client = new CognitoIdentityProviderClient({ 
  region: process.env.AWS_REGION || 'us-east-1' 
});
const clientId = process.env.COGNITO_CLIENT_ID || '5ofstn9ld7eqop6atv857o0fhn';

/**
 * Registra a un nuevo usuario usando su correo electrónico.
 * @param {string} email - Correo electrónico
 * @param {string} password - Contraseña
 * @param {Array} attributes - Atributos extras (ej. [{Name: 'name', Value: 'Juan'}])
 */
async function signUp(email, password, attributes = []) {
  const command = new SignUpCommand({
    ClientId: clientId,
    Username: email,
    Password: password,
    UserAttributes: attributes
  });
  return await client.send(command);
}

/**
 * Confirma la cuenta con el código OTP enviado al correo.
 */
async function confirmSignUp(email, code) {
  const command = new ConfirmSignUpCommand({
    ClientId: clientId,
    Username: email,
    ConfirmationCode: code
  });
  return await client.send(command);
}

/**
 * Reenvía el código de confirmación al correo.
 */
async function resendSignUpCode(email) {
  const command = new ResendConfirmationCodeCommand({
    ClientId: clientId,
    Username: email
  });
  return await client.send(command);
}

/**
 * Inicia sesión usando el correo y la contraseña.
 */
async function signIn(email, password) {
  const command = new InitiateAuthCommand({
    AuthFlow: 'USER_PASSWORD_AUTH',
    ClientId: clientId,
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password
    }
  });
  return await client.send(command);
}

/**
 * Renueva el token usando el Refresh Token.
 */
async function refreshToken(token) {
  const command = new InitiateAuthCommand({
    AuthFlow: 'REFRESH_TOKEN_AUTH',
    ClientId: clientId,
    AuthParameters: {
      REFRESH_TOKEN: token
    }
  });
  return await client.send(command);
}

/**
 * Inicia el flujo de recuperación de contraseña (envía correo).
 */
async function forgotPassword(email) {
  const command = new ForgotPasswordCommand({
    ClientId: clientId,
    Username: email
  });
  return await client.send(command);
}

/**
 * Confirma el cambio de contraseña con el código del correo.
 */
async function confirmForgotPassword(email, code, newPassword) {
  const command = new ConfirmForgotPasswordCommand({
    ClientId: clientId,
    Username: email,
    ConfirmationCode: code,
    Password: newPassword
  });
  return await client.send(command);
}

/**
 * Cambia la contraseña (requiere que el usuario esté logueado).
 */
async function changePassword(accessToken, oldPassword, newPassword) {
  const command = new ChangePasswordCommand({
    AccessToken: accessToken,
    PreviousPassword: oldPassword,
    ProposedPassword: newPassword
  });
  return await client.send(command);
}

/**
 * Cierra la sesión global invalidando los tokens en todos los dispositivos.
 */
async function globalSignOut(accessToken) {
  const command = new GlobalSignOutCommand({
    AccessToken: accessToken
  });
  return await client.send(command);
}

/**
 * Crea un usuario desde el panel de administración (Envía correo con contraseña temporal).
 */
async function adminCreateUser(email, attributes = []) {
  const command = new AdminCreateUserCommand({
    UserPoolId: process.env.COGNITO_USER_POOL_ID,
    Username: email,
    UserAttributes: [
      ...attributes,
      { Name: 'email_verified', Value: 'true' }
    ],
    DesiredDeliveryMediums: ['EMAIL']
  });
  return await client.send(command);
}

/**
 * Responde al reto de NEW_PASSWORD_REQUIRED que pide AWS la primera vez.
 */
async function respondToNewPasswordChallenge(email, newPassword, session) {
  const command = new RespondToAuthChallengeCommand({
    ClientId: clientId,
    ChallengeName: 'NEW_PASSWORD_REQUIRED',
    Session: session,
    ChallengeResponses: {
      USERNAME: email,
      NEW_PASSWORD: newPassword
    }
  });
  return await client.send(command);
}

module.exports = {
  signUp,
  confirmSignUp,
  resendSignUpCode,
  signIn,
  refreshToken,
  forgotPassword,
  confirmForgotPassword,
  changePassword,
  globalSignOut,
  adminCreateUser,
  respondToNewPasswordChallenge
};
