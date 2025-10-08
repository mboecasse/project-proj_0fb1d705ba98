// File: src/routes/healthRoutes.js
// Generated: 2025-10-08 13:37:25 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_thodh3hrrjwy


const express = require('express');


const logger = require('../utils/logger');


const mongoose = require('mongoose');


const router = express.Router();

/**
 * GET /health
 * Health check endpoint - returns API status and database connection state
 */
router.get('/', async (req, res) => {
  try {
    const healthCheck = {
      success: true,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      status: 'OK',
      database: {
        status: 'disconnected',
        message: 'Database connection not available'
      }
    };

    // Check database connection state
    if (mongoose.connection.readyState === 1) {
      healthCheck.database.status = 'connected';
      healthCheck.database.message = 'Database connection is healthy';

      // Perform a simple database operation to verify connectivity
      await mongoose.connection.db.admin().ping();

      logger.info('Health check successful', {
        database: 'connected',
        uptime: healthCheck.uptime
      });
    } else if (mongoose.connection.readyState === 2) {
      healthCheck.database.status = 'connecting';
      healthCheck.database.message = 'Database is connecting';
      healthCheck.status = 'DEGRADED';

      logger.warn('Health check - database connecting', {
        readyState: mongoose.connection.readyState
      });
    } else if (mongoose.connection.readyState === 3) {
      healthCheck.database.status = 'disconnecting';
      healthCheck.database.message = 'Database is disconnecting';
      healthCheck.status = 'DEGRADED';

      logger.warn('Health check - database disconnecting', {
        readyState: mongoose.connection.readyState
      });
    } else {
      healthCheck.database.status = 'disconnected';
      healthCheck.database.message = 'Database is not connected';
      healthCheck.status = 'DEGRADED';

      logger.warn('Health check - database disconnected', {
        readyState: mongoose.connection.readyState
      });
    }

    const statusCode = healthCheck.status === 'OK' ? 200 : 503;
    res.status(statusCode).json(healthCheck);

  } catch (error) {
    logger.error('Health check failed', {
      error: error.message,
      stack: error.stack
    });

    res.status(503).json({
      success: false,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      status: 'ERROR',
      error: 'Health check failed',
      database: {
        status: 'error',
        message: 'Unable to verify database connection'
      }
    });
  }
});

module.exports = router;
