// File: src/utils/apiResponse.js
// Generated: 2025-10-08 13:37:25 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_yrtzu5eb4dnd

* @param {Object} res - Express response object
 * @param {*} data - Response data
 * @param {String} message - Success message
 * @param {Number} statusCode - HTTP status code (default: 200)
 */


const successResponse = (res, data = null, message = 'Success', statusCode = 200) => {
  const response = {
    success: true,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send error response
 * @param {Object} res - Express response object
 * @param {String} error - Error message
 * @param {Number} statusCode - HTTP status code (default: 500)
 * @param {Array} errors - Validation errors array (optional)
 */


const errorResponse = (res, error = 'Internal server error', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    error
  };

  if (errors && Array.isArray(errors) && errors.length > 0) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
};

/**
 * Send created response (201)
 * @param {Object} res - Express response object
 * @param {*} data - Created resource data
 * @param {String} message - Success message
 */


const createdResponse = (res, data, message = 'Resource created successfully') => {
  return successResponse(res, data, message, 201);
};

/**
 * Send no content response (204)
 * @param {Object} res - Express response object
 */


const noContentResponse = (res) => {
  return res.status(204).send();
};

/**
 * Send bad request response (400)
 * @param {Object} res - Express response object
 * @param {String} error - Error message
 * @param {Array} errors - Validation errors array (optional)
 */


const badRequestResponse = (res, error = 'Bad request', errors = null) => {
  return errorResponse(res, error, 400, errors);
};

/**
 * Send unauthorized response (401)
 * @param {Object} res - Express response object
 * @param {String} error - Error message
 */


const unauthorizedResponse = (res, error = 'Unauthorized') => {
  return errorResponse(res, error, 401);
};

/**
 * Send forbidden response (403)
 * @param {Object} res - Express response object
 * @param {String} error - Error message
 */


const forbiddenResponse = (res, error = 'Forbidden') => {
  return errorResponse(res, error, 403);
};

/**
 * Send not found response (404)
 * @param {Object} res - Express response object
 * @param {String} error - Error message
 */


const notFoundResponse = (res, error = 'Resource not found') => {
  return errorResponse(res, error, 404);
};

/**
 * Send conflict response (409)
 * @param {Object} res - Express response object
 * @param {String} error - Error message
 */


const conflictResponse = (res, error = 'Resource already exists') => {
  return errorResponse(res, error, 409);
};

/**
 * Send validation error response (422)
 * @param {Object} res - Express response object
 * @param {Array} errors - Validation errors array
 * @param {String} message - Error message
 */


const validationErrorResponse = (res, errors, message = 'Validation failed') => {
  return errorResponse(res, message, 422, errors);
};

/**
 * Send internal server error response (500)
 * @param {Object} res - Express response object
 * @param {String} error - Error message
 */


const internalServerErrorResponse = (res, error = 'Internal server error') => {
  return errorResponse(res, error, 500);
};

/**
 * Send paginated response
 * @param {Object} res - Express response object
 * @param {Array} data - Array of items
 * @param {Number} page - Current page number
 * @param {Number} limit - Items per page
 * @param {Number} total - Total number of items
 * @param {String} message - Success message
 */


const paginatedResponse = (res, data, page, limit, total, message = 'Success') => {
  const totalPages = Math.ceil(total / limit);
  const hasNextPage = page < totalPages;
  const hasPrevPage = page > 1;

  return res.status(200).json({
    success: true,
    message,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage,
      hasPrevPage
    }
  });
};

module.exports = {
  successResponse,
  errorResponse,
  createdResponse,
  noContentResponse,
  badRequestResponse,
  unauthorizedResponse,
  forbiddenResponse,
  notFoundResponse,
  conflictResponse,
  validationErrorResponse,
  internalServerErrorResponse,
  paginatedResponse
};
