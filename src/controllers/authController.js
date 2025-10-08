// File: src/controllers/authController.js
// Generated: 2025-10-08 13:37:48 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_06rvxqykr6e7


const bcrypt = require('bcryptjs');


const config = require('../config/env');


const jwt = require('jsonwebtoken');


const logger = require('../utils/logger');

const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Register a new user
 * @route POST /api/auth/register
 */
exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user object (in-memory for now - no database model yet)
    const user = {
      id: Date.now().toString(),
      email,
      name,
      password: hashedPassword,
      createdAt: new Date()
    };

    // Generate JWT tokens
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessExpiry }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiry }
    );

    logger.info('User registered successfully', { userId: user.id, email });

    res.status(201).json(
      successResponse(
        {
          user: {
            id: user.id,
            email: user.email,
            name: user.name
          },
          accessToken,
          refreshToken
        },
        'User registered successfully'
      )
    );
  } catch (error) {
    logger.error('Registration failed', { error: error.message, email: req.body.email });
    next(error);
  }
};

/**
 * Login user
 * @route POST /api/auth/login
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Mock user lookup (replace with actual database query when User model exists)
    // For now, simulate user not found
    const user = null;

    if (!user) {
      logger.warn('Login attempt with invalid credentials', { email });
      return res.status(401).json(
        errorResponse('Invalid email or password')
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      logger.warn('Login attempt with incorrect password', { email });
      return res.status(401).json(
        errorResponse('Invalid email or password')
      );
    }

    // Generate JWT tokens
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessExpiry }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      config.jwt.refreshSecret,
      { expiresIn: config.jwt.refreshExpiry }
    );

    logger.info('User logged in successfully', { userId: user.id, email });

    res.json(
      successResponse(
        {
          user: {
            id: user.id,
            email: user.email,
            name: user.name
          },
          accessToken,
          refreshToken
        },
        'Login successful'
      )
    );
  } catch (error) {
    logger.error('Login failed', { error: error.message, email: req.body.email });
    next(error);
  }
};

/**
 * Refresh access token
 * @route POST /api/auth/refresh
 */
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json(
        errorResponse('Refresh token is required')
      );
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);

    // Generate new access token
    const accessToken = jwt.sign(
      { userId: decoded.userId },
      config.jwt.accessSecret,
      { expiresIn: config.jwt.accessExpiry }
    );

    logger.info('Access token refreshed', { userId: decoded.userId });

    res.json(
      successResponse(
        { accessToken },
        'Token refreshed successfully'
      )
    );
  } catch (error) {
    logger.error('Token refresh failed', { error: error.message });

    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json(
        errorResponse('Invalid or expired refresh token')
      );
    }

    next(error);
  }
};

/**
 * Get current user profile
 * @route GET /api/auth/me
 */
exports.getProfile = async (req, res, next) => {
  try {
    const userId = req.userId;

    // Mock user lookup (replace with actual database query when User model exists)
    const user = {
      id: userId,
      email: 'user@example.com',
      name: 'Test User',
      createdAt: new Date()
    };

    logger.info('User profile fetched', { userId });

    res.json(
      successResponse(
        {
          id: user.id,
          email: user.email,
          name: user.name,
          createdAt: user.createdAt
        },
        'Profile fetched successfully'
      )
    );
  } catch (error) {
    logger.error('Failed to fetch profile', { userId: req.userId, error: error.message });
    next(error);
  }
};

/**
 * Logout user
 * @route POST /api/auth/logout
 */
exports.logout = async (req, res, next) => {
  try {
    const userId = req.userId;

    // In a production app, you would:
    // 1. Invalidate refresh token in database
    // 2. Add access token to blacklist (Redis) until expiry
    // For now, just log the logout

    logger.info('User logged out', { userId });

    res.json(
      successResponse(
        null,
        'Logged out successfully'
      )
    );
  } catch (error) {
    logger.error('Logout failed', { userId: req.userId, error: error.message });
    next(error);
  }
};
