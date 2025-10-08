// File: src/routes/index.js
// Generated: 2025-10-08 13:37:06 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_lla44mn96vli


const express = require('express');


const logger = require('../utils/logger');


const postRoutes = require('./postRoutes');


const router = express.Router();

/**
 * Import all route modules
 */

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  logger.info('Health check endpoint accessed');
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * Mount route modules
 */
router.use('/posts', postRoutes);

/**
 * Root endpoint
 */
router.get('/', (req, res) => {
  logger.info('Root API endpoint accessed');
  res.json({
    success: true,
    message: 'Welcome to the Blog API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      posts: '/api/posts'
    }
  });
});

/**
 * 404 handler for undefined routes
 */
router.use('*', (req, res) => {
  logger.warn('Route not found', { path: req.originalUrl, method: req.method });
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

module.exports = router;
