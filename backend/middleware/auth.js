const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/sequelize/UserSequelize');
const { TokenBlacklist } = require('../models');
const JWT_CONFIG = require('../config/jwt');

// Constants
const JWT_SECRET = JWT_CONFIG.secret;
const REFRESH_SECRET = JWT_CONFIG.refreshSecret;
const ACCESS_TOKEN_EXPIRY = JWT_CONFIG.accessTokenExpiry;
const REFRESH_TOKEN_EXPIRY = JWT_CONFIG.refreshTokenExpiry;
const MAX_SESSIONS = parseInt(process.env.MAX_SESSIONS) || 5;
const SESSION_TIMEOUT = parseInt(process.env.SESSION_TIMEOUT) || 24 * 60 * 60 * 1000; // 24 hours

// Enhanced JWT token verification with session management
const authenticateToken = async (req, res, next) => {
  try {
    console.log('🔐 Auth middleware called for:', req.method, req.path);
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    console.log('🔑 Token extracted:', token ? 'Present' : 'Missing');

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({
        success: false,
        message: 'Access token is required',
        code: 'TOKEN_MISSING'
      });
    }

    // Check token blacklist
    console.log('🔍 Checking token blacklist...');
    const isBlacklisted = await TokenBlacklist.findOne({ where: { token } });
    if (isBlacklisted) {
      console.log('❌ Token is blacklisted');
      return res.status(401).json({
        success: false,
        message: 'Token has been invalidated',
        code: 'TOKEN_BLACKLISTED'
      });
    }
    console.log('✅ Token not blacklisted');

    // Verify and decode token
    let decoded;
    try {
      console.log('🔓 Verifying JWT token...');
      console.log('🎫 Token to verify (first 50 chars):', token.substring(0, 50) + '...');
      console.log('🔑 JWT_SECRET being used:', JWT_SECRET.substring(0, 10) + '...');
      decoded = jwt.verify(token, JWT_SECRET);
      console.log('✅ Token verified successfully for user:', decoded.userId);
      console.log('📄 Decoded token payload:', decoded);
    } catch (jwtError) {
      console.log('❌ JWT verification failed:', jwtError.message);
      console.log('❌ JWT error name:', jwtError.name);
      console.log('❌ Full JWT error:', jwtError);
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired',
          code: 'TOKEN_EXPIRED'
        });
      }
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        code: 'TOKEN_INVALID'
      });
    }

    // Validate user and session
    console.log('👤 Looking up user:', decoded.userId);
    const user = await User.findByPk(decoded.userId);
    console.log('👤 User found:', user ? 'Yes' : 'No');
    console.log('👤 User status:', user ? user.status : 'N/A');
    if (!user || user.status !== 'active') {
      console.log('❌ User not found or inactive');
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive',
        code: 'USER_INVALID'
      });
    }
    console.log('✅ User validation passed');

    // Session validation
    if (decoded.sessionId) {
      const isValidSession = await validateSession(decoded.userId, decoded.sessionId, req);
      if (!isValidSession) {
        return res.status(401).json({
          success: false,
          message: 'Invalid session',
          code: 'SESSION_INVALID'
        });
      }
    }

    // Security checks
    await performSecurityChecks(user, decoded, req);

    // Attach user data to request
    req.userId = decoded.userId;
    req.user = user;
    req.userRole = user.role;
    req.sessionId = decoded.sessionId;
    req.tokenExpiry = decoded.exp;

    console.log('🔗 Attaching user data to request:');
    console.log('   req.userId:', req.userId);
    console.log('   req.userRole:', req.userRole);
    console.log('   user.role:', user.role);
    console.log('   req.user exists:', !!req.user);

    // Update last activity
    await updateLastActivity(decoded.userId, req.ip, req.get('User-Agent'));

    console.log('✅ Authentication middleware completed - proceeding to next');
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication failed',
      code: 'AUTH_ERROR'
    });
  }
};

// Generate token pair (access + refresh)
const generateTokenPair = async (user, deviceInfo = {}) => {
  const sessionId = crypto.randomUUID();
  const payload = {
    userId: user.id,
    sessionId,
    role: user.role,
    deviceId: deviceInfo.deviceId || crypto.randomUUID()
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { 
    expiresIn: ACCESS_TOKEN_EXPIRY,
    issuer: JWT_CONFIG.issuer,
    audience: 'api'
  });

  const refreshToken = jwt.sign(payload, REFRESH_SECRET, { 
    expiresIn: REFRESH_TOKEN_EXPIRY,
    issuer: JWT_CONFIG.issuer,
    audience: 'refresh'
  });

  // Store session info (you'd implement session storage)
  await createSession(user.id, sessionId, deviceInfo);

  return { accessToken, refreshToken, sessionId };
};

// Refresh token validation and rotation
const refreshTokenValidation = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token required',
        code: 'REFRESH_TOKEN_MISSING'
      });
    }

    // Verify refresh token
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, REFRESH_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
        code: 'REFRESH_TOKEN_INVALID'
      });
    }

    // Validate user and session
    const user = await User.findByPk(decoded.userId);
    if (!user || user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive',
        code: 'USER_INVALID'
      });
    }

    // Generate new token pair
    const deviceInfo = {
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      deviceId: decoded.deviceId
    };

    const tokens = await generateTokenPair(user, deviceInfo);

    // Blacklist old refresh token
    await TokenBlacklist.create({ 
      token: refreshToken, 
      expires_at: new Date(decoded.exp * 1000) 
    });

    req.tokens = tokens;
    req.user = user;
    next();
  } catch (error) {
    console.error('Refresh token error:', error);
    return res.status(500).json({
      success: false,
      message: 'Token refresh failed',
      code: 'REFRESH_ERROR'
    });
  }
};

