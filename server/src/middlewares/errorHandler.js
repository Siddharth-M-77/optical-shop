import mongoose from 'mongoose';
import multer from 'multer';
import { ZodError } from 'zod';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

/** 404 for unmatched routes. */
export const notFound = (req, _res, next) => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

/** Maps known library errors to ApiError instances. */
const normalizeError = (err) => {
  if (err instanceof ApiError) return err;

  if (err instanceof ZodError) {
    const errors = err.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return new ApiError(422, errors[0]?.message || 'Validation failed', errors);
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(422, errors[0]?.message || 'Validation failed', errors);
  }

  if (err instanceof mongoose.Error.CastError) {
    return new ApiError(400, `Invalid value for ${err.path}`);
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0] || 'field';
    return new ApiError(409, `A record with this ${field} already exists`, [{ field, message: 'Already exists' }]);
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? `File too large (max ${env.MAX_UPLOAD_MB}MB)` : err.code === 'LIMIT_FILE_COUNT' ? 'Too many files' : err.message;
    return new ApiError(400, message);
  }

  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return new ApiError(401, 'Invalid or expired token');
  }

  if (err?.type === 'entity.parse.failed') return new ApiError(400, 'Malformed JSON body');
  if (err?.type === 'entity.too.large') return new ApiError(413, 'Request body too large');

  const wrapped = new ApiError(err?.statusCode || 500, err?.message || 'Internal server error');
  wrapped.isOperational = false;
  wrapped.stack = err?.stack;
  return wrapped;
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, _next) => {
  const error = normalizeError(err);
  const status = error.statusCode || 500;

  if (status >= 500) logger.error(`${req.method} ${req.originalUrl} -> ${error.stack || error.message}`);
  else if (env.isDev) logger.debug(`${req.method} ${req.originalUrl} -> ${status} ${error.message}`);

  res.status(status).json({
    success: false,
    // Never leak internals for unexpected errors in production
    message: status >= 500 && env.isProd ? 'Something went wrong. Please try again later.' : error.message,
    data: null,
    ...(error.errors && { errors: error.errors }),
    ...(env.isDev && status >= 500 && { stack: error.stack }),
  });
};
