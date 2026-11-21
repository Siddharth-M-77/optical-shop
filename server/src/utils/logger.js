import fs from 'node:fs';
import path from 'node:path';
import winston from 'winston';

const isProd = process.env.NODE_ENV === 'production';
const logDir = path.resolve(process.cwd(), 'logs');

const transports = [
  new winston.transports.Console({
    format: isProd
      ? winston.format.combine(winston.format.timestamp(), winston.format.json())
      : winston.format.combine(
          winston.format.colorize(),
          winston.format.timestamp({ format: 'HH:mm:ss' }),
          winston.format.printf(({ timestamp, level, message, stack }) => `${timestamp} ${level}: ${stack || message}`)
        ),
  }),
];

// In production also persist logs to files
if (isProd) {
  fs.mkdirSync(logDir, { recursive: true });
  transports.push(
    new winston.transports.File({ filename: path.join(logDir, 'error.log'), level: 'error', maxsize: 10 * 1024 * 1024, maxFiles: 5 }),
    new winston.transports.File({ filename: path.join(logDir, 'combined.log'), maxsize: 10 * 1024 * 1024, maxFiles: 5 })
  );
}

const logger = winston.createLogger({
  level: isProd ? 'info' : 'debug',
  format: winston.format.combine(winston.format.errors({ stack: true }), winston.format.timestamp(), winston.format.json()),
  transports,
});

// Stream used by morgan in production
export const morganStream = {
  write: (message) => logger.info(message.trim()),
};

export default logger;
