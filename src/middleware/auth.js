// File: src/middleware/auth.js
// Generated: 2025-10-08 13:37:30 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_gpwdmplry5jj


const config = require('../config/env');


const jwt = require('jsonwebtoken');


const logger = require('../utils/logger');

/**
 * Authentication middleware - verifies JWT token and attaches user to request
 * Sets both req.user (full user object) and req.userId (MongoDB ID string)
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */


const auth = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn('Authentication failed: No token provided', {
        ip: req.ip,
        path: req.path
      });

      return res.status(401).json({
        success: false,
        error: 'Authentication required. Please provide a valid token.'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const decoded = jwt.verify(token, config.jwt.accessSecret);

    // Attach user information to request
    req.userId = decoded.userId || decoded.id; // Support both formats
    req.user = {
      _id: decoded.userId || decoded.id,
      email: decoded.email,
      role: decoded.role
    };

    logger.debug('User authenticated successfully', {
      userId: req.userId,
      path: req.path
    });

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      logger.warn('Authentication failed: Invalid token', {
        error: error.message,
        ip: req.ip,
        path: req.path
      });

      return res.status(401).json({
        success: false,
        error: 'Invalid token. Please login again.'
      });
    }

    if (error.name === 'TokenExpiredError') {
      logger.warn('Authentication failed: Token expired', {
        expiredAt: error.expiredAt,
        ip: req.ip,
        path: req.path
      });

      return res.status(401).json({
        success: false,
        error: 'Token expired. Please login again.'
      });
    }

    logger.error('Authentication error', {
      error: error.message,
      stack: error.stack,
      ip: req.ip,
      path: req.path
    });

    return res.status(500).json({
      success: false,
      error: 'Authentication failed. Please try again.'
    });
  }
};

/**
 * Optional authentication middleware - attaches user if token is valid, but doesn't fail if missing
 * Useful for routes that work differently for authenticated vs non-authenticated users
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */


const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided - continue without authentication
      return next();
    }

    const token = authHeader.substring(7);

    // Verify token
    const decoded = jwt.verify(token, config.jwt.accessSecret);

    // Attach user information to request
    req.userId = decoded.userId || decoded.id;
    req.user = {
      _id: decoded.userId || decoded.id,
      email: decoded.email,
      role: decoded.role
    };

    logger.debug('Optional auth: User authenticated', {
      userId: req.userId,
      path: req.path
    });

    next();
  } catch (error) {
    // Token invalid or expired - continue without authentication
    logger.debug('Optional auth: Invalid or expired token, continuing without auth', {
      error: error.message,
      path: req.path
    });

    next();
  }
};

/**
 * Role-based authorization middleware factory
 * Creates middleware that checks if authenticated user has required role
 *
 * @param {...string} allowedRoles - Roles that are allowed to access the route
 * @returns {Function} Express middleware function
 */


const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user || !req.userId) {
        logger.warn('Authorization failed: User not authenticated', {
          path: req.path,
          ip: req.ip
        });

        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      if (!allowedRoles.includes(req.user.role)) {
        logger.warn('Authorization failed: Insufficient permissions', {
          userId: req.userId,
          userRole: req.user.role,
          requiredRoles: allowedRoles,
          path: req.path
        });

        return res.status(403).json({
          success: false,
          error: 'You do not have permission to access this resource'
        });
      }

      logger.debug('User authorized successfully', {
        userId: req.userId,
        role: req.user.role,
        path: req.path
      });

      next();
    } catch (error) {
      logger.error('Authorization error', {
        error: error.message,
        stack: error.stack,
        userId: req.userId,
        path: req.path
      });

      return res.status(500).json({
        success: false,
        error: 'Authorization failed. Please try again.'
      });
    }
  };
};

module.exports = {
  auth,
  optionalAuth,
  authorize,
  authenticate: auth // Alias for compatibility
};
