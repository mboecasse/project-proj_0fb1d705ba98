// File: src/routes/postRoutes.js
// Generated: 2025-10-08 13:37:42 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_stey9ejv77qc


const express = require('express');


const logger = require('../utils/logger');

const { auth } = require('../middleware/auth');

const { body } = require('express-validator');

const { validate } = require('../middleware/validator');


const router = express.Router();

// Import controller methods (to be implemented)

const {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
} = require('../controllers/postController');

// Validation middleware

// Validation rules for post creation/update


const postValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required')
    .isLength({ min: 10 })
    .withMessage('Content must be at least 10 characters'),
  body('author')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Author name must be between 2 and 100 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean value')
];

/**
 * GET /api/posts
 * Fetch all posts
 */
router.get('/', async (req, res, next) => {
  try {
    await getAllPosts(req, res, next);
  } catch (error) {
    logger.error('Error in GET /api/posts', { error: error.message });
    next(error);
  }
});

/**
 * GET /api/posts/:id
 * Fetch post by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    await getPostById(req, res, next);
  } catch (error) {
    logger.error('Error in GET /api/posts/:id', { postId: req.params.id, error: error.message });
    next(error);
  }
});

/**
 * POST /api/posts
 * Create new post (requires authentication)
 */
router.post('/', auth, postValidation, validate, async (req, res, next) => {
  try {
    await createPost(req, res, next);
  } catch (error) {
    logger.error('Error in POST /api/posts', { userId: req.userId, error: error.message });
    next(error);
  }
});

/**
 * PUT /api/posts/:id
 * Update post (requires authentication)
 */
router.put('/:id', auth, postValidation, validate, async (req, res, next) => {
  try {
    await updatePost(req, res, next);
  } catch (error) {
    logger.error('Error in PUT /api/posts/:id', { postId: req.params.id, userId: req.userId, error: error.message });
    next(error);
  }
});

/**
 * DELETE /api/posts/:id
 * Delete post (requires authentication)
 */
router.delete('/:id', auth, async (req, res, next) => {
  try {
    await deletePost(req, res, next);
  } catch (error) {
    logger.error('Error in DELETE /api/posts/:id', { postId: req.params.id, userId: req.userId, error: error.message });
    next(error);
  }
});

module.exports = router;
