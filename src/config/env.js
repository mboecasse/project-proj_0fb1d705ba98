// File: src/config/env.js
// Generated: 2025-10-08 13:37:10 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_yfahxbaj9t9v

* Validates and exports environment variables with sensible defaults
 */


const config = {
  // Node environment
  env: process.env.NODE_ENV || 'development',

  // Server configuration
  port: parseInt(process.env.PORT, 10) || 3000,

  // MongoDB configuration
  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/blog-api',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }
  },

  // JWT configuration
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d'
  },

  // CORS configuration
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true
  },

  // Rate limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100 // limit each IP to 100 requests per windowMs
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'json'
  }
};

/**
 * Validate required environment variables
 */


const validateConfig = () => {
  const requiredEnvVars = [];

  // JWT secrets are required in production
  if (config.env === 'production') {
    if (!config.jwt.accessSecret) {
      requiredEnvVars.push('JWT_ACCESS_SECRET');
    }
    if (!config.jwt.refreshSecret) {
      requiredEnvVars.push('JWT_REFRESH_SECRET');
    }
  }

  if (requiredEnvVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${requiredEnvVars.join(', ')}\n` +
      'Please check your .env file and ensure all required variables are set.'
    );
  }

  // Validate MongoDB URI format
  if (!config.mongodb.uri.startsWith('mongodb://') && !config.mongodb.uri.startsWith('mongodb+srv://')) {
    throw new Error('Invalid MONGODB_URI format. Must start with mongodb:// or mongodb+srv://');
  }

  // Validate port number
  if (isNaN(config.port) || config.port < 1 || config.port > 65535) {
    throw new Error('Invalid PORT number. Must be between 1 and 65535');
  }

  return true;
};

// Validate configuration on load
try {
  validateConfig();
} catch (error) {
  console.error('Configuration validation failed:', error.message);
  process.exit(1);
}

module.exports = config;
