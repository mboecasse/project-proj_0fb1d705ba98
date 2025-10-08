// File: src/middleware/security.js
// Generated: 2025-10-08 13:37:24 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_i3wwjq4lxv2v


const config = require('../config/env');


const cors = require('cors');


const helmet = require('helmet');


const hpp = require('hpp');


const mongoSanitize = require('express-mongo-sanitize');


const xss = require('xss-clean');

/**
 * Configure security middleware
 * @param {Object} app - Express application instance
 */


const configureSecurity = (app) => {
  // Helmet - Set security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));

  // CORS - Configure based on environment
  const corsOptions = {
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);

      const allowedOrigins = config.cors.origin.split(',').map(o => o.trim());

      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: config.cors.credentials,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    exposedHeaders: ['Content-Range', 'X-Content-Range'],
    maxAge: 86400, // 24 hours
  };

  app.use(cors(corsOptions));

  // XSS Protection - Sanitize user input
  app.use(xss());

  // NoSQL Injection Protection - Sanitize MongoDB queries
  app.use(mongoSanitize({
    replaceWith: '_',
    onSanitize: ({ req, key }) => {
      console.warn(`Sanitized potentially malicious input: ${key}`);
    },
  }));

  // HPP - Prevent HTTP Parameter Pollution
  app.use(hpp({
    whitelist: [
      'sort',
      'fields',
      'page',
      'limit',
      'search',
      'filter',
    ],
  }));
};

module.exports = configureSecurity;
