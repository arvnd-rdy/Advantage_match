const JWT_CONFIG = {
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-super-secret-refresh-key-change-in-production',
  
  // Token expiration times
  accessTokenExpiry: process.env.JWT_ACCESS_EXPIRY || '24h',  // Changed from 1h to 24h
  refreshTokenExpiry: process.env.JWT_REFRESH_EXPIRY || '30d',  // Changed from 7d to 30d
  emailVerificationExpiry: process.env.JWT_EMAIL_EXPIRY || '24h',
  passwordResetExpiry: process.env.JWT_PASSWORD_RESET_EXPIRY || '1h',
  
  // Token options
  issuer: process.env.JWT_ISSUER || 'consulting-platform',
  audience: process.env.JWT_AUDIENCE || 'consulting-platform-users',
  
  // Algorithm
  algorithm: 'HS256'
};

module.exports = JWT_CONFIG;