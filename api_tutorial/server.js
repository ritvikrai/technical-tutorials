// Modern REST API Server
// Complete example with authentication, validation, and database integration

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const { Database } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is required');
}

// Initialize database
const db = new Database();

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // Enable CORS
app.use(morgan('combined')); // Request logging
app.use(express.json({ limit: '10mb' })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Validation schemas
const schemas = {
  user: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(2).max(100).required()
  }),
  
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),
  
  post: Joi.object({
    title: Joi.string().min(1).max(200).required(),
    content: Joi.string().min(1).max(5000).required(),
    category: Joi.string().valid('technology', 'design', 'business', 'other').default('other')
  }),
  
  postUpdate: Joi.object({
    title: Joi.string().min(1).max(200),
    content: Joi.string().min(1).max(5000),
    category: Joi.string().valid('technology', 'design', 'business', 'other')
  }).min(1)
};

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN
  
  if (!token) {
    return res.status(401).json({ 
      error: 'Access token required',
      code: 'TOKEN_MISSING'
    });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        error: 'Invalid or expired token',
        code: 'TOKEN_INVALID'
      });
    }
    req.user = user;
    next();
  });
};

// Validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { 
      abortEarly: false,
      stripUnknown: true 
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return res.status(400).json({
        error: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: errors
      });
    }
    
    req.validatedBody = value;
    next();
  };
};

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  // Database errors
  if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return res.status(409).json({
      error: 'Resource already exists',
      code: 'DUPLICATE_RESOURCE'
    });
  }
  
  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token',
      code: 'TOKEN_INVALID'
    });
  }
  
  // Default error
  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
};

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Authentication routes
app.post('/api/auth/register', validate(schemas.user), async (req, res, next) => {
  try {
    const { email, password, name } = req.validatedBody;
    
    // Check if user already exists
    const existingUser = await db.getUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        error: 'User already exists',
        code: 'USER_EXISTS'
      });
    }
    
    // Hash password
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    // Create user
    const user = await db.createUser({
      email,
      passwordHash,
      name
    });
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt
      },
      token
    });
    
  } catch (error) {
    next(error);
  }
});

app.post('/api/auth/login', validate(schemas.login), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    
    // Find user
    const user = await db.getUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS'
      });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt
      },
      token
    });
    
  } catch (error) {
    next(error);
  }
});

// User routes
app.get('/api/users/profile', authenticateToken, async (req, res, next) => {
  try {
    const user = await db.getUserById(req.user.userId);
    if (!user) {
      return res.status(404).json({
        error: 'User not found',
        code: 'USER_NOT_FOUND'
      });
    }
    
    res.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt
      }
    });
    
  } catch (error) {
    next(error);
  }
});

// Post routes
app.get('/api/posts', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const category = req.query.category;
    const search = req.query.search;
    
    const posts = await db.getPosts({ page, limit, category, search });
    const total = await db.getPostsCount({ category, search });
    
    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
    
  } catch (error) {
    next(error);
  }
});

app.get('/api/posts/:id', async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    const post = await db.getPostById(postId);
    
    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
        code: 'POST_NOT_FOUND'
      });
    }
    
    res.json({ post });
    
  } catch (error) {
    next(error);
  }
});

app.post('/api/posts', authenticateToken, validate(schemas.post), async (req, res, next) => {
  try {
    const { title, content, category } = req.validatedBody;
    
    const post = await db.createPost({
      title,
      content,
      category,
      authorId: req.user.userId
    });
    
    res.status(201).json({
      message: 'Post created successfully',
      post
    });
    
  } catch (error) {
    next(error);
  }
});

app.put('/api/posts/:id', authenticateToken, validate(schemas.postUpdate), async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    const updates = req.validatedBody;
    
    // Check if post exists and user owns it
    const existingPost = await db.getPostById(postId);
    if (!existingPost) {
      return res.status(404).json({
        error: 'Post not found',
        code: 'POST_NOT_FOUND'
      });
    }
    
    if (existingPost.authorId !== req.user.userId) {
      return res.status(403).json({
        error: 'You can only edit your own posts',
        code: 'FORBIDDEN'
      });
    }
    
    const post = await db.updatePost(postId, updates);
    
    res.json({
      message: 'Post updated successfully',
      post
    });
    
  } catch (error) {
    next(error);
  }
});

app.delete('/api/posts/:id', authenticateToken, async (req, res, next) => {
  try {
    const postId = parseInt(req.params.id);
    
    // Check if post exists and user owns it
    const existingPost = await db.getPostById(postId);
    if (!existingPost) {
      return res.status(404).json({
        error: 'Post not found',
        code: 'POST_NOT_FOUND'
      });
    }
    
    if (existingPost.authorId !== req.user.userId) {
      return res.status(403).json({
        error: 'You can only delete your own posts',
        code: 'FORBIDDEN'
      });
    }
    
    await db.deletePost(postId);
    
    res.json({
      message: 'Post deleted successfully'
    });
    
  } catch (error) {
    next(error);
  }
});

// Get user's posts
app.get('/api/users/posts', authenticateToken, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    const posts = await db.getUserPosts(req.user.userId, { page, limit });
    const total = await db.getUserPostsCount(req.user.userId);
    
    res.json({
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
    
  } catch (error) {
    next(error);
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    code: 'NOT_FOUND',
    path: req.originalUrl
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Initialize database
    await db.initialize();
    
    app.listen(PORT, () => {
      console.log(`🚀 API Server running on port ${PORT}`);
      console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
      console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  db.close();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  db.close();
  process.exit(0);
});

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = app;
