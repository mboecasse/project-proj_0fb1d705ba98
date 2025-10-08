// File: src/routes/authRoutes.js
// Generated: 2025-10-08 13:37:05 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_504snh85q8mn


const express = require('express');


const logger = require('../utils/logger');

const { register, login } = require('../controllers/authController');

const { registerValidation, loginValidation } = require('../validators/authValidator');

const { validate } = require('../middleware/validator');


const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new user
 */
router.post('/register', registerValidation, validate, async (req, res, next) => {
  try {
    await register(req, res, next);
  } catch (error) {
    logger.error('Error in POST /api/auth/register', { error: error.message });
    next(error);
  }
});

/**
 * POST /api/auth/login
 * Login user
 */
router.post('/login', loginValidation, validate, async (req, res, next) => {
  try {
    await login(req, res, next);
  } catch (error) {
    logger.error('Error in POST /api/auth/login', { error: error.message });
    next(error);
  }
});

module.exports = router;
