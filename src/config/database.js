// File: src/config/database.js
// Generated: 2025-10-08 13:37:11 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_v3w4c7jff1z5


const logger = require('../utils/logger');


const mongoose = require('mongoose');

/**
 * MongoDB connection configuration
 */


const options = {
  maxPoolSize: 10,
  minPoolSize: 2,
  socketTimeoutMS: 45000,
  serverSelectionTimeoutMS: 5000,
  family: 4
};

/**
 * Connect to MongoDB with retry logic
 * @param {number} retries - Number of retry attempts
 * @param {number} delay - Delay between retries in ms
 */


const connectDB = async (retries = 5, delay = 5000) => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/blog';

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(uri, options);

      logger.info('MongoDB connected successfully', {
        host: mongoose.connection.host,
        database: mongoose.connection.name,
        attempt
      });

      // Connection event handlers
      mongoose.connection.on('error', (error) => {
        logger.error('MongoDB connection error', { error: error.message });
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
      });

      return mongoose.connection;
    } catch (error) {
      logger.error('MongoDB connection failed', {
        attempt,
        retries,
        error: error.message,
        uri: uri.replace(/\/\/.*:.*@/, '//***:***@') // Hide credentials in logs
      });

      if (attempt === retries) {
        logger.error('Max connection retries reached. Exiting...', {
          totalAttempts: retries
        });
        process.exit(1);
      }

      logger.info(`Retrying connection in ${delay / 1000} seconds...`, {
        nextAttempt: attempt + 1
      });

      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

/**
 * Graceful shutdown handler
 */


const closeDB = async () => {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB connection closed gracefully');
  } catch (error) {
    logger.error('Error closing MongoDB connection', { error: error.message });
    throw error;
  }
};

// Handle process termination
process.on('SIGINT', async () => {
  await closeDB();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeDB();
  process.exit(0);
});

module.exports = { connectDB, closeDB, mongoose };
