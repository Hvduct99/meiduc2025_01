// Authentication routes - Secure implementation
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const config = require('../config');
const { asyncHandler, AppError, handleDatabaseError } = require('../middleware/errorHandler');
const { validateRegistration, validateLogin } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');
const logger = require('../utils/logger');

// Generate JWT token
const generateToken = (userId, role) => {
  return jwt.sign(
    { userId, role },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
};

// User Registration
router.post('/register',
  authLimiter,
  validateRegistration,
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const db = req.app.locals.db;

    // Hash password with configured rounds
    const hashedPassword = await bcrypt.hash(password, config.security.bcryptRounds);

    // Insert user
    db.run(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, 'customer'],
      function (err) {
        if (err) {
          const dbError = handleDatabaseError(err);
          throw dbError;
        }

        const userId = this.lastID;
        const token = generateToken(userId, 'customer');

        logger.info({
          message: 'New user registered',
          userId,
          email,
        });

        res.status(201).json({
          success: true,
          token,
          user: {
            user_id: userId,
            name,
            email,
            role: 'customer',
          },
        });
      }
    );
  })
);

// User and Admin login
router.post('/login',
  authLimiter,
  validateLogin,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const db = req.app.locals.db;

    // Get user from database
    db.get(
      'SELECT * FROM users WHERE email = ?',
      [email],
      async (err, user) => {
        if (err) {
          logger.error({ message: 'Database error during login', error: err.message });
          throw new AppError('Login failed', 500, false);
        }

        if (!user) {
          // Don't reveal if user exists or not
          throw new AppError('Invalid email or password', 401);
        }

        // Compare passwords
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
          logger.warn({
            message: 'Failed login attempt',
            email,
            ip: req.ip,
          });
          throw new AppError('Invalid email or password', 401);
        }

        // Generate token
        const token = generateToken(user.user_id, user.role);

        logger.info({
          message: 'User logged in',
          userId: user.user_id,
          email: user.email,
          role: user.role,
        });

        res.json({
          success: true,
          token,
          user: {
            user_id: user.user_id,
            name: user.name,
            email: user.email,
            role: user.role,
          },
        });
      }
    );
  })
);

// Get current user profile
router.get('/me',
  verifyToken,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;

    db.get(
      'SELECT user_id, name, email, phone, role, created_at FROM users WHERE user_id = ?',
      [req.userId],
      (err, user) => {
        if (err) {
          throw new AppError('Failed to fetch user profile', 500, false);
        }
        if (!user) {
          throw new AppError('User not found', 404);
        }

        res.json({
          success: true,
          user,
        });
      }
    );
  })
);

// Middleware to verify JWT
function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return next(new AppError('No authorization token provided', 401));
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(new AppError('Invalid authorization format', 401));
  }

  jwt.verify(token, config.jwt.secret, (err, decoded) => {
    if (err) {
      logger.warn({
        message: 'Invalid token attempt',
        error: err.message,
        ip: req.ip,
      });

      if (err.name === 'TokenExpiredError') {
        return next(new AppError('Token has expired', 401));
      }
      return next(new AppError('Invalid token', 401));
    }

    req.userId = decoded.userId;
    req.role = decoded.role;
    next();
  });
}

// Middleware to verify admin role
function verifyAdmin(req, res, next) {
  if (req.role !== 'admin') {
    logger.warn({
      message: 'Unauthorized admin access attempt',
      userId: req.userId,
      role: req.role,
      path: req.path,
    });
    return next(new AppError('Admin access required', 403));
  }
  next();
}

module.exports = { router, verifyToken, verifyAdmin };
