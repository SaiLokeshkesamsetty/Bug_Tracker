const jwt = require('jsonwebtoken');
const { User, Role, Permission } = require('../models');
require('dotenv').config();

const protect = async (req, res, next) => {
    let token;

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from the token (exclude password)
            req.user = await User.findByPk(decoded.id, {
                attributes: { exclude: ['password_hash'] },
                include: [
                    {
                        model: Role,
                        include: [Permission]
                    }
                ]
            });

            if (!req.user) {
                return res.status(401).json({ message: 'User not found' });
            }

            if (!req.user.is_active) {
                return res.status(401).json({ message: 'User account is deactivated' });
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'Not authorized' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        const userRole = req.user && req.user.Role ? req.user.Role.name : 'No Role';
        console.log('--- Authorize Debug ---');
        console.log('User ID:', req.user ? req.user.id : 'No User');
        console.log('User Role:', userRole);
        console.log('Allowed Roles:', roles);

        if (!req.user.Role || !roles.some(role => role.trim().toLowerCase() === userRole.trim().toLowerCase())) {
            console.log('Authorization FAILED');
            return res.status(403).json({
                message: `User role '${userRole}' is not authorized. Allowed: ${roles.join(', ')}`
            });
        }
        console.log('Authorization SUCCESS');
        next();
    };
};

// Check for specific permission
const checkPermission = (permissionName) => {
    return (req, res, next) => {
        const userPermissions = req.user.Role.Permissions.map(p => p.name);
        if (!userPermissions.includes(permissionName)) {
            return res.status(403).json({ message: `Permission denied: ${permissionName}` });
        }
        next();
    };
};

module.exports = { protect, authorize, checkPermission };
