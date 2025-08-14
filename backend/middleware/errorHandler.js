const { ActivityLog } = require('../models');

// Custom error classes
class AppError extends Error {
  constructor(message, statusCode, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.code = code;

    Error.captureStackTrace(this, this.constructor);
  }
}

class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400, 'VALIDATION_ERROR');
    this.errors = errors;
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404, 'NOT_FOUND');
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized access') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Forbidden access') {
    super(message, 403, 'FORBIDDEN');
  }
}

class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409, 'CONFLICT');
  }
}

// Database error handlers
const handleSequelizeValidationError = (err) => {
  const errors = err.errors.map(error => ({
    field: error.path,
    message: error.message,
    value: error.value
  }));
  
  return new ValidationError('Database validation failed', errors);
};

const handleSequelizeUniqueConstraintError = (err) => {
  const field = err.errors[0]?.path || 'field';
  const message = `${field} already exists`;
  return new ConflictError(message);
};

const handleSequelizeForeignKeyConstraintError = (err) => {
  return new ValidationError('Referenced resource does not exist');
};

const handleSequelizeDatabaseError = (err) => {
  if (err.name === 'SequelizeConnectionError') {
    return new AppError('Database connection failed', 500, 'DB_CONNECTION_ERROR');
  }
  return new AppError('Database error occurred', 500, 'DB_ERROR');
};

// JWT error handlers
const handleJWTError = () => {
  return new UnauthorizedError('Invalid token');
};

const handleJWTExpiredError = () => {
  return new UnauthorizedError('Token has expired');
};

// Multer error handlers
const handleMulterError = (err) => {
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return new ValidationError('File too large');
    case 'LIMIT_FILE_COUNT':
      return new ValidationError('Too many files');
    case 'LIMIT_UNEXPECTED_FILE':
      return new ValidationError('Unexpected file field');
    default:
      return new ValidationError(`Upload error: ${err.message}`);
  }
};

// Log error for monitoring
const logError = async (err, req) => {
  try {
    const errorLog = {
      message: err.message,
      stack: err.stack,
      statusCode: err.statusCode,
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      userId: req.user?.id,
      timestamp: new Date()
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('Error:', errorLog);
    }

    // Log to database if user exists
    if (req.user?.id && err.statusCode >= 500) {
      await ActivityLog.create({
        user_id: req.user.id,
        action: 'error_occurred',
        entity_type: 'system',
        details: `${err.message} at ${req.url}`,
        ip_address: req.ip,
        user_agent: req.get('User-Agent'),
        metadata: JSON.stringify({
          statusCode: err.statusCode,
          stack: err.stack
        }),
        timestamp: new Date()
      });
    }

    // In production, log to external service (e.g., Sentry, LogRocket)
    if (process.env.NODE_ENV === 'production') {
      // External logging service integration here
    }
  } catch (logErr) {
    console.error('Failed to log error:', logErr);
  }
};

// Send error response
const sendErrorResponse = (err, req, res) => {
  const { statusCode, message, code, errors } = err;
  
  // Base response
  const response = {
    success: false,
    message,
    error: {
      code: code || 'INTERNAL_ERROR',
      statusCode
    }
  };

  // Add validation errors if present
  if (errors && errors.length > 0) {
    response.error.details = errors;
  }

  // Add request ID for tracking
  if (req.id) {
    response.error.requestId = req.id;
  }

  // Include stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.error.stack = err.stack;
  }

  // Add retry information for rate limiting
  if (statusCode === 429) {
    response.retryAfter = err.retryAfter || 60;
  }

  res.status(statusCode).json(response);
};

// Main error handling middleware
const globalErrorHandler = async (err, req, res, next) => {
  try {
    let error = { ...err };
    error.message = err.message;

    // Handle different error types
    if (err.name === 'SequelizeValidationError') {
      error = handleSequelizeValidationError(err);
    } else if (err.name === 'SequelizeUniqueConstraintError') {
      error = handleSequelizeUniqueConstraintError(err);
    } else if (err.name === 'SequelizeForeignKeyConstraintError') {
      error = handleSequelizeForeignKeyConstraintError(err);
    } else if (err.name === 'SequelizeDatabaseError' || err.name === 'SequelizeConnectionError') {
      error = handleSequelizeDatabaseError(err);
    } else if (err.name === 'JsonWebTokenError') {
      error = handleJWTError();
    } else if (err.name === 'TokenExpiredError') {
      error = handleJWTExpiredError();
    } else if (err.name === 'MulterError') {
      error = handleMulterError(err);
    } else if (err.code === 'ENOENT') {
      error = new NotFoundError('File not found');
    } else if (err.code === 'EACCES') {
      error = new ForbiddenError('Permission denied');
    } else if (!err.isOperational) {
      // Programming or unknown error
      error = new AppError('Something went wrong', 500, 'INTERNAL_ERROR');
    }

    // Set default status code if not set
    if (!error.statusCode) {
      error.statusCode = 500;
    }

    // Log error
    await logError(error, req);

    // Send response
    sendErrorResponse(error, req, res);

  } catch (handlerError) {
    console.error('Error in error handler:', handlerError);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: {
        code: 'HANDLER_ERROR',
        statusCode: 500
      }
    });
  }
};

// 404 handler for unmatched routes
const notFoundHandler = (req, res, next) => {
  const error = new NotFoundError(`Route ${req.originalUrl} not found`);
  next(error);
};

// Async error wrapper
const asyncErrorHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Validation error helper
const createValidationError = (message, field = null) => {
  const errors = field ? [{ field, message }] : [];
  return new ValidationError(message, errors);
};

// Success response helper
const sendSuccess = (res, data = null, message = 'Success', statusCode = 200) => {
  const response = {
    success: true,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  res.status(statusCode).json(response);
};

// Pagination response helper
const sendPaginatedResponse = (res, data, pagination, message = 'Success') => {
  res.json({
    success: true,
    message,
    data,
    pagination
  });
};

module.exports = {
  // Error classes
  AppError,
  ValidationError,
  NotFoundError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  
  // Middleware
  globalErrorHandler,
  notFoundHandler,
  asyncErrorHandler,
  
  // Helpers
  createValidationError,
  sendSuccess,
  sendPaginatedResponse,
  logError
};