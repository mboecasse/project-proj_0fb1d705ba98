.
├── .env.example              # Environment variables template
├── .gitignore               # Git ignore rules
├── README.md                # Project documentation
├── package.json             # Dependencies and scripts
├── src/
│   ├── app.js              # Express application setup
│   ├── server.js           # HTTP server initialization and startup
│   ├── config/
│   │   ├── database.js     # MongoDB connection configuration
│   │   └── env.js          # Environment variable validation
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic (register, login)
│   │   └── postController.js    # Post CRUD operations logic
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication middleware
│   │   ├── errorHandler.js      # Centralized error handling
│   │   ├── rateLimiter.js       # Rate limiting configuration
│   │   ├── security.js          # Security headers and protection
│   │   └── validator.js         # Request validation middleware
│   ├── models/
│   │   └── Post.js              # Mongoose Post schema and model
│   ├── routes/
│   │   ├── authRoutes.js        # Authentication endpoints
│   │   ├── healthRoutes.js      # Health check endpoint
│   │   ├── index.js             # Route aggregator
│   │   └── postRoutes.js        # Post CRUD endpoints
│   ├── services/
│   │   └── postService.js       # Business logic for posts
│   ├── utils/
│   │   ├── apiResponse.js       # Standardized API response format
│   │   └── logger.js            # Winston logger configuration
│   └── validators/
│       ├── authValidator.js     # Authentication input validation
│       └── postValidator.js     # Post input validation
└── tests/
    ├── setup.js                 # Jest test environment setup
    └── post.test.js             # Post API integration tests
