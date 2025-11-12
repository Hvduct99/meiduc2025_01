// User management routes
const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('./auth');

// Get all users (admin only)
router.get('/', verifyToken, verifyAdmin, (req, res) => {
  const db = req.app.locals.db;
  const { search, role } = req.query;

  let query = 'SELECT user_id, name, email, phone, role, created_at FROM users';
  let params = [];

  if (search) {
    query += ' WHERE name LIKE ? OR email LIKE ?';
    params.push(`%${search}%`, `%${search}%`);
  }

  if (role) {
    query += search ? ' AND role = ?' : ' WHERE role = ?';
    params.push(role);
  }

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get user by ID
router.get('/:id', verifyToken, verifyAdmin, (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;

  db.get('SELECT user_id, name, email, phone, role, created_at FROM users WHERE user_id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'User not found' });
    res.json(row);
  });
});

// Update user
router.put('/:id', verifyToken, verifyAdmin, (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  const { name, email, phone, role } = req.body;

  db.run('UPDATE users SET name = ?, email = ?, phone = ?, role = ? WHERE user_id = ?',
    [name, email, phone, role, id], function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
      res.json({ message: 'User updated successfully' });
    });
});

// Delete user
router.delete('/:id', verifyToken, verifyAdmin, (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;

  db.run('DELETE FROM users WHERE user_id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User deleted successfully' });
  });
});

module.exports = router;