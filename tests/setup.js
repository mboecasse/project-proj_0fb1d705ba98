// File: tests/setup.js
// Generated: 2025-10-08 13:37:26 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_nvfjsntsyyxs


const mongoose = require('mongoose');

const { MongoMemoryServer } = require('mongodb-memory-server');


let mongoServer;

/**
 * Setup test database before all tests
 */
beforeAll(async () => {
  try {
    // Close any existing connections
    await mongoose.disconnect();

    // Create in-memory MongoDB instance
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // Connect to in-memory database
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('Test database connected');
  } catch (error) {
    console.error('Test database setup failed:', error);
    throw error;
  }
});

/**
 * Clear all collections after each test
 */
afterEach(async () => {
  try {
    const collections = mongoose.connection.collections;

    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }
  } catch (error) {
    console.error('Failed to clear collections:', error);
    throw error;
  }
});

/**
 * Cleanup after all tests
 */
afterAll(async () => {
  try {
    // Close mongoose connection
    await mongoose.disconnect();

    // Stop in-memory MongoDB server
    if (mongoServer) {
      await mongoServer.stop();
    }

    console.log('Test database disconnected');
  } catch (error) {
    console.error('Test database cleanup failed:', error);
    throw error;
  }
});

/**
 * Set test environment variables
 */
process.env.NODE_ENV = 'test';
process.env.PORT = '5001';
process.env.JWT_ACCESS_SECRET = 'test_jwt_access_secret_for_testing_only';
process.env.JWT_ACCESS_EXPIRY = '15m';
process.env.JWT_REFRESH_SECRET = 'test_jwt_refresh_secret_for_testing_only';
process.env.JWT_REFRESH_EXPIRY = '7d';

/**
 * Increase Jest timeout for database operations
 */
jest.setTimeout(30000);

/**
 * Suppress console output during tests (optional)
 */
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};
