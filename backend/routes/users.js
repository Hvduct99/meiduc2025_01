// User management routes - Refactored
const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('./auth');
const { asyncHandler, AppError, handleDatabaseError } = require('../middleware/errorHandler');
const { validateUserUpdate } = require('../middleware/validation');
const logger = require('../utils/logger');

// Get all users (admin only)
router.get('/',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { search, role } = req.query;

    let query = 'SELECT user_id, name, email, phone, role, created_at FROM users';
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }

    if (role) {
      conditions.push('role = ?');
      params.push(role);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY created_at DESC';

    db.all(query, params, (err, rows) => {
      if (err) {
        logger.error({ message: 'Failed to fetch users', error: err.message });
        throw new AppError('Failed to fetch users', 500, false);
      }
      res.json({
        success: true,
        data: rows,
      });
    });
  })
);

// Get user by ID (admin only)
router.get('/:id',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    db.get(
      'SELECT user_id, name, email, phone, role, created_at FROM users WHERE user_id = ?',
      [id],
      (err, row) => {
        if (err) {
          logger.error({ message: 'Failed to fetch user', error: err.message, userId: id });
          throw new AppError('Failed to fetch user', 500, false);
        }
        if (!row) {
          throw new AppError('User not found', 404);
        }
        res.json({
          success: true,
          data: row,
        });
      }
    );
  })
);

// Update user (admin only)
router.put('/:id',
  verifyToken,
  verifyAdmin,
  validateUserUpdate,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;
    const { name, email, phone, role } = req.body;

    // Build dynamic update query
    const updates = [];
    const params = [];

    if (name !== undefined) {
      updates.push('name = ?');
      params.push(name);
    }
    if (email !== undefined) {
      updates.push('email = ?');
      params.push(email);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      params.push(phone);
    }
    if (role !== undefined) {
      updates.push('role = ?');
      params.push(role);
    }

    if (updates.length === 0) {
      throw new AppError('No fields to update', 400);
    }

    params.push(id);
    const query = `UPDATE users SET ${updates.join(', ')} WHERE user_id = ?`;

    db.run(query, params, function (err) {
      if (err) {
        const dbError = handleDatabaseError(err);
        throw dbError;
      }

      if (this.changes === 0) {
        throw new AppError('User not found', 404);
      }

      logger.info({
        message: 'User updated',
        userId: id,
        updatedBy: req.userId,
      });

      res.json({
        success: true,
        message: 'User updated successfully',
      });
    });
  })
);

// Delete user (admin only)
router.delete('/:id',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;

    // Prevent deleting self
    if (parseInt(id) === req.userId) {
      throw new AppError('You cannot delete your own account', 400);
    }

    db.run('DELETE FROM users WHERE user_id = ?', [id], function (err) {
      if (err) {
        logger.error({ message: 'Failed to delete user', error: err.message, userId: id });
        throw new AppError('Failed to delete user', 500, false);
      }

      if (this.changes === 0) {
        throw new AppError('User not found', 404);
      }

      logger.info({
        message: 'User deleted',
        deletedUserId: id,
        deletedBy: req.userId,
      });

      res.json({
        success: true,
        message: 'User deleted successfully',
      });
    });
  })
);

module.exports = router;
