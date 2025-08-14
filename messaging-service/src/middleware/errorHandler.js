const { formatError } = require('../utils/helpers');

const errorHandler = (err, req, res, next) => {
  console.error('Error occurred:', err.stack);
  
  // Handle specific error types
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json(formatError({
      message: 'Validation error',
      details: err.errors.map(e => e.message)
    }, 400));
  }
  
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json(formatError({
      message: 'Duplicate entry',
      details: err.errors.map(e => e.message)
    }, 409));
  }
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json(formatError({
      message: 'Invalid token'
    }, 401));
  }
  
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json(formatError({
      message: 'Token expired'
    }, 401));
  }
  
  // Default error response
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  res.status(statusCode).json(formatError({ message }, statusCode));
};

const notFoundHandler = (req, res) => {
  res.status(404).json(formatError({
    message: `Route ${req.originalUrl} not found`
  }, 404));
};

module.exports = {
  errorHandler,
  notFoundHandler
};
