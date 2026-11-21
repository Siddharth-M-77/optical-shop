import { createClient } from 'redis';
import env from '../config/env.js';
import logger from '../utils/logger.js';

/**
 * Tag-based response cache for public GET endpoints.
 * Uses Redis when REDIS_URL is set, otherwise an in-process memory store.
 * Admin writes call invalidateTags(['products', ...]) to purge affected entries.
 */

const PREFIX = 'os:';

// ---------- In-memory driver ----------
const memory = {
  store: new Map(), // key -> { value, expiresAt }
  tags: new Map(), // tag -> Set<key>
  maxEntries: 2000,

  async get(key) {
    const hit = this.store.get(key);
    if (!hit) return null;
    if (hit.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return hit.value;
  },

  async set(key, value, ttl, tags) {
    // Simple FIFO eviction to cap memory usage
    if (this.store.size >= this.maxEntries) {
      const oldest = this.store.keys().next().value;
      this.store.delete(oldest);
    }
    this.store.set(key, { value, expiresAt: Date.now() + ttl * 1000 });
    for (const tag of tags) {
      if (!this.tags.has(tag)) this.tags.set(tag, new Set());
      this.tags.get(tag).add(key);
    }
  },

  async invalidateTags(tags) {
    for (const tag of tags) {
      const keys = this.tags.get(tag);
      if (!keys) continue;
      for (const key of keys) this.store.delete(key);
      this.tags.delete(tag);
    }
  },

  async flush() {
    this.store.clear();
    this.tags.clear();
  },
};

// ---------- Redis driver ----------
let redisClient = null;

const redis = {
  async get(key) {
    const raw = await redisClient.get(PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  },

  async set(key, value, ttl, tags) {
    const multi = redisClient.multi();
    multi.set(PREFIX + key, JSON.stringify(value), { EX: ttl });
    for (const tag of tags) {
      multi.sAdd(`${PREFIX}tag:${tag}`, PREFIX + key);
      multi.expire(`${PREFIX}tag:${tag}`, ttl * 2);
    }
    await multi.exec();
  },

  async invalidateTags(tags) {
    for (const tag of tags) {
      const tagKey = `${PREFIX}tag:${tag}`;
      const keys = await redisClient.sMembers(tagKey);
      if (keys.length) await redisClient.del(keys);
      await redisClient.del(tagKey);
    }
  },

  async flush() {
    let cursor = 0;
    do {
      // eslint-disable-next-line no-await-in-loop
      const res = await redisClient.scan(cursor, { MATCH: `${PREFIX}*`, COUNT: 200 });
      cursor = Number(res.cursor);
      // eslint-disable-next-line no-await-in-loop
      if (res.keys.length) await redisClient.del(res.keys);
    } while (cursor !== 0);
  },
};

let driver = memory;

export const initCache = async () => {
  if (!env.REDIS_URL) {
    logger.info('Cache: using in-memory store');
    return;
  }
  try {
    redisClient = createClient({ url: env.REDIS_URL });
    redisClient.on('error', (err) => logger.error(`Redis error: ${err.message}`));
    await redisClient.connect();
    driver = redis;
    logger.info('Cache: connected to Redis');
  } catch (err) {
    logger.warn(`Cache: Redis unavailable (${err.message}), falling back to memory`);
    driver = memory;
  }
};

export const closeCache = async () => {
  if (redisClient?.isOpen) await redisClient.quit();
};

const safe = (fn, fallback = null) =>
  fn().catch((err) => {
    logger.error(`Cache error: ${err.message}`);
    return fallback;
  });

export const cacheGet = (key) => safe(() => driver.get(key));
export const cacheSet = (key, value, tags = [], ttl = env.CACHE_TTL_SECONDS) =>
  ttl > 0 ? safe(() => driver.set(key, value, ttl, tags)) : Promise.resolve();
export const invalidateTags = (tags = []) => safe(() => driver.invalidateTags([...new Set(tags)]));
export const flushCache = () => safe(() => driver.flush());
