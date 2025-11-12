const logger = require('../utils/logger');
const config = require('../config');

// Custom error class
class AppError extends Error {
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    Error.captureStackTrace(this, this.constructor);
  }
}

// 404 handler
const notFound = (req, res, next) => {
  const error = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(error);
};

// Global error handler
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error
  logger.error({
    message: err.message,
    statusCode: err.statusCode,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.userId || 'anonymous',
  });

  // Development error response
  if (config.env === 'development') {
    return res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack,
    });
  }

  // Production error response
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  }

  // Programming or unknown error: don't leak error details
  console.error('ERROR 💥', err);
  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong on the server',
  });
};

// Async handler wrapper
const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Database error handler
const handleDatabaseError = (err) => {
  if (err.message.includes('UNIQUE constraint failed')) {
    const field = err.message.split(':')[1]?.trim() || 'field';
    return new AppError(`This ${field} already exists`, 409);
  }
  if (err.message.includes('NOT NULL constraint failed')) {
    return new AppError('Required field is missing', 400);
  }
  if (err.message.includes('FOREIGN KEY constraint failed')) {
    return new AppError('Referenced resource does not exist', 400);
  }
  return new AppError('Database operation failed', 500, false);
};

module.exports = {
  AppError,
  notFound,
  errorHandler,
  asyncHandler,
  handleDatabaseError,
};
