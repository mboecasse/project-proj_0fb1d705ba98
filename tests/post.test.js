// File: tests/post.test.js
// Generated: 2025-10-08 13:39:20 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_fbk3bsuk1nht


const Post = require('../src/models/Post');


const app = require('../src/app');


const mongoose = require('mongoose');


const request = require('supertest');

describe('Post API Integration Tests', () => {
  let server;
  let testPost;

  beforeAll(async () => {
    // Connect to test database
    const testDbUri = process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/blog-test';
    await mongoose.connect(testDbUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
  });

  afterAll(async () => {
    // Close database connection and server
    await mongoose.connection.close();
    if (server) {
      server.close();
    }
  });

  beforeEach(async () => {
    // Clear posts collection before each test
    await Post.deleteMany({});

    // Create a test post
    testPost = await Post.create({
      title: 'Test Post',
      content: 'This is test content for the post.',
      author: 'Test Author',
      status: 'published'
    });
  });

  afterEach(async () => {
    // Clean up after each test
    await Post.deleteMany({});
  });

  describe('GET /api/posts', () => {
    it('should return all posts', async () => {
      const response = await request(app)
        .get('/api/posts')
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].title).toBe('Test Post');
    });

    it('should return empty array when no posts exist', async () => {
      await Post.deleteMany({});

      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBe(0);
    });

    it('should filter posts by status', async () => {
      await Post.create({
        title: 'Draft Post',
        content: 'Draft content',
        author: 'Test Author',
        status: 'draft'
      });

      const response = await request(app)
        .get('/api/posts?status=published')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(1);
      expect(response.body.data[0].status).toBe('published');
    });
  });

  describe('GET /api/posts/:id', () => {
    it('should return a single post by ID', async () => {
      const response = await request(app)
        .get(`/api/posts/${testPost._id}`)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.title).toBe('Test Post');
      expect(response.body.data._id).toBe(testPost._id.toString());
    });

    it('should return 404 for non-existent post ID', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/api/posts/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for invalid post ID format', async () => {
      const response = await request(app)
        .get('/api/posts/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /api/posts', () => {
    it('should create a new post with valid data', async () => {
      const newPost = {
        title: 'New Test Post',
        content: 'This is new test content.',
        author: 'New Author',
        status: 'draft'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(newPost)
        .expect('Content-Type', /json/)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.title).toBe(newPost.title);
      expect(response.body.data.content).toBe(newPost.content);
      expect(response.body.data.author).toBe(newPost.author);
      expect(response.body.data.slug).toBeDefined();

      // Verify post was saved to database
      const savedPost = await Post.findById(response.body.data._id);
      expect(savedPost).toBeDefined();
      expect(savedPost.title).toBe(newPost.title);
    });

    it('should return 400 when title is missing', async () => {
      const invalidPost = {
        content: 'Content without title',
        author: 'Test Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 when content is missing', async () => {
      const invalidPost = {
        title: 'Title without content',
        author: 'Test Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 when author is missing', async () => {
      const invalidPost = {
        title: 'Test Title',
        content: 'Test Content'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 when title is too short', async () => {
      const invalidPost = {
        title: 'Ab',
        content: 'Valid content here',
        author: 'Test Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 when content is too short', async () => {
      const invalidPost = {
        title: 'Valid Title',
        content: 'Short',
        author: 'Test Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should default status to draft when not provided', async () => {
      const newPost = {
        title: 'Post Without Status',
        content: 'Content for post without status',
        author: 'Test Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(newPost)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('draft');
    });

    it('should generate unique slug from title', async () => {
      const newPost = {
        title: 'Test Post With Spaces',
        content: 'Content for slug test',
        author: 'Test Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(newPost)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.slug).toBeDefined();
      expect(response.body.data.slug).toMatch(/^test-post-with-spaces/);
    });
  });

  describe('PUT /api/posts/:id', () => {
    it('should update a post with valid data', async () => {
      const updates = {
        title: 'Updated Test Post',
        content: 'Updated content for the post.'
      };

      const response = await request(app)
        .put(`/api/posts/${testPost._id}`)
        .send(updates)
        .expect('Content-Type', /json/)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(updates.title);
      expect(response.body.data.content).toBe(updates.content);

      // Verify update in database
      const updatedPost = await Post.findById(testPost._id);
      expect(updatedPost.title).toBe(updates.title);
      expect(updatedPost.content).toBe(updates.content);
    });

    it('should return 404 for non-existent post ID', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const updates = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put(`/api/posts/${fakeId}`)
        .send(updates)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for invalid post ID format', async () => {
      const updates = {
        title: 'Updated Title'
      };

      const response = await request(app)
        .put('/api/posts/invalid-id')
        .send(updates)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 when updating with invalid title', async () => {
      const updates = {
        title: 'Ab'
      };

      const response = await request(app)
        .put(`/api/posts/${testPost._id}`)
        .send(updates)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should update only provided fields', async () => {
      const updates = {
        title: 'Only Title Updated'
      };

      const response = await request(app)
        .put(`/api/posts/${testPost._id}`)
        .send(updates)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(updates.title);
      expect(response.body.data.content).toBe(testPost.content);
      expect(response.body.data.author).toBe(testPost.author);
    });

    it('should update slug when title is changed', async () => {
      const updates = {
        title: 'Completely New Title'
      };

      const response = await request(app)
        .put(`/api/posts/${testPost._id}`)
        .send(updates)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.slug).not.toBe(testPost.slug);
      expect(response.body.data.slug).toMatch(/^completely-new-title/);
    });
  });

  describe('DELETE /api/posts/:id', () => {
    it('should soft delete a post', async () => {
      const response = await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBeDefined();

      // Verify soft delete in database
      const deletedPost = await Post.findById(testPost._id);
      expect(deletedPost.deletedAt).toBeDefined();
      expect(deletedPost.deletedAt).toBeInstanceOf(Date);
    });

    it('should return 404 for non-existent post ID', async () => {
      const fakeId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .delete(`/api/posts/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for invalid post ID format', async () => {
      const response = await request(app)
        .delete('/api/posts/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should not return soft deleted posts in GET requests', async () => {
      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .expect(200);

      const response = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBe(0);
    });

    it('should return 404 when trying to get soft deleted post by ID', async () => {
      await request(app)
        .delete(`/api/posts/${testPost._id}`)
        .expect(200);

      const response = await request(app)
        .get(`/api/posts/${testPost._id}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });

  describe('POST /api/posts - Validation Edge Cases', () => {
    it('should trim whitespace from title and content', async () => {
      const newPost = {
        title: '  Title With Spaces  ',
        content: '  Content with spaces  ',
        author: 'Test Author'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(newPost)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Title With Spaces');
      expect(response.body.data.content).toBe('Content with spaces');
    });

    it('should reject invalid status values', async () => {
      const invalidPost = {
        title: 'Test Post',
        content: 'Test content',
        author: 'Test Author',
        status: 'invalid-status'
      };

      const response = await request(app)
        .post('/api/posts')
        .send(invalidPost)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });

    it('should accept valid status values', async () => {
      const statuses = ['draft', 'published', 'archived'];

      for (const status of statuses) {
        const newPost = {
          title: `Post with ${status} status`,
          content: 'Test content',
          author: 'Test Author',
          status
        };

        const response = await request(app)
          .post('/api/posts')
          .send(newPost)
          .expect(201);

        expect(response.body.success).toBe(true);
        expect(response.body.data.status).toBe(status);
      }
    });
  });

  describe('Concurrent Operations', () => {
    it('should handle multiple simultaneous post creations', async () => {
      const
