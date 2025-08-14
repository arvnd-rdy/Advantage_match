const { ActivityLog } = require('../models');

const activityLogger = (options = {}) => {
  return async (req, res, next) => {
    // Skip certain routes
    if (options.skip && options.skip.some(pattern => req.path.match(pattern))) {
      return next();
    }

    const startTime = Date.now();
    
    // Capture response
    const originalSend = res.send;
    res.send = function(data) {
      const responseTime = Date.now() - startTime;
      
      // Log async to avoid blocking response
      setImmediate(() => logActivity(req, res, responseTime, data));
      
      return originalSend.call(this, data);
    };

    next();
  };
};

const logActivity = async (req, res, responseTime, responseData) => {
  try {
    await ActivityLog.create({
      user_id: req.user?.id,
      action: `${req.method}_${req.route?.path || req.path}`,
      entity_type: 'api_request',
      ip_address: req.ip,
      user_agent: req.get('User-Agent'),
      method: req.method,
      endpoint: req.path,
      status_code: res.statusCode,
      response_time: responseTime,
      success: res.statusCode < 400,
      // Add more fields as needed
    });
  } catch (error) {
    console.error('Activity logging failed:', error);
  }
};