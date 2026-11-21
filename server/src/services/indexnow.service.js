import crypto from 'crypto';
import env from '../config/env.js';
import { SEOSettings } from '../models/index.js';
import logger from '../utils/logger.js';

/**
 * IndexNow: tells Bing, Yandex, Seznam, Naver… about new/changed URLs right after publishing.
 * (Google retired its sitemap "ping" endpoint in 2023 and does not use IndexNow — for Google,
 * submit /sitemap.xml once in Search Console; it re-reads it automatically.)
 *
 * URLs are batched for 10s so a bulk edit sends one request.
 */

const PATH_FOR = {
  products: (s) => `/products/${s}`,
  categories: (s) => `/${s}`,
  pages: (s) => `/${s}`,
  services: (s) => `/services/${s}`,
  blogs: (s) => `/blog/${s}`,
  brands: (s) => `/brands/${s}`,
  areas: (s) => `/areas/${s}`,
};

const queue = new Set();
let timer = null;

const isPublicHost = (url) => {
  try {
    const { hostname } = new URL(url);
    return !/^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|::1)/.test(hostname) && hostname.includes('.');
  } catch {
    return false;
  }
};

/** Returns (and persists on first use) the site's IndexNow key. */
export const getIndexNowKey = async () => {
  const raw = await SEOSettings.findOne({ key: 'seo' }).select('indexNowKey indexNowEnabled').lean();
  if (raw?.indexNowKey) return { key: raw.indexNowKey, enabled: raw.indexNowEnabled !== false };
  const key = crypto.randomBytes(16).toString('hex');
  await SEOSettings.updateOne({ key: 'seo' }, { $set: { indexNowKey: key } }, { upsert: true });
  return { key, enabled: raw?.indexNowEnabled !== false };
};

const flush = async () => {
  timer = null;
  const site = env.CLIENT_URL.replace(/\/$/, '');
  const urls = [...queue].map((p) => `${site}${p}`);
  queue.clear();
  if (!urls.length) return;
  if (!isPublicHost(site)) {
    logger.debug(`IndexNow skipped (non-public site URL ${site}): ${urls.length} URL(s)`);
    return;
  }
  try {
    const { key, enabled } = await getIndexNowKey();
    if (!enabled || !key) return;
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/indexnow-key.txt`, urlList: urls.slice(0, 10_000) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (![200, 202].includes(res.status)) throw new Error(`HTTP ${res.status}`);
    logger.info(`IndexNow: submitted ${urls.length} URL(s)`);
  } catch (err) {
    logger.warn(`IndexNow submission failed: ${err.message}`);
  }
};

/** Queue URLs for an admin write on `resource` with the given slugs. */
export const queueIndexNow = (resource, slugs = []) => {
  const toPath = PATH_FOR[resource];
  if (!toPath) return;
  slugs.filter(Boolean).forEach((s) => queue.add(toPath(s)));
  queue.add('/sitemap.xml');
  if (!timer) timer = setTimeout(flush, 10_000);
};
