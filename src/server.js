// File: src/server.js
// Generated: 2025-10-08 13:38:32 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_vz2lyvh48wxn


const app = require('./app');


const config = require('./config/env');


const logger = require('./utils/logger');


const mongoose = require('./config/database');


let server;

/**
 * Start the HTTP server
 */


const startServer = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(config.mongodb.uri, config.mongodb.options);
    logger.info('MongoDB connected successfully', {
      host: mongoose.connection.host,
      name: mongoose.connection.name
    });

    // Start HTTP server
    server = app.listen(config.port, () => {
      logger.info(`Server running in ${config.nodeEnv} mode on port ${config.port}`, {
        port: config.port,
        env: config.nodeEnv,
        pid: process.pid
      });
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err) => {
      logger.error('Unhandled Promise Rejection', {
        error: err.message,
        stack: err.stack
      });
      gracefulShutdown('unhandledRejection');
    });

    // Handle uncaught exceptions
    process.on('uncaughtException', (err) => {
      logger.error('Uncaught Exception', {
        error: err.message,
        stack: err.stack
      });
      gracefulShutdown('uncaughtException');
    });

    // Handle SIGTERM signal
    process.on('SIGTERM', () => {
      logger.info('SIGTERM signal received');
      gracefulShutdown('SIGTERM');
    });

    // Handle SIGINT signal (Ctrl+C)
    process.on('SIGINT', () => {
      logger.info('SIGINT signal received');
      gracefulShutdown('SIGINT');
    });

  } catch (error) {
    logger.error('Failed to start server', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
};

/**
 * Graceful shutdown handler
 * @param {string} signal - The signal that triggered shutdown
 */


const gracefulShutdown = async (signal) => {
  logger.info(`Graceful shutdown initiated by ${signal}`);

  // Stop accepting new connections
  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');

      try {
        // Close database connection
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');

        logger.info('Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('Error during graceful shutdown', {
          error: error.message,
          stack: error.stack
        });
        process.exit(1);
      }
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  } else {
    process.exit(0);
  }
};

// Start the server
startServer();

module.exports = { server, gracefulShutdown };
