import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import mongoSanitize from 'express-mongo-sanitize';
import helmet from 'helmet';
import hpp from 'hpp';
import mongoose from 'mongoose';
import morgan from 'morgan';
import env from './config/env.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import routes from './routes/index.js';
import { UPLOAD_ROOT } from './services/storage.service.js';
import { serveFromGridfs } from './services/gridfs.service.js';
import ApiError from './utils/ApiError.js';
import { morganStream } from './utils/logger.js';

const app = express();

app.set('trust proxy', env.TRUST_PROXY);
app.disable('x-powered-by');

// ---------- Security headers ----------
app.use(
  helmet({
    // Images in /uploads are embedded by the Next.js origin
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    // The API serves JSON only; a strict CSP is set by Next.js for HTML pages
    contentSecurityPolicy: false,
  })
);

// ---------- CORS (whitelist) ----------
app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server calls (no Origin header), e.g. Next.js SSR and curl
      if (!origin || env.corsOrigins.includes(origin)) return callback(null, true);
      return callback(new ApiError(403, `Origin ${origin} is not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);

// ---------- Parsing & hardening ----------
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitize()); // strips $ and . operators from body/query/params
app.use(hpp()); // prevents HTTP parameter pollution (?a=1&a=2)

// ---------- Logging ----------
app.use(env.isProd ? morgan('combined', { stream: morganStream, skip: (req) => req.path === '/health' }) : morgan('dev'));

// ---------- Uploaded images ----------
// 1) MongoDB GridFS (UPLOAD_DRIVER=gridfs + migrated files), 2) fallback to files on disk
app.use('/uploads', serveFromGridfs);
app.use(
  '/uploads',
  express.static(UPLOAD_ROOT, {
    maxAge: '365d',
    immutable: true, // filenames contain a random hash, so they never change
    index: false,
    fallthrough: false,
  })
);

// ---------- Health check ----------
app.get('/health', (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res.status(dbUp ? 200 : 503).json({ success: dbUp, message: dbUp ? 'OK' : 'Database unavailable', data: { uptime: process.uptime() } });
});

// ---------- API ----------
app.use('/api/v1', apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
