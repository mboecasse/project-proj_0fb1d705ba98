// File: src/app.js
// Generated: 2025-10-08 13:38:16 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_r8eb0h852kbf


const compression = require('compression');


const cors = require('cors');


const errorHandler = require('./middleware/errorHandler');


const express = require('express');


const helmet = require('helmet');


const hpp = require('hpp');


const logger = require('./utils/logger');


const mongoSanitize = require('express-mongo-sanitize');


const morgan = require('morgan');


const rateLimiter = require('./middleware/rateLimiter');


const routes = require('./routes');


const securityMiddleware = require('./middleware/security');


const xss = require('xss-clean');

/**
 * Initialize Express application
 */


const app = express();

/**
 * Trust proxy - required for rate limiting behind reverse proxy
 */
app.set('trust proxy', 1);

/**
 * Security middleware
 */
app.use(securityMiddleware);

/**
 * Body parser middleware
 */
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Compression middleware
 */
app.use(compression());

/**
 * HTTP request logger
 */
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim())
    }
  }));
}

/**
 * Rate limiting middleware
 */
app.use('/api/', rateLimiter);

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * API routes
 */
app.use('/api', routes);

/**
 * 404 handler for undefined routes
 */
app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  logger.warn('Route not found', {
    method: req.method,
    url: req.originalUrl,
    ip: req.ip
  });
  next(error);
});

/**
 * Global error handler
 */
app.use(errorHandler);

module.exports = app;
