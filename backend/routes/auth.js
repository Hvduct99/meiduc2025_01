// Authentication routes
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();

// User Registration
router.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  const db = req.app.locals.db;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Please provide name, email, and password' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, hashedPassword, 'customer'], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed: users.email')) {
        return res.status(409).json({ error: 'Email already exists' });
      }
      return res.status(500).json({ error: err.message });
    }
    
    const userId = this.lastID;
    const token = jwt.sign({ userId: userId, role: 'customer' }, 'secret_key', { expiresIn: '1h' });
    res.status(201).json({ 
        token, 
        user: { 
            user_id: userId, 
            name: name, 
            email: email, 
            role: 'customer' 
        } 
    });
  });
});

// User and Admin login
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const db = req.app.locals.db;

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });

      const token = jwt.sign({ userId: user.user_id, role: user.role }, 'secret_key', { expiresIn: '1h' });
      res.json({ token, user: { user_id: user.user_id, name: user.name, email: user.email, role: user.role } });
    });
  });
});

// Middleware to verify JWT
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(403).json({ error: 'No token provided' });

  jwt.verify(token, 'secret_key', (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.userId;
    req.role = decoded.role;
    next();
  });
};

// Verify admin role
const verifyAdmin = (req, res, next) => {
  if (req.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
};

module.exports = { router, verifyToken, verifyAdmin };