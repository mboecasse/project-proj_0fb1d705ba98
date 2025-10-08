// File: src/middleware/rateLimiter.js
// Generated: 2025-10-08 13:37:29 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_ij0w53tmpy7p


const config = require('../config/env');


const rateLimit = require('express-rate-limit');

/**
 * General API rate limiter
 * Applies to all routes unless overridden
 */


const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs || 15 * 60 * 1000, // 15 minutes default
  max: config.rateLimit.maxRequests || 100, // 100 requests per window default
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later'
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Too many requests from this IP, please try again later'
    });
  }
});

/**
 * Strict rate limiter for authentication routes
 * More restrictive to prevent brute force attacks
 */


const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  skipSuccessfulRequests: false,
  message: {
    success: false,
    error: 'Too many authentication attempts, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Too many authentication attempts, please try again after 15 minutes'
    });
  }
});

/**
 * Rate limiter for password reset requests
 * Very strict to prevent abuse
 */


const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 requests per hour
  skipSuccessfulRequests: false,
  message: {
    success: false,
    error: 'Too many password reset attempts, please try again after 1 hour'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Too many password reset attempts, please try again after 1 hour'
    });
  }
});

/**
 * Rate limiter for creating resources
 * Moderate restriction to prevent spam
 */


const createLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // 10 requests per minute
  skipSuccessfulRequests: false,
  message: {
    success: false,
    error: 'Too many create requests, please slow down'
  },
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Too many create requests, please slow down'
    });
  }
});

/**
 * Custom rate limiter factory
 * Creates a rate limiter with custom options
 *
 * @param {Object} options - Rate limiter options
 * @param {number} options.windowMs - Time window in milliseconds
 * @param {number} options.max - Maximum number of requests per window
 * @param {string} options.message - Error message to return
 * @returns {Function} Express middleware function
 */


const createRateLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000,
    max = 100,
    message = 'Too many requests, please try again later'
  } = options;

  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      error: message
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        error: message
      });
    }
  });
};

module.exports = {
  apiLimiter,
  authLimiter,
  passwordResetLimiter,
  createLimiter,
  createRateLimiter
};
