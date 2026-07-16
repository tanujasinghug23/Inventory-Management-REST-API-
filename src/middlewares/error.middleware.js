const logger = require('../config/logger');
const ApiError = require('../utils/ApiError');

// Normalizes known Prisma errors into ApiError before final handling
const normalizePrismaError = (err) => {
  if (err.code === 'P2002') {
    return ApiError.conflict(`Duplicate value for field(s): ${err.meta?.target?.join(', ')}`);
  }
  if (err.code === 'P2025') {
    return ApiError.notFound('Record not found');
  }
  if (err.code === 'P2003') {
    return ApiError.badRequest('Invalid reference to related record');
  }
  return null;
};

const notFoundHandler = (req, res, next) => {
  next(ApiError.notFound(`Route ${req.originalUrl} not found`));
};

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (err.code && err.code.startsWith('P')) {
    error = normalizePrismaError(err) || ApiError.internal('Database error');
  }

  if (!(error instanceof ApiError)) {
    error = new ApiError(error.statusCode || 500, error.message || 'Internal server error');
  }

  logger.error(`${req.method} ${req.originalUrl} -> ${error.statusCode} ${error.message}`);
  if (error.statusCode === 500) logger.error(err.stack);

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    details: error.details || undefined,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = { notFoundHandler, errorHandler };
