// File: src/services/postService.js
// Generated: 2025-10-08 13:38:14 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_502dr7gc7b97


const Post = require('../models/Post');


const logger = require('../utils/logger');

/**
 * Generate unique slug from title
 * @param {string} title - Post title
 * @returns {Promise<string>} - Unique slug
 */
exports.generateSlug = async (title) => {
  try {
    // Convert title to slug format
    let slug = title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-'); // Replace multiple hyphens with single hyphen

    // Check if slug exists
    const existingPost = await Post.findOne({ slug, deletedAt: null });

    if (!existingPost) {
      return slug;
    }

    // If slug exists, append number
    let counter = 1;
    let uniqueSlug = `${slug}-${counter}`;

    while (await Post.findOne({ slug: uniqueSlug, deletedAt: null })) {
      counter++;
      uniqueSlug = `${slug}-${counter}`;
    }

    return uniqueSlug;
  } catch (error) {
    logger.error('Failed to generate slug', { title, error: error.message });
    throw error;
  }
};

/**
 * Build pagination metadata
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} total - Total items
 * @returns {Object} - Pagination metadata
 */
exports.buildPaginationMeta = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return {
    currentPage: page,
    totalPages,
    totalItems: total,
    itemsPerPage: limit,
    hasNextPage,
    hasPrevPage,
    nextPage: hasNextPage ? page + 1 : null,
    prevPage: hasPrevPage ? page - 1 : null
  };
};

/**
 * Get paginated posts with filtering
 * @param {Object} options - Query options
 * @param {number} options.page - Page number
 * @param {number} options.limit - Items per page
 * @param {string} options.status - Filter by status
 * @param {string} options.author - Filter by author ID
 * @param {string} options.search - Search in title and content
 * @param {string} options.sortBy - Sort field
 * @param {string} options.sortOrder - Sort order (asc/desc)
 * @returns {Promise<Object>} - Paginated results with metadata
 */
exports.getPaginatedPosts = async (options) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      author,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = options;

    // Build filter query
    const filter = { deletedAt: null };

    if (status) {
      filter.status = status;
    }

    if (author) {
      filter.author = author;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate skip value
    const skip = (page - 1) * limit;

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query
    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('author', 'name email')
        .lean(),
      Post.countDocuments(filter)
    ]);

    // Build pagination metadata
    const pagination = this.buildPaginationMeta(page, limit, total);

    logger.info('Fetched paginated posts', {
      page,
      limit,
      total,
      filters: { status, author, search }
    });

    return {
      posts,
      pagination
    };
  } catch (error) {
    logger.error('Failed to fetch paginated posts', {
      options,
      error: error.message
    });
    throw error;
  }
};

/**
 * Soft delete a post
 * @param {string} postId - Post ID
 * @returns {Promise<Object>} - Deleted post
 */
exports.softDeletePost = async (postId) => {
  try {
    const post = await Post.findById(postId);

    if (!post) {
      const error = new Error('Post not found');
      error.statusCode = 404;
      throw error;
    }

    if (post.deletedAt) {
      const error = new Error('Post already deleted');
      error.statusCode = 400;
      throw error;
    }

    post.deletedAt = new Date();
    await post.save();

    logger.info('Soft deleted post', { postId });

    return post;
  } catch (error) {
    logger.error('Failed to soft delete post', {
      postId,
      error: error.message
    });
    throw error;
  }
};

/**
 * Restore a soft deleted post
 * @param {string} postId - Post ID
 * @returns {Promise<Object>} - Restored post
 */
exports.restorePost = async (postId) => {
  try {
    const post = await Post.findById(postId);

    if (!post) {
      const error = new Error('Post not found');
      error.statusCode = 404;
      throw error;
    }

    if (!post.deletedAt) {
      const error = new Error('Post is not deleted');
      error.statusCode = 400;
      throw error;
    }

    post.deletedAt = null;
    await post.save();

    logger.info('Restored post', { postId });

    return post;
  } catch (error) {
    logger.error('Failed to restore post', {
      postId,
      error: error.message
    });
    throw error;
  }
};

/**
 * Permanently delete a post
 * @param {string} postId - Post ID
 * @returns {Promise<Object>} - Deleted post
 */
exports.permanentlyDeletePost = async (postId) => {
  try {
    const post = await Post.findByIdAndDelete(postId);

    if (!post) {
      const error = new Error('Post not found');
      error.statusCode = 404;
      throw error;
    }

    logger.info('Permanently deleted post', { postId });

    return post;
  } catch (error) {
    logger.error('Failed to permanently delete post', {
      postId,
      error: error.message
    });
    throw error;
  }
};

/**
 * Get deleted posts (for admin/recovery)
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - Deleted posts
 */
exports.getDeletedPosts = async (options = {}) => {
  try {
    const { page = 1, limit = 10 } = options;
    const skip = (page - 1) * limit;

    const [posts, total] = await Promise.all([
      Post.find({ deletedAt: { $ne: null } })
        .sort({ deletedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('author', 'name email')
        .lean(),
      Post.countDocuments({ deletedAt: { $ne: null } })
    ]);

    const pagination = this.buildPaginationMeta(page, limit, total);

    logger.info('Fetched deleted posts', { page, limit, total });

    return {
      posts,
      pagination
    };
  } catch (error) {
    logger.error('Failed to fetch deleted posts', {
      options,
      error: error.message
    });
    throw error;
  }
};

/**
 * Build filter query from request parameters
 * @param {Object} params - Request query parameters
 * @returns {Object} - MongoDB filter object
 */
exports.buildFilterQuery = (params) => {
  const filter = { deletedAt: null };

  if (params.status) {
    filter.status = params.status;
  }

  if (params.author) {
    filter.author = params.author;
  }

  if (params.search) {
    filter.$or = [
      { title: { $regex: params.search, $options: 'i' } },
      { content: { $regex: params.search, $options: 'i' } }
    ];
  }

  if (params.startDate || params.endDate) {
    filter.createdAt = {};
    if (params.startDate) {
      filter.createdAt.$gte = new Date(params.startDate);
    }
    if (params.endDate) {
      filter.createdAt.$lte = new Date(params.endDate);
    }
  }

  return filter;
};

/**
 * Validate pagination parameters
 * @param {number} page - Page number
 * @param {number} limit - Items per page
 * @returns {Object} - Validated pagination parameters
 */
exports.validatePaginationParams = (page, limit) => {
  const validatedPage = Math.max(1, parseInt(page) || 1);
  const validatedLimit = Math.min(100, Math.max(1, parseInt(limit) || 10));

  return {
    page: validatedPage,
    limit: validatedLimit
  };
};

/**
 * Get post statistics
 * @param {string} authorId - Optional author ID filter
 * @returns {Promise<Object>} - Post statistics
 */
exports.getPostStats = async (authorId) => {
  try {
    const filter = { deletedAt: null };
    if (authorId) {
      filter.author = authorId;
    }

    const [total, published, draft, archived, deleted] = await Promise.all([
      Post.countDocuments(filter),
      Post.countDocuments({ ...filter, status: 'published' }),
      Post.countDocuments({ ...filter, status: 'draft' }),
      Post.countDocuments({ ...filter, status: 'archived' }),
      Post.countDocuments({ deletedAt: { $ne: null }, ...(authorId ? { author: authorId } : {}) })
    ]);

    const stats = {
      total,
      published,
      draft,
      archived,
      deleted
    };

    logger.info('Fetched post statistics', { authorId, stats });

    return stats;
  } catch (error) {
    logger.error('Failed to fetch post statistics', {
      authorId,
      error: error.message
    });
    throw error;
  }
};
