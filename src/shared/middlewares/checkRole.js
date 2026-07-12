const checkRole = (...allowedRoles) => {
    const roles = Array.isArray(allowedRoles[0]) ? allowedRoles[0] : allowedRoles;

    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Se requiere autenticación.' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'No tienes permisos para realizar esta acción.' });
        }

        next();
    };
};

module.exports = checkRole;