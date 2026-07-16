const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/token');
const prisma = require('../config/db');

const authenticate = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Access token missing');
  }

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    throw ApiError.unauthorized('Invalid or expired access token');
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user) throw ApiError.unauthorized('User no longer exists');

  req.user = { id: user.id, role: user.role, email: user.email };
  next();
};

// Usage: authorize('ADMIN', 'MANAGER')
const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) throw ApiError.unauthorized();
  if (!allowedRoles.includes(req.user.role)) {
    throw ApiError.forbidden('You do not have permission to perform this action');
  }
  next();
};

module.exports = { authenticate, authorize };
