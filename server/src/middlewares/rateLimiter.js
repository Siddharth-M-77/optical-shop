import rateLimit from 'express-rate-limit';

const handler = (_req, res, _next, options) =>
  res.status(options.statusCode).json({ success: false, message: options.message, data: null });

/** General API limit per IP. Generous because Next.js SSR fetches come from one server IP. */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3000,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many requests, please try again later.',
  handler,
  // Server-side rendering requests from localhost (Next.js on the same VPS) are not limited
  skip: (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip),
});

/** Brute-force protection for login / password reset. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: 'Too many attempts. Please try again in 15 minutes.',
  handler,
});

/** Spam protection for public forms (appointments, enquiries). */
export const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many submissions. Please call or WhatsApp us instead.',
  handler,
});

/** Light limit for click tracking beacons. */
export const trackingLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: 'Too many requests',
  handler,
});
