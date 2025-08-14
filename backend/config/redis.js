const redis = require('redis');

const REDIS_CONFIG = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
  db: process.env.REDIS_DB || 0,
  
  // Connection options
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
  
  // Session configuration
  session: {
    prefix: 'sess:',
    ttl: 24 * 60 * 60, // 24 hours
  },
  
  // Cache configuration
  cache: {
    prefix: 'cache:',
    defaultTTL: 60 * 60, // 1 hour
  },
  
  // Rate limiting
  rateLimit: {
    prefix: 'rl:',
    windowMs: 15 * 60 * 1000, // 15 minutes
  }
};

// Create Redis client
const createRedisClient = () => {
  const client = redis.createClient({
    host: REDIS_CONFIG.host,
    port: REDIS_CONFIG.port,
    password: REDIS_CONFIG.password,
    db: REDIS_CONFIG.db,
    retryDelayOnFailover: REDIS_CONFIG.retryDelayOnFailover,
    maxRetriesPerRequest: REDIS_CONFIG.maxRetriesPerRequest,
    lazyConnect: REDIS_CONFIG.lazyConnect
  });

  client.on('error', (err) => {
    console.error('Redis Client Error:', err);
  });

  client.on('connect', () => {
    console.log('Connected to Redis');
  });

  return client;
};

module.exports = {
  REDIS_CONFIG,
  createRedisClient
};