import env from '../config/env.js';
import logger from '../utils/logger.js';

/**
 * Calls the Next.js on-demand revalidation webhook (client/app/api/revalidate).
 * Calls are debounced: tags/paths collected within 400ms are sent in one request,
 * so a bulk delete of 50 products triggers a single revalidation.
 */

const pending = { tags: new Set(), paths: new Set() };
let timer = null;

const flush = async () => {
  timer = null;
  const tags = [...pending.tags];
  const paths = [...pending.paths];
  pending.tags.clear();
  pending.paths.clear();
  if (!tags.length && !paths.length) return;

  try {
    const res = await fetch(env.revalidateUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': env.REVALIDATE_SECRET },
      body: JSON.stringify({ tags, paths }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    logger.debug(`Revalidated tags=[${tags.join(', ')}] paths=[${paths.join(', ')}]`);
  } catch (err) {
    // The frontend may be offline in development; content still refreshes via time-based ISR
    logger.warn(`Revalidation failed (${err.message}) for tags=[${tags.join(', ')}]`);
  }
};

export const triggerRevalidation = ({ tags = [], paths = [] } = {}) => {
  tags.filter(Boolean).forEach((t) => pending.tags.add(t));
  paths.filter(Boolean).forEach((p) => pending.paths.add(p));
  if (!timer) timer = setTimeout(flush, 400);
};

/** Immediate revalidation (used by the manual "Purge cache" admin action). */
export const revalidateNow = async ({ tags = [], paths = [] } = {}) => {
  triggerRevalidation({ tags, paths });
  clearTimeout(timer);
  await flush();
};
