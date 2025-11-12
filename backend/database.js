const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const config = require('./config');
const logger = require('./utils/logger');

const DBSOURCE = config.database.path;

// Create database connection with better error handling
const db = new sqlite3.Database(DBSOURCE, (err) => {
  if (err) {
    logger.error({ message: 'Failed to connect to database', error: err.message });
    throw err;
  } else {
    logger.info('Connected to the SQLite database.');

    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON', (err) => {
      if (err) {
        logger.error('Failed to enable foreign keys');
      }
    });

    db.serialize(() => {
      // Users table
      db.run(`CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        role TEXT DEFAULT 'customer',
        password TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) {
          logger.error({ message: 'Failed to create users table', error: err.message });
          return;
        }
        // Create default admin with secure password
        const hashedPassword = bcrypt.hashSync('Admin@123456', config.security.bcryptRounds);
        db.run(`INSERT OR IGNORE INTO users (name, email, phone, role, password) VALUES (?, ?, ?, ?, ?)`,
          ['Admin User', 'admin@example.com', '1234567890', 'admin', hashedPassword],
          (err) => {
            if (err) {
              logger.error({ message: 'Failed to insert default admin', error: err.message });
            }
          });
      });

      // Categories table
      db.run(`CREATE TABLE IF NOT EXISTS categories (
        category_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE
      )`, (err) => {
        if (err) {
          logger.error({ message: 'Failed to create categories table', error: err.message });
          return;
        }
        const categories = [
          { name: 'Electronics', slug: 'electronics' },
          { name: 'Books', slug: 'books' },
          { name: 'Clothing', slug: 'clothing' },
          { name: 'Home & Kitchen', slug: 'home-kitchen' }
        ];
        const stmt = db.prepare("INSERT OR IGNORE INTO categories (name, slug) VALUES (?, ?)");
        categories.forEach(cat => stmt.run(cat.name, cat.slug));
        stmt.finalize((err) => {
          if (err) {
            logger.error({ message: 'Failed to insert categories', error: err.message });
          }
        });
      });

      // Products table
      db.run(`CREATE TABLE IF NOT EXISTS products (
        product_id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        description TEXT,
        price REAL NOT NULL,
        stock INTEGER NOT NULL,
        image_url TEXT,
        category_id INTEGER,
        FOREIGN KEY (category_id) REFERENCES categories (category_id)
      )`, (err) => {
        if (err) {
          logger.error({ message: 'Failed to create products table', error: err.message });
          return;
        }
        const products = [
          { name: 'Laptop Pro', slug: 'laptop-pro', description: 'A high-performance laptop for professionals.', price: 1499.99, stock: 50, image_url: 'https://via.placeholder.com/300/0000FF/FFFFFF?text=Laptop', category_id: 1 },
          { name: 'Wireless Mouse', slug: 'wireless-mouse', description: 'Ergonomic wireless mouse with long battery life.', price: 49.99, stock: 200, image_url: 'https://via.placeholder.com/300/FF0000/FFFFFF?text=Mouse', category_id: 1 },
          { name: 'The Great Gatsby', slug: 'the-great-gatsby', description: 'A classic novel by F. Scott Fitzgerald.', price: 12.99, stock: 150, image_url: 'https://via.placeholder.com/300/008000/FFFFFF?text=Book', category_id: 2 },
          { name: 'T-Shirt', slug: 't-shirt', description: 'Comfortable 100% cotton t-shirt.', price: 25.00, stock: 300, image_url: 'https://via.placeholder.com/300/FFFF00/000000?text=T-Shirt', category_id: 3 },
          { name: 'Coffee Maker', slug: 'coffee-maker', description: 'Brews up to 12 cups of delicious coffee.', price: 89.99, stock: 75, image_url: 'https://via.placeholder.com/300/808080/FFFFFF?text=Coffee', category_id: 4 }
        ];
        const stmt = db.prepare("INSERT OR IGNORE INTO products (name, slug, description, price, stock, image_url, category_id) VALUES (?, ?, ?, ?, ?, ?, ?)");
        products.forEach(p => stmt.run(p.name, p.slug, p.description, p.price, p.stock, p.image_url, p.category_id));
        stmt.finalize((err) => {
          if (err) {
            logger.error({ message: 'Failed to insert products', error: err.message });
          }
        });
      });

      // Orders table
      db.run(`CREATE TABLE IF NOT EXISTS orders (
        order_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        total_amount REAL NOT NULL,
        shipping_address TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (user_id)
      )`, (err) => {
        if (err) {
          logger.error({ message: 'Failed to create orders table', error: err.message });
        }
      });

      // Order Items table
      db.run(`CREATE TABLE IF NOT EXISTS order_items (
        order_item_id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        product_id INTEGER NOT NULL,
        quantity INTEGER NOT NULL,
        price_at_purchase REAL NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders (order_id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products (product_id)
      )`, (err) => {
        if (err) {
          logger.error({ message: 'Failed to create order_items table', error: err.message });
        }
      });
    });
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      logger.error({ message: 'Error closing database', error: err.message });
    } else {
      logger.info('Database connection closed');
    }
    process.exit(0);
  });
});

module.exports = db;
