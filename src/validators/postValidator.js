// File: src/validators/postValidator.js
// Generated: 2025-10-08 13:37:16 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_jmnqwh2sa0kc


const { body, param, query } = require('express-validator');

/**
 * Validation rules for creating a post
 */


const createPostValidation = [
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
    .withMessage('Content must be at least 10 characters long'),

  body('author')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Author name must be between 2 and 100 characters'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),

  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters'),

  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean value')
];

/**
 * Validation rules for updating a post
 */


const updatePostValidation = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('Post ID is required')
    .isMongoId()
    .withMessage('Invalid post ID format'),

  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body('content')
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage('Content must be at least 10 characters long'),

  body('author')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Author name must be between 2 and 100 characters'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),

  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Each tag must be between 1 and 50 characters'),

  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean value')
];

/**
 * Validation rules for getting a post by ID
 */


const getPostByIdValidation = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('Post ID is required')
    .isMongoId()
    .withMessage('Invalid post ID format')
];

/**
 * Validation rules for deleting a post
 */


const deletePostValidation = [
  param('id')
    .trim()
    .notEmpty()
    .withMessage('Post ID is required')
    .isMongoId()
    .withMessage('Invalid post ID format')
];

/**
 * Validation rules for query parameters (filtering, searching)
 */


const queryPostsValidation = [
  query('search')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search term must be between 1 and 100 characters'),

  query('author')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Author filter must be between 1 and 100 characters'),

  query('tags')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Tags filter must be between 1 and 100 characters'),

  query('published')
    .optional()
    .isBoolean()
    .withMessage('Published filter must be a boolean value'),

  query('sortBy')
    .optional()
    .trim()
    .isIn(['createdAt', 'updatedAt', 'title', 'author'])
    .withMessage('Invalid sort field. Allowed: createdAt, updatedAt, title, author'),

  query('sortOrder')
    .optional()
    .trim()
    .isIn(['asc', 'desc', '1', '-1'])
    .withMessage('Invalid sort order. Allowed: asc, desc, 1, -1')
];

/**
 * Validation rules for pagination parameters
 */


const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),

  query('skip')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Skip must be a non-negative integer')
    .toInt()
];

/**
 * Combined validation for listing posts with query and pagination
 */


const listPostsValidation = [
  ...queryPostsValidation,
  ...paginationValidation
];

module.exports = {
  createPostValidation,
  updatePostValidation,
  getPostByIdValidation,
  deletePostValidation,
  queryPostsValidation,
  paginationValidation,
  listPostsValidation
};
