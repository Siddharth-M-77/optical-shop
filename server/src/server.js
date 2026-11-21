 import app from './app.js';
import env from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { closeCache, initCache } from './services/cache.service.js';
import logger from './utils/logger.js';

let server;

const start = async () => {
  try {
    await connectDB();
    await initCache();
    server = app.listen(env.PORT, () => logger.info(`API listening on http://localhost:${env.PORT} (${env.NODE_ENV})`));
  } catch (err) {
    logger.error(`Startup failed: ${err.message}`);
    process.exit(1);
  }
};

/** Graceful shutdown: stop accepting requests, then close DB and cache connections. */
const shutdown = (signal) => {
  logger.info(`${signal} received, shutting down...`);
  const forceExit = setTimeout(() => process.exit(1), 10000).unref();
  const close = async () => {
    await Promise.allSettled([disconnectDB(), closeCache()]);
    clearTimeout(forceExit);
    process.exit(0);
  };
  if (server) server.close(close);
  else close();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('unhandledRejection', (reason) => logger.error(`Unhandled rejection: ${reason?.stack || reason}`));
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught exception: ${err.stack || err.message}`);
  process.exit(1);
});

start();