// Enhanced role-based authorization
const requireRole = (roles, options = {}) => {
  return async (req, res, next) => {
    console.log('🔒 RequireRole middleware called');
    console.log('   Required roles:', roles);
    console.log('   User role from req.userRole:', req.userRole);
    console.log('   User role from req.user.role:', req.user?.role);
    console.log('   User ID:', req.userId);
    console.log('   User object exists:', !!req.user);
    
    // Use req.user.role as fallback if req.userRole is not set
    const userRole = req.userRole || req.user?.role;
    
    if (!userRole) {
      console.log('❌ No user role found');
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      });
    }

    const roleArray = Array.isArray(roles) ? roles : [roles];
    console.log('   Role array to check:', roleArray);
    console.log('   User role:', userRole);
    console.log('   Role check result:', roleArray.includes(userRole));
    
    if (!roleArray.includes(userRole)) {
      console.log('❌ Role check failed');
      // Log unauthorized access attempt
      await logSecurityEvent(req.userId, 'UNAUTHORIZED_ACCESS', {
        attemptedRole: roleArray,
        userRole: userRole,
        endpoint: req.path
      });

      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
        code: 'INSUFFICIENT_PERMISSIONS'
      });
    }

    console.log('✅ Role check passed');

    // Additional permission checks
    if (options.requireActive && req.user.status !== 'active') {
      console.log('❌ User not active');
      return res.status(403).json({
        success: false,
        message: 'Account suspended',
        code: 'ACCOUNT_SUSPENDED'
      });
    }

    if (options.requireVerified && !req.user.email_verified) {
      console.log('❌ Email not verified');
      return res.status(403).json({
        success: false,
        message: 'Email verification required',
        code: 'EMAIL_NOT_VERIFIED'
      });
    }

    console.log('✅ RequireRole middleware passed - proceeding to next');
    next();
  };
};

// Session management
const validateSession = async (userId, sessionId, req) => {
  // Implement session validation logic
  // Check if session exists, not expired, IP/device matches, etc.
  return true; // Placeholder
};

const createSession = async (userId, sessionId, deviceInfo) => {
  // Implement session creation
  // Store session in Redis/database with device info, IP, etc.
};

const terminateSession = async (userId, sessionId) => {
  // Implement session termination
  // Remove from session store and blacklist associated tokens
};

const terminateAllSessions = async (userId, currentSessionId = null) => {
  // Terminate all user sessions except current one
};

// Security monitoring
const performSecurityChecks = async (user, decoded, req) => {
  // IP address change detection
  const lastKnownIp = user.last_login_ip;
  if (lastKnownIp && lastKnownIp !== req.ip) {
    await logSecurityEvent(user.id, 'IP_CHANGE', {
      oldIp: lastKnownIp,
      newIp: req.ip
    });
  }

  // Unusual activity detection
  if (decoded.iat && (Date.now() - decoded.iat * 1000) > SESSION_TIMEOUT) {
    await logSecurityEvent(user.id, 'LONG_SESSION', {
      sessionDuration: Date.now() - decoded.iat * 1000
    });
  }
};

const logSecurityEvent = async (userId, eventType, details) => {
  // Log security events for monitoring
  console.log(`Security Event [${eventType}] for user ${userId}:`, details);
  // Implement proper security logging
};

const updateLastActivity = async (userId, ip, userAgent) => {
  try {
    // Update user's last activity timestamp and IP
    await User.update(
      { 
        last_login_ip: ip,
        last_activity: new Date()
      },
      { where: { id: userId } }
    );
  } catch (error) {
    // Log error but don't fail authentication if activity update fails
    console.warn('Failed to update last activity for user', userId, error.message);
  }
};

// Rate limiting for sensitive operations
const sensitiveOperationLimiter = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  const attempts = new Map();

  return (req, res, next) => {
    const key = req.user?.id || req.ip;
    const now = Date.now();
    const userAttempts = attempts.get(key) || [];

    // Clean old attempts
    const recentAttempts = userAttempts.filter(attempt => now - attempt < windowMs);

    if (recentAttempts.length >= maxAttempts) {
      return res.status(429).json({
        success: false,
        message: 'Too many attempts. Please try again later.',
        code: 'RATE_LIMITED'
      });
    }

    recentAttempts.push(now);
    attempts.set(key, recentAttempts);
    next();
  };
};

// Device fingerprinting middleware
const deviceFingerprint = (req, res, next) => {
  const userAgent = req.get('User-Agent') || '';
  const acceptLanguage = req.get('Accept-Language') || '';
  const acceptEncoding = req.get('Accept-Encoding') || '';
  
  req.deviceFingerprint = crypto
    .createHash('sha256')
    .update(`${userAgent}${acceptLanguage}${acceptEncoding}${req.ip}`)
    .digest('hex');
    
  next();
};

module.exports = {
  authenticateToken,
  generateTokenPair,
  refreshTokenValidation,
  requireRole,
  validateSession,
  createSession,
  terminateSession,
  terminateAllSessions,
  sensitiveOperationLimiter,
  deviceFingerprint,
  logSecurityEvent,
  updateLastActivity
};