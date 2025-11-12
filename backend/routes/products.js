const express = require('express');
const router = express.Router();

// Get all products
router.get('/', (req, res) => {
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
    params.push(`%${searchQuery}%`);
    params.push(`%${searchQuery}%`);
  }

  if (whereClauses.length > 0) {
    sql += " WHERE " + whereClauses.join(" AND ");
  }

  db.all(sql, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({
      message: "success",
      data: rows,
    });
  });
});

// Get a single product by slug
router.get('/:slug', (req, res) => {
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
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json({
      message: "success",
      data: row,
    });
  });
});

module.exports = router;
