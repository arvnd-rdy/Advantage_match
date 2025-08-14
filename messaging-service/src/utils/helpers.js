const formatResponse = (success, data, message = null, meta = null) => {
  const response = {
    success,
    timestamp: new Date().toISOString()
  };
  
  if (message) response.message = message;
  if (data) response.data = data;
  if (meta) response.meta = meta;
  
  return response;
};

const formatError = (error, statusCode = 500) => {
  return {
    success: false,
    error: {
      message: error.message || 'Internal server error',
      code: statusCode,
      timestamp: new Date().toISOString()
    }
  };
};

const sanitizeMessage = (message) => {
  // Remove potential XSS content
  const sanitized = message.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  return sanitized.trim();
};

module.exports = {
  formatResponse,
  formatError,
  sanitizeMessage
};
