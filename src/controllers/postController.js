// File: src/controllers/postController.js
// Generated: 2025-10-08 13:38:15 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_zi2thxeykgin


const Post = require('../models/Post');


const logger = require('../utils/logger');

const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Get all posts with pagination and filtering
 * @route GET /api/posts
 * @query {number} page - Page number (default: 1)
 * @query {number} limit - Items per page (default: 10)
 * @query {string} status - Filter by status (draft/published)
 * @query {string} author - Filter by author ID
 * @query {string} search - Search in title and content
 */
exports.getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter = { deletedAt: null };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.author) {
      filter.author = req.query.author;
    }

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { content: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    // Execute query with pagination
    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limit);

    logger.info('Fetched posts', {
      page,
      limit,
      total,
      filters: req.query
    });

    res.json(successResponse({
      posts,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    }, 'Posts retrieved successfully'));
  } catch (error) {
    logger.error('Failed to fetch posts', {
      error: error.message,
      query: req.query
    });
    next(error);
  }
};

/**
 * Get post by ID
 * @route GET /api/posts/:id
 * @param {string} id - Post ID
 */
exports.getPostById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findOne({
      _id: id,
      deletedAt: null
    }).populate('author', 'name email');

    if (!post) {
      logger.warn('Post not found', { postId: id });
      return res.status(404).json(errorResponse('Post not found'));
    }

    logger.info('Fetched post by ID', { postId: id });

    res.json(successResponse(post, 'Post retrieved successfully'));
  } catch (error) {
    logger.error('Failed to fetch post', {
      postId: req.params.id,
      error: error.message
    });
    next(error);
  }
};

/**
 * Create new post
 * @route POST /api/posts
 * @body {string} title - Post title
 * @body {string} content - Post content
 * @body {string} author - Author ID
 * @body {string} status - Post status (draft/published)
 */
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, author, status } = req.body;

    // Generate slug from title
    const slug = title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();

    // Check if slug already exists
    const existingPost = await Post.findOne({ slug, deletedAt: null });
    if (existingPost) {
      logger.warn('Post with slug already exists', { slug });
      return res.status(400).json(errorResponse('A post with this title already exists'));
    }

    // Create post
    const post = await Post.create({
      title,
      content,
      author,
      slug,
      status: status || 'draft',
      version: 1
    });

    await post.populate('author', 'name email');

    logger.info('Created new post', {
      postId: post._id,
      title: post.title,
      author: post.author._id
    });

    res.status(201).json(successResponse(post, 'Post created successfully'));
  } catch (error) {
    logger.error('Failed to create post', {
      error: error.message,
      body: req.body
    });
    next(error);
  }
};

/**
 * Update post with version check
 * @route PUT /api/posts/:id
 * @param {string} id - Post ID
 * @body {string} title - Post title
 * @body {string} content - Post content
 * @body {string} status - Post status
 * @body {number} version - Current version for optimistic locking
 */
exports.updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, status, version } = req.body;

    // Find post and check version
    const post = await Post.findOne({ _id: id, deletedAt: null });

    if (!post) {
      logger.warn('Post not found for update', { postId: id });
      return res.status(404).json(errorResponse('Post not found'));
    }

    // Version check for optimistic locking
    if (version !== undefined && post.version !== version) {
      logger.warn('Version conflict detected', {
        postId: id,
        expectedVersion: version,
        currentVersion: post.version
      });
      return res.status(409).json(errorResponse('Post has been modified by another user. Please refresh and try again.'));
    }

    // Update fields
    if (title) {
      post.title = title;
      // Regenerate slug if title changed
      post.slug = title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
    }

    if (content) {
      post.content = content;
    }

    if (status) {
      post.status = status;
    }

    // Increment version
    post.version += 1;

    await post.save();
    await post.populate('author', 'name email');

    logger.info('Updated post', {
      postId: id,
      newVersion: post.version
    });

    res.json(successResponse(post, 'Post updated successfully'));
  } catch (error) {
    logger.error('Failed to update post', {
      postId: req.params.id,
      error: error.message
    });
    next(error);
  }
};

/**
 * Delete post (soft delete)
 * @route DELETE /api/posts/:id
 * @param {string} id - Post ID
 */
exports.deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findOne({ _id: id, deletedAt: null });

    if (!post) {
      logger.warn('Post not found for deletion', { postId: id });
      return res.status(404).json(errorResponse('Post not found'));
    }

    // Soft delete by setting deletedAt timestamp
    post.deletedAt = new Date();
    await post.save();

    logger.info('Soft deleted post', {
      postId: id,
      deletedAt: post.deletedAt
    });

    res.json(successResponse(null, 'Post deleted successfully'));
  } catch (error) {
    logger.error('Failed to delete post', {
      postId: req.params.id,
      error: error.message
    });
    next(error);
  }
};
