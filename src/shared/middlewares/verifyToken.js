const { CognitoJwtVerifier } = require('aws-jwt-verify');
const authRepository = require('../../modules/auth/auth.repository');

// Inicializamos el verificador de Cognito
const verifier = CognitoJwtVerifier.create({
  userPoolId: process.env.COGNITO_USER_POOL_ID || 'us-east-1_iDql0ajl7',
  tokenUse: "id", // El IdToken de Cognito contiene el email
  clientId: process.env.COGNITO_CLIENT_ID || '5ofstn9ld7eqop6atv857o0fhn',
});

const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ message: 'Acceso denegado. Token no proporcionado.' });
    }

    try {
        // Validamos contra AWS (firma, expiración, etc.)
        const decoded = await verifier.verify(token);
        
        // AWS confirmó el token, pero necesitamos el rol del usuario de nuestra BD local
        const user = await authRepository.findByEmail(decoded.email);
        if (!user) {
             return res.status(401).json({ message: 'Usuario verificado en AWS pero no existe en la base local' });
        }
        
        // Inyectamos el usuario a la request para que otros middlewares (como checkRole) lo usen
        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        };
        next();
    } catch (error) {
        console.error('Error al verificar JWT Cognito:', error.message); 
        return res.status(401).json({ message: 'Token inválido o expirado.' });
    }
};

module.exports = verifyToken;