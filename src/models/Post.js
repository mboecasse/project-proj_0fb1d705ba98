// File: src/models/Post.js
// Generated: 2025-10-08 13:37:29 UTC
// Project ID: proj_0fb1d705ba98
// Task ID: task_qzov9ue5zoe1


const mongoose = require('mongoose');


const slugify = require('slugify');

/**
 * Post Schema
 * Represents a blog post with soft delete and version tracking
 */


const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Post title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
      minlength: [3, 'Title must be at least 3 characters']
    },
    content: {
      type: String,
      required: [true, 'Post content is required'],
      minlength: [10, 'Content must be at least 10 characters']
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Post author is required'],
      index: true
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      index: true
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      index: true
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true
    },
    __v: {
      type: Number,
      select: false
    }
  },
  {
    timestamps: true,
    versionKey: '__v'
  }
);

/**
 * Pre-save middleware to generate slug from title
 */
postSchema.pre('save', async function (next) {
  if (this.isModified('title')) {
    let baseSlug = slugify(this.title, { lower: true, strict: true });
    let slug = baseSlug;
    let counter = 1;

    // Ensure slug uniqueness
    while (await mongoose.model('Post').findOne({ slug, _id: { $ne: this._id } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    this.slug = slug;
  }
  next();
});

/**
 * Query middleware to exclude soft-deleted posts by default
 */
postSchema.pre(/^find/, function (next) {
  if (!this.getOptions().includeDeleted) {
    this.where({ deletedAt: null });
  }
  next();
});

/**
 * Instance method for soft delete
 */
postSchema.methods.softDelete = function () {
  this.deletedAt = new Date();
  return this.save();
};

/**
 * Instance method to restore soft-deleted post
 */
postSchema.methods.restore = function () {
  this.deletedAt = null;
  return this.save();
};

/**
 * Static method to find including soft-deleted posts
 */
postSchema.statics.findWithDeleted = function (query = {}) {
  return this.find(query).setOptions({ includeDeleted: true });
};

/**
 * Static method to find only soft-deleted posts
 */
postSchema.statics.findDeleted = function (query = {}) {
  return this.find({ ...query, deletedAt: { $ne: null } });
};

/**
 * Indexes for performance optimization
 */
postSchema.index({ author: 1, status: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ slug: 1, deletedAt: 1 });

/**
 * Virtual for checking if post is deleted
 */
postSchema.virtual('isDeleted').get(function () {
  return this.deletedAt !== null;
});

/**
 * Virtual for checking if post is published
 */
postSchema.virtual('isPublished').get(function () {
  return this.status === 'published' && this.deletedAt === null;
});

/**
 * Transform output to include virtuals
 */
postSchema.set('toJSON', {
  virtuals: true,
  transform: function (doc, ret) {
    delete ret.__v;
    return ret;
  }
});

postSchema.set('toObject', {
  virtuals: true
});

module.exports = mongoose.model('Post', postSchema);
