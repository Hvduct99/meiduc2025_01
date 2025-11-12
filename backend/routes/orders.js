// Order management routes - Refactored with proper transaction handling
const express = require('express');
const router = express.Router();
const { verifyToken, verifyAdmin } = require('./auth');
const { asyncHandler, AppError } = require('../middleware/errorHandler');
const { validateOrder, validateOrderStatus } = require('../middleware/validation');
const { orderLimiter } = require('../middleware/rateLimiter');
const logger = require('../utils/logger');

// Get all orders (admin only)
router.get('/',
  verifyToken,
  verifyAdmin,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { search, status, user_id } = req.query;

    let query = `SELECT o.*, u.name as user_name, u.email as user_email
                 FROM orders o
                 JOIN users u ON o.user_id = u.user_id`;
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push('(u.name LIKE ? OR u.email LIKE ? OR o.order_id = ?)');
      params.push(`%${search}%`, `%${search}%`, search);
    }

    if (status) {
      conditions.push('o.status = ?');
      params.push(status);
    }

    if (user_id) {
      conditions.push('o.user_id = ?');
      params.push(user_id);
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY o.created_at DESC';

    db.all(query, params, (err, rows) => {
      if (err) {
        logger.error({ message: 'Failed to fetch orders', error: err.message });
        throw new AppError('Failed to fetch orders', 500, false);
      }
      res.json({
        success: true,
        data: rows,
      });
    });
  })
);

// Get orders for the currently logged-in user
router.get('/my-orders',
  verifyToken,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const userId = req.userId;

    const sql = `
      SELECT * FROM orders
      WHERE user_id = ?
      ORDER BY created_at DESC
    `;

    db.all(sql, [userId], (err, rows) => {
      if (err) {
        logger.error({ message: 'Failed to fetch user orders', error: err.message, userId });
        throw new AppError('Failed to fetch your orders', 500, false);
      }
      res.json({
        success: true,
        data: rows,
      });
    });
  })
);

// Get order by ID with items (for admin or order owner)
router.get('/:id',
  verifyToken,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;
    const { userId, role } = req;

    db.get(
      `SELECT o.*, u.name as user_name, u.email as user_email
       FROM orders o
       JOIN users u ON o.user_id = u.user_id
       WHERE o.order_id = ?`,
      [id],
      (err, order) => {
        if (err) {
          logger.error({ message: 'Failed to fetch order', error: err.message, orderId: id });
          throw new AppError('Failed to fetch order details', 500, false);
        }

        if (!order) {
          throw new AppError('Order not found', 404);
        }

        // Check if the user is an admin or the owner of the order
        if (role !== 'admin' && order.user_id !== userId) {
          throw new AppError('You do not have permission to view this order', 403);
        }

        // Get order items
        db.all(
          `SELECT oi.*, p.name as product_name, p.slug as product_slug, p.image_url as product_image
           FROM order_items oi
           JOIN products p ON oi.product_id = p.product_id
           WHERE oi.order_id = ?`,
          [id],
          (err, items) => {
            if (err) {
              logger.error({ message: 'Failed to fetch order items', error: err.message, orderId: id });
              throw new AppError('Failed to fetch order items', 500, false);
            }
            order.items = items;
            res.json({
              success: true,
              data: order,
            });
          }
        );
      }
    );
  })
);

// Update order status (admin only)
router.put('/:id/status',
  verifyToken,
  verifyAdmin,
  validateOrderStatus,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;
    const { status } = req.body;

    db.run(
      'UPDATE orders SET status = ? WHERE order_id = ?',
      [status, id],
      function (err) {
        if (err) {
          logger.error({ message: 'Failed to update order status', error: err.message, orderId: id });
          throw new AppError('Failed to update order status', 500, false);
        }

        if (this.changes === 0) {
          throw new AppError('Order not found', 404);
        }

        logger.info({
          message: 'Order status updated',
          orderId: id,
          newStatus: status,
          adminId: req.userId,
        });

        res.json({
          success: true,
          message: 'Order status updated successfully',
        });
      }
    );
  })
);

