require('dotenv').config();

const config = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,

  database: {
    path: process.env.DB_PATH || './database.db',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret-key-change-this',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  },

  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  },

  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 12,
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 900000, // 15 minutes
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
};

// Validation
if (config.env === 'production' && config.jwt.secret === 'fallback-secret-key-change-this') {
  console.error('FATAL ERROR: JWT_SECRET is not set in production environment');
  process.exit(1);
}

module.exports = config;
