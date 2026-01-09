const winston = require('winston');

const logger = winston.createLogger({
  defaultMeta: { service: 'api-gateway' },

  transports: [
    // Info Logs
    new winston.transports.File({
      filename: 'combiner.log',
      level: 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),

    // Error Logs
    new winston.transports.File({
      filename: 'error.log',
      level: 'error',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
      )
    }),

    // Console Logs (colorize allowed here)
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

module.exports = logger;
