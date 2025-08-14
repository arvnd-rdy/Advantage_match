const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Import database and models
const db = require('./models');

// Import middleware
const { globalErrorHandler } = require('./middleware/errorHandler');
const { handleUploadErrors, cleanupOnError } = require('./middleware/fileUpload');

// Import configurations
const { getAllowedOrigins } = require('./config/cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust proxy for accurate IP addresses
app.set('trust proxy', 1);

// Request ID middleware for tracking
app.use((req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
});

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:", "http:", "blob:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // requests per window
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
    retryAfter: 900 // 15 minutes in seconds
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting to API routes only
app.use('/api/', limiter);

// Compression for better performance
app.use(compression());

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = getAllowedOrigins();
    
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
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
};

app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ 
  extended: true, 
  limit: '10mb' 
}));

// File cleanup middleware
app.use(cleanupOnError);

// Static file serving with security headers and CORS
app.use('/uploads', (req, res, next) => {
  // Set CORS headers for uploaded files
  const allowedOrigins = getAllowedOrigins();
  const origin = req.headers.origin;
  
  if (!origin || allowedOrigins.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000'); // 1 year cache
  
  // Add Cross-Origin Resource Policy headers to fix ERR_BLOCKED_BY_RESPONSE.NotSameOrigin
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'unsafe-none');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  next();
}, express.static(path.join(__dirname, 'uploads')));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.url} - ${res.statusCode} - ${duration}ms - ${req.ip} - ${req.id}`);
  });
  
  next();
});

// Health check endpoints
app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0'
  });
});

app.get('/health/detailed', async (req, res) => {
  try {
    // Test database connection
    await db.sequelize.authenticate();
    
    const [results] = await db.sequelize.query(
      'SELECT GETDATE() as currentTime, @@VERSION as version'
    );
    
    res.json({
      success: true,
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        status: 'connected',
        currentTime: results[0].currentTime
      },
      memory: process.memoryUsage(),
      nodeVersion: process.version
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// API Routes
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const onboardingRoutes = require('./routes/onboardingRoutes');
const organizationProfileRoutes = require('./routes/organizationProfileRoutes');
const consultantProfileRoutes = require('./routes/consultantProfileRoutes');
const consultingRequestRoutes = require('./routes/consultingRequestRoutes');
const portfolioRoutes = require('./routes/portfolioRoutes');
const consultantAvailabilityRoutes = require('./routes/consultantAvailabilityRoutes');
const userSubscriptionRoutes = require('./routes/userSubscriptionRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const organizationConsultantRoutes = require('./routes/organizationConsultantRoutes');
const connectionRequestRoutes = require('./routes/connectionRequestRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const favoriteRoutes = require('./routes/favoriteRoutes');
const messagingRoutes = require('./routes/messagingRoutes');

// Mount API routes
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/onboarding', onboardingRoutes);
app.use('/api/organization-profiles', organizationProfileRoutes);
app.use('/api/consultant-profiles', consultantProfileRoutes);
app.use('/api/consulting-requests', consultingRequestRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/consultant-availability', consultantAvailabilityRoutes);
app.use('/api/subscriptions', userSubscriptionRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/organization-consultants', organizationConsultantRoutes);
app.use('/api/connection-requests', connectionRequestRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/messaging', messagingRoutes);

// Basic API info endpoint
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'Consulting Platform API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      onboarding: '/api/onboarding',
      consultantProfiles: '/api/consultant-profiles',
      organizationProfiles: '/api/organization-profiles',
      consultingRequests: '/api/consulting-requests',
      portfolio: '/api/portfolio',
      uploads: '/api/uploads'
    }
  });
});

// 404 handler for unknown routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
    requestId: req.id
  });
});

// File upload error handling
app.use(handleUploadErrors);

// Global error handling middleware (must be last)
app.use(globalErrorHandler);

// Database initialization and sync
const initializeDatabase = async () => {
  try {
    console.log('🔄 Initializing database connection...');
    
    // Test connection
    await db.sequelize.authenticate();
    console.log('✅ Database connection established successfully');
    
    // Skip sync since tables are already created manually
    console.log('✅ Database tables already exist, skipping sync');
    
    // Just verify the connection works with a simple query
    await db.sequelize.query('SELECT 1 as test');
    console.log('✅ Database connection verified successfully');
    
    return true;
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    return false;
  }
};

// Graceful shutdown handling
const gracefulShutdown = (signal) => {
  return (err) => {
    console.log(`\n🔄 Received ${signal}. Starting graceful shutdown...`);
    
    if (err) {
      console.error('❌ Error during shutdown:', err);
    }
    
    // Close database connections
    db.sequelize.close()
      .then(() => {
        console.log('✅ Database connections closed');
        process.exit(err ? 1 : 0);
      })
      .catch((error) => {
        console.error('❌ Error closing database connections:', error);
        process.exit(1);
      });
  };
};

// Register shutdown handlers
process.on('SIGTERM', gracefulShutdown('SIGTERM'));
process.on('SIGINT', gracefulShutdown('SIGINT'));
process.on('uncaughtException', gracefulShutdown('uncaughtException'));
process.on('unhandledRejection', gracefulShutdown('unhandledRejection'));

// Start server
const startServer = async () => {
  try {
    // Initialize database first
    const dbInitialized = await initializeDatabase();
    
    if (!dbInitialized && process.env.NODE_ENV === 'production') {
      console.error('❌ Cannot start server without database connection in production');
      process.exit(1);
    }
    
    // Start HTTP server
    const server = app.listen(PORT, () => {
      console.log('\n🚀 =================================');
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
      console.log('🚀 =================================\n');
    });

    // Handle server errors
    server.on('error', (error) => {
      console.error('❌ Server error:', error);
      process.exit(1);
    });

    return server;
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Export for testing
module.exports = app;

// Start server if not in test environment
if (require.main === module) {
  startServer();
}