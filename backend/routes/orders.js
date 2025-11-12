// Order management routes
const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('./auth');

// Get all orders (admin only)
router.get('/', verifyToken, verifyAdmin, (req, res) => {
  const db = req.app.locals.db;
  const { search, status, user_id } = req.query;

  let query = `SELECT o.*, u.name as user_name, u.email as user_email
               FROM orders o
               JOIN users u ON o.user_id = u.user_id`;
  let params = [];

  if (search) {
    query += ' WHERE u.name LIKE ? OR u.email LIKE ? OR o.order_id = ?';
    params.push(`%${search}%`, `%${search}%`, search);
  }

  if (status) {
    query += search ? ' AND o.status = ?' : ' WHERE o.status = ?';
    params.push(status);
  }

  if (user_id) {
    query += (search || status) ? ' AND o.user_id = ?' : ' WHERE o.user_id = ?';
    params.push(user_id);
  }

  query += ' ORDER BY o.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get orders for the currently logged-in user
router.get('/my-orders', verifyToken, (req, res) => {
  const db = req.app.locals.db;
  const userId = req.userId; // Comes from verifyToken middleware

  const sql = `
    SELECT * FROM orders 
    WHERE user_id = ? 
    ORDER BY created_at DESC
  `;

  db.all(sql, [userId], (err, rows) => {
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

// Get order by ID with items (for admin or order owner)
router.get('/:id', verifyToken, (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  const { userId, role } = req;

  db.get(`SELECT o.*, u.name as user_name, u.email as user_email
          FROM orders o
          JOIN users u ON o.user_id = u.user_id
          WHERE o.order_id = ?`, [id], (err, order) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    // Check if the user is an admin or the owner of the order
    if (role !== 'admin' && order.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Get order items
    db.all(`SELECT oi.*, p.name as product_name, p.slug as product_slug, p.image_url as product_image
            FROM order_items oi
            JOIN products p ON oi.product_id = p.product_id
            WHERE oi.order_id = ?`, [id], (err, items) => {
      if (err) return res.status(500).json({ error: err.message });
      order.items = items;
      res.json({ message: "success", data: order });
    });
  });
});

// Update order status
router.put('/:id/status', verifyToken, verifyAdmin, (req, res) => {
  const db = req.app.locals.db;
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db.run('UPDATE orders SET status = ? WHERE order_id = ?', [status, id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Order not found' });
    res.json({ message: 'Order status updated successfully' });
  });
});

// Create a new order (customer)
router.post('/', verifyToken, (req, res) => {
  const db = req.app.locals.db;
  const { shippingAddress, cartItems } = req.body;
  const userId = req.userId; // Comes from verifyToken middleware

  if (!shippingAddress || !cartItems || cartItems.length === 0) {
    return res.status(400).json({ error: 'Missing shipping address or cart items.' });
  }

  const totalAmount = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');

    const orderSql = `INSERT INTO orders (user_id, total_amount, shipping_address) VALUES (?, ?, ?)`;
    db.run(orderSql, [userId, totalAmount, shippingAddress], function(err) {
      if (err) {
        db.run('ROLLBACK');
        return res.status(500).json({ error: 'Failed to create order.' });
      }

      const orderId = this.lastID;
      const itemsSql = `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)`;
      const stmt = db.prepare(itemsSql);

      let itemsProcessed = 0;
      cartItems.forEach(item => {
        stmt.run(orderId, item.product_id, item.quantity, item.price, (err) => {
          if (err) {
            db.run('ROLLBACK');
            // Avoid sending multiple responses
            if (!res.headersSent) {
              res.status(500).json({ error: 'Failed to save order items.' });
            }
            return;
          }
          itemsProcessed++;
          if (itemsProcessed === cartItems.length) {
            db.run('COMMIT');
            res.status(201).json({ message: 'Order created successfully', orderId: orderId });
          }
        });
      });
      stmt.finalize();
    });
  });
});

module.exports = router;