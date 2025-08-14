const CORS_CONFIG = {
  // Get origins from environment variables
  getAllowedOrigins: () => {
    const frontendUrls = process.env.FRONTEND_URLS || process.env.FRONTEND_URL || 'http://localhost:8080';
    const origins = frontendUrls.split(',').map(url => url.trim());
    
    // Add default development origins if in development
    if (process.env.NODE_ENV === 'development') {
      const devOrigins = [
        'http://localhost:3000',
        'http://localhost:3001', 
        'http://localhost:5173', // Vite default port
        'http://localhost:5174', // Vite alternate port
        'http://localhost:8080',
        'http://localhost:8081'
      ];
      return [...new Set([...origins, ...devOrigins])];
    }
    
    return origins;
  },
  
  // CORS options
  options: {
    credentials: process.env.CORS_CREDENTIALS === 'true',
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'X-Request-ID'
    ]
  }
};

// Get allowed origins based on environment
const getAllowedOrigins = () => {
  return CORS_CONFIG.getAllowedOrigins();
};

module.exports = {
  CORS_CONFIG,
  getAllowedOrigins
};