const rateLimit = require('express-rate-limit');
const { ActivityLog } = require('../models');

// Store for rate limiting (in production, use Redis)
const store = new Map();

// Basic rate limiter
const createRateLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000, // 15 minutes
    max = 100, // limit each IP to 100 requests per windowMs
    message = 'Too many requests from this IP, please try again later',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    keyGenerator = (req) => req.ip,
    skip = () => false
  } = options;

  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message,
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests,
    skipFailedRequests,
    keyGenerator,
    skip,
    handler: (req, res) => {
      // Log rate limit violations
      if (req.user) {
        ActivityLog.create({
          user_id: req.user.id,
          action: 'rate_limit_exceeded',
          entity_type: 'system',
          details: `Rate limit exceeded for ${req.path}`,
          ip_address: req.ip,
          user_agent: req.get('User-Agent'),
          timestamp: new Date()
        }).catch(console.error);
      }

      res.status(429).json({
        success: false,
        message,
        retryAfter: Math.ceil(windowMs / 1000)
      });
    }
  });
};

// Strict rate limiter for auth endpoints
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  message: 'Too many authentication attempts, please try again in 15 minutes',
  skipSuccessfulRequests: true
});

// General API rate limiter
const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // 1000 requests per window
  message: 'Too many API requests, please try again later'
});

// Upload rate limiter
const uploadLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 50, // 50 uploads per hour
  message: 'Too many upload requests, please try again in an hour'
});

// Search rate limiter
const searchLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 100, // 100 searches per 5 minutes
  message: 'Too many search requests, please slow down'
});

// Message/communication rate limiter
const messageLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 messages per minute
  message: 'Too many messages sent, please wait a moment'
});

// Payment operations limiter
const paymentLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 payment operations per hour
  message: 'Too many payment requests, please try again later'
});

// Admin operations limiter
const adminLimiter = createRateLimiter({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 200, // 200 admin operations per 5 minutes
  message: 'Too many admin operations, please slow down',
  skip: (req) => req.user?.role !== 'admin' // Only apply to admin users
});

// Dynamic rate limiter based on user subscription
const subscriptionBasedLimiter = (req, res, next) => {
  // Default limits for free users
  let maxRequests = 100;
  let windowMs = 15 * 60 * 1000; // 15 minutes

  // Adjust limits based on user subscription
  if (req.user?.subscription) {
    const subscription = req.user.subscription;
    switch (subscription.plan?.name?.toLowerCase()) {
      case 'premium':
        maxRequests = 1000;
        break;
      case 'pro':
        maxRequests = 500;
        break;
      case 'basic':
        maxRequests = 200;
        break;
      default:
        maxRequests = 100;
    }
  }

  // Create dynamic limiter
  const limiter = createRateLimiter({
    windowMs,
    max: maxRequests,
    keyGenerator: (req) => req.user?.id || req.ip,
    message: `API limit exceeded for your subscription tier. Upgrade for higher limits.`
  });

  return limiter(req, res, next);
};

// IP-based limiter for anonymous users
const anonymousLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // 50 requests for anonymous users
  skip: (req) => !!req.user, // Skip if user is authenticated
  message: 'Too many requests. Please sign in for higher limits.'
});

// Burst protection - very short window with low limit
const burstProtection = createRateLimiter({
  windowMs: 1000, // 1 second
  max: 10, // 10 requests per second
  message: 'Too many requests in a short time, please slow down'
});

// Request-specific limiters
const requestLimiters = {
  // Auth endpoints
  '/api/auth/login': authLimiter,
  '/api/auth/register': authLimiter,
  '/api/auth/forgot-password': createRateLimiter({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3, // 3 password reset attempts per hour
    message: 'Too many password reset attempts'
  }),

  // File uploads
  '/api/uploads/*': uploadLimiter,
  '/api/files/*': uploadLimiter,
  '/api/portfolio/upload': uploadLimiter,

  // Search endpoints
  '/api/search/*': searchLimiter,
  '/api/recommendations/*': searchLimiter,

  // Messages
  '/api/messages/*': messageLimiter,
  '/api/conversations/*': messageLimiter,

  // Payments
  '/api/payments/*': paymentLimiter,
  '/api/invoices/*': paymentLimiter,

  // Admin
  '/api/admin/*': adminLimiter
};

// Middleware to apply appropriate rate limiter
const applyRateLimiter = (req, res, next) => {
  const path = req.path;
  
  // Check for exact path match
  if (requestLimiters[path]) {
    return requestLimiters[path](req, res, next);
  }
  
  // Check for wildcard matches
  for (const [pattern, limiter] of Object.entries(requestLimiters)) {
    if (pattern.endsWith('*')) {
      const basePattern = pattern.slice(0, -1);
      if (path.startsWith(basePattern)) {
        return limiter(req, res, next);
      }
    }
  }
  
  // Apply default limiters
  if (req.user) {
    return subscriptionBasedLimiter(req, res, next);
  } else {
    return anonymousLimiter(req, res, next);
  }
};

// Global rate limiting middleware stack
const globalRateLimiting = [
  burstProtection, // Always apply burst protection first
  applyRateLimiter  // Then apply specific limiters
];

// Rate limit bypass for testing/development
const bypassRateLimit = (req, res, next) => {
  if (process.env.NODE_ENV === 'test' || process.env.BYPASS_RATE_LIMIT === 'true') {
    return next();
  }
  return applyRateLimiter(req, res, next);
};

// Get rate limit status for user
const getRateLimitStatus = (req, res) => {
  try {
    const key = req.user?.id || req.ip;
    // This would need to be implemented based on your rate limiting store
    // For now, return mock data
    
    res.json({
      success: true,
      data: {
        remaining: 950,
        limit: 1000,
        resetTime: new Date(Date.now() + 15 * 60 * 1000)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to get rate limit status'
    });
  }
};

module.exports = {
  createRateLimiter,
  authLimiter,
  apiLimiter,
  uploadLimiter,
  searchLimiter,
  messageLimiter,
  paymentLimiter,
  adminLimiter,
  subscriptionBasedLimiter,
  anonymousLimiter,
  burstProtection,
  globalRateLimiting,
  bypassRateLimit,
  getRateLimitStatus,
  applyRateLimiter
};