import { cacheGet, cacheSet } from '../services/cache.service.js';

/**
 * Caches successful JSON responses of public GET endpoints.
 * Entries are tagged so admin writes can invalidate them precisely.
 *
 * Usage: router.get('/', cacheResponse('products'), handler)
 */
export const cacheResponse =
  (...tags) =>
  async (req, res, next) => {
    if (req.method !== 'GET') return next();
    const key = `res:${req.originalUrl}`;

    const cached = await cacheGet(key);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json(cached);
    }

    res.set('X-Cache', 'MISS');
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      if (res.statusCode === 200 && body?.success) cacheSet(key, body, tags);
      return originalJson(body);
    };
    return next();
  };

export default cacheResponse;
