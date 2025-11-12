// Product routes - Refactored
const express = require('express');
const router = express.Router();
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const logger = require('../utils/logger');

// Get all products (public)
router.get('/',
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { category: categorySlug, q: searchQuery } = req.query;

    let sql = `
      SELECT p.*, c.name as category_name
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
    `;
    const params = [];
    const whereClauses = [];

    if (categorySlug) {
      whereClauses.push("c.slug = ?");
      params.push(categorySlug);
    }

    if (searchQuery) {
      whereClauses.push("(p.name LIKE ? OR p.description LIKE ?)");
      params.push(`%${searchQuery}%`, `%${searchQuery}%`);
    }

    if (whereClauses.length > 0) {
      sql += " WHERE " + whereClauses.join(" AND ");
    }

    sql += " ORDER BY p.created_at DESC";

    db.all(sql, params, (err, rows) => {
      if (err) {
        logger.error({ message: 'Failed to fetch products', error: err.message });
        throw new AppError('Failed to fetch products', 500, false);
      }
      res.json({
        success: true,
        data: rows,
      });
    });
  })
);

// Get a single product by slug (public)
router.get('/:slug',
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const sql = `
      SELECT p.*, c.name as category_name
      FROM products p
      JOIN categories c ON p.category_id = c.category_id
      WHERE p.slug = ?
    `;
    const params = [req.params.slug];

    db.get(sql, params, (err, row) => {
      if (err) {
        logger.error({ message: 'Failed to fetch product', error: err.message, slug: req.params.slug });
        throw new AppError('Failed to fetch product', 500, false);
      }
      if (!row) {
        throw new AppError('Product not found', 404);
      }
      res.json({
        success: true,
        data: row,
      });
    });
  })
);

module.exports = router;
