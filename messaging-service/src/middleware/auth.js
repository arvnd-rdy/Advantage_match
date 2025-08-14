const jwt = require('jsonwebtoken');

const authenticateToken = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required',
      });
    }

    // Verify token using the same secret as main backend
    let decoded;
    try {
      const secret = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';
      decoded = jwt.verify(token, secret);
    } catch (jwtError) {
      if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid token',
        });
      }
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired',
        });
      }
      throw jwtError;
    }

    // Add user info to request object (same format as main backend)
    req.userId = decoded.userId;
    req.user = decoded;
    req.userRole = decoded.role;

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Authentication failed',
      error: error.message,
    });
  }
};

// Middleware to check if user has specific role
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.userRole) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const roleArray = Array.isArray(roles) ? roles : [roles];

    if (!roleArray.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions',
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  requireRole,
};
