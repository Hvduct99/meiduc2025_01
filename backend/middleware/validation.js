const validator = require('validator');

// Email validation
const validateEmail = (email) => {
  if (!email || !validator.isEmail(email)) {
    return 'Invalid email address';
  }
  return null;
};

// Password validation
const validatePassword = (password) => {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/(?=.*[a-z])/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/(?=.*[A-Z])/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/(?=.*\d)/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
};

// Name validation
const validateName = (name) => {
  if (!name || name.trim().length < 2) {
    return 'Name must be at least 2 characters long';
  }
  if (name.length > 100) {
    return 'Name must not exceed 100 characters';
  }
  return null;
};

// Sanitize input
const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return validator.escape(validator.trim(input));
  }
  return input;
};

// Registration validation middleware
const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;
  const errors = {};

  const nameError = validateName(name);
  if (nameError) errors.name = nameError;

  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;

  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    });
  }

  // Sanitize inputs
  req.body.name = sanitizeInput(name);
  req.body.email = sanitizeInput(email);

  next();
};

// Login validation middleware
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = {};

  if (!email) {
    errors.email = 'Email is required';
  }
  if (!password) {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    });
  }

  req.body.email = sanitizeInput(email);
  next();
};

// Order validation middleware
const validateOrder = (req, res, next) => {
  const { shippingAddress, cartItems } = req.body;
  const errors = {};

  if (!shippingAddress || shippingAddress.trim().length < 10) {
    errors.shippingAddress = 'Shipping address must be at least 10 characters';
  }

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    errors.cartItems = 'Cart must contain at least one item';
  } else {
    // Validate each cart item
    const invalidItems = cartItems.filter(item =>
      !item.product_id ||
      !item.price ||
      !item.quantity ||
      item.quantity <= 0 ||
      item.price <= 0
    );
    if (invalidItems.length > 0) {
      errors.cartItems = 'Invalid cart items detected';
    }
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    });
  }

  req.body.shippingAddress = sanitizeInput(shippingAddress);
  next();
};

// User update validation
const validateUserUpdate = (req, res, next) => {
  const { name, email, phone, role } = req.body;
  const errors = {};

  if (name) {
    const nameError = validateName(name);
    if (nameError) errors.name = nameError;
  }

  if (email) {
    const emailError = validateEmail(email);
    if (emailError) errors.email = emailError;
  }

  if (phone && !validator.isMobilePhone(phone, 'any')) {
    errors.phone = 'Invalid phone number';
  }

  if (role && !['customer', 'admin'].includes(role)) {
    errors.role = 'Invalid role. Must be customer or admin';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    });
  }

  // Sanitize inputs
  if (name) req.body.name = sanitizeInput(name);
  if (email) req.body.email = sanitizeInput(email);
  if (phone) req.body.phone = sanitizeInput(phone);

  next();
};

// Order status validation
const validateOrderStatus = (req, res, next) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  if (!status || !validStatuses.includes(status.toLowerCase())) {
    return res.status(400).json({
      error: 'Invalid status',
      details: { status: `Status must be one of: ${validStatuses.join(', ')}` }
    });
  }

  req.body.status = status.toLowerCase();
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateOrder,
  validateUserUpdate,
  validateOrderStatus,
  sanitizeInput,
};
