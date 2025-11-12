const config = require('../config');

// Simple logger utility
class Logger {
  constructor() {
    this.isDevelopment = config.env === 'development';
  }

  formatMessage(level, message) {
    const timestamp = new Date().toISOString();
    return `[${timestamp}] [${level.toUpperCase()}] ${
      typeof message === 'object' ? JSON.stringify(message, null, 2) : message
    }`;
  }

  log(level, message) {
    const formattedMessage = this.formatMessage(level, message);

    switch (level) {
      case 'error':
        console.error(formattedMessage);
        break;
      case 'warn':
        console.warn(formattedMessage);
        break;
      case 'info':
        console.info(formattedMessage);
        break;
      case 'debug':
        if (this.isDevelopment) {
          console.debug(formattedMessage);
        }
        break;
      default:
        console.log(formattedMessage);
    }
  }

  error(message) {
    this.log('error', message);
  }

  warn(message) {
    this.log('warn', message);
  }

  info(message) {
    this.log('info', message);
  }

  debug(message) {
    this.log('debug', message);
  }
}

module.exports = new Logger();