// Create a new order (customer) - FIXED TRANSACTION HANDLING
router.post('/',
  verifyToken,
  orderLimiter,
  validateOrder,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { shippingAddress, cartItems } = req.body;
    const userId = req.userId;

    // Calculate total
    const totalAmount = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

    // Use Promise-based transaction for better control
    const createOrder = () => {
      return new Promise((resolve, reject) => {
        db.serialize(() => {
          db.run('BEGIN TRANSACTION', (err) => {
            if (err) {
              return reject(new AppError('Failed to start transaction', 500, false));
            }

            // Insert order
            const orderSql = `INSERT INTO orders (user_id, total_amount, shipping_address, status) VALUES (?, ?, ?, ?)`;
            db.run(orderSql, [userId, totalAmount, shippingAddress, 'pending'], function (orderErr) {
              if (orderErr) {
                return db.run('ROLLBACK', () => {
                  logger.error({ message: 'Failed to create order', error: orderErr.message, userId });
                  reject(new AppError('Failed to create order', 500, false));
                });
              }

              const orderId = this.lastID;

              // Insert order items
              const itemsSql = `INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)`;
              const stmt = db.prepare(itemsSql);

              let completedInserts = 0;
              let hasError = false;

              cartItems.forEach((item, index) => {
                stmt.run([orderId, item.product_id, item.quantity, item.price], function (itemErr) {
                  if (hasError) return; // Skip if already errored

                  if (itemErr) {
                    hasError = true;
                    stmt.finalize();
                    return db.run('ROLLBACK', () => {
                      logger.error({ message: 'Failed to insert order item', error: itemErr.message, orderId });
                      reject(new AppError('Failed to save order items', 500, false));
                    });
                  }

                  completedInserts++;

                  // All items inserted successfully
                  if (completedInserts === cartItems.length) {
                    stmt.finalize((finalizeErr) => {
                      if (finalizeErr) {
                        return db.run('ROLLBACK', () => {
                          logger.error({ message: 'Failed to finalize statement', error: finalizeErr.message });
                          reject(new AppError('Failed to complete order', 500, false));
                        });
                      }

                      // Commit transaction
                      db.run('COMMIT', (commitErr) => {
                        if (commitErr) {
                          logger.error({ message: 'Failed to commit transaction', error: commitErr.message });
                          return reject(new AppError('Failed to complete order', 500, false));
                        }

                        logger.info({
                          message: 'Order created successfully',
                          orderId,
                          userId,
                          totalAmount,
                          itemCount: cartItems.length,
                        });

                        resolve({
                          orderId,
                          totalAmount,
                          status: 'pending',
                        });
                      });
                    });
                  }
                });
              });
            });
          });
        });
      });
    };

    try {
      const result = await createOrder();
      res.status(201).json({
        success: true,
        message: 'Order created successfully',
        data: result,
      });
    } catch (error) {
      throw error;
    }
  })
);

// Cancel order (customer can cancel their own pending orders)
router.delete('/:id',
  verifyToken,
  asyncHandler(async (req, res) => {
    const db = req.app.locals.db;
    const { id } = req.params;
    const { userId, role } = req;

    // First check if order exists and get its details
    db.get(
      'SELECT * FROM orders WHERE order_id = ?',
      [id],
      (err, order) => {
        if (err) {
          logger.error({ message: 'Failed to fetch order for cancellation', error: err.message, orderId: id });
          throw new AppError('Failed to cancel order', 500, false);
        }

        if (!order) {
          throw new AppError('Order not found', 404);
        }

        // Check permissions
        if (role !== 'admin' && order.user_id !== userId) {
          throw new AppError('You do not have permission to cancel this order', 403);
        }

        // Only allow cancelling pending or confirmed orders
        if (!['pending', 'confirmed'].includes(order.status)) {
          throw new AppError('Only pending or confirmed orders can be cancelled', 400);
        }

        // Update status to cancelled
        db.run(
          'UPDATE orders SET status = ? WHERE order_id = ?',
          ['cancelled', id],
          function (updateErr) {
            if (updateErr) {
              logger.error({ message: 'Failed to cancel order', error: updateErr.message, orderId: id });
              throw new AppError('Failed to cancel order', 500, false);
            }

            logger.info({
              message: 'Order cancelled',
              orderId: id,
              userId,
            });

            res.json({
              success: true,
              message: 'Order cancelled successfully',
            });
          }
        );
      }
    );
  })
);

module.exports = router;
