import { NotFoundLog, Redirect } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';
import { onContentChange } from '../services/content.service.js';

// Paths that are noise, not broken links worth redirecting
const IGNORE = /^\/(_next|api|uploads|admin)(\/|$)|\.(php|env|git|asp|aspx|jsp|cgi|xml|txt|ico|map)$|wp-(admin|login|content|includes)/i;

/** POST /404 (public, rate-limited) — called by the site's not-found page */
export const reportNotFound = asyncHandler(async (req, res) => {
  const path = req.body.path.split('#')[0].slice(0, 500);
  if (IGNORE.test(path)) return ApiResponse.ok(res, null, 'Ignored');
  const ua = String(req.get('user-agent') || '').slice(0, 300);
  await NotFoundLog.updateOne(
    { path },
    {
      $inc: { hits: 1 },
      $set: { lastSeen: new Date(), lastReferrer: req.body.referrer || '', lastUserAgent: ua },
      $setOnInsert: { firstSeen: new Date(), resolved: false },
    },
    { upsert: true }
  );
  return ApiResponse.ok(res, null, 'Logged');
});

/** GET /admin/not-found — most-hit broken URLs first; flags ones already redirected */
export const listNotFound = asyncHandler(async (req, res) => {
  const { filter, page, limit, skip } = buildListQuery(req.query, { searchFields: ['path'], defaultLimit: 50 });
  if (req.query.resolved === 'true') filter.resolved = true;
  else if (req.query.resolved !== 'all') filter.resolved = false;
  const [items, total] = await Promise.all([
    NotFoundLog.find(filter).sort({ hits: -1, lastSeen: -1 }).skip(skip).limit(limit).lean(),
    NotFoundLog.countDocuments(filter),
  ]);
  // Mark rows that gained a redirect since they were logged
  const redirected = new Set((await Redirect.find({ fromPath: { $in: items.map((i) => i.path) } }).select('fromPath').lean()).map((r) => r.fromPath));
  return ApiResponse.ok(res, {
    items: items.map((i) => ({ ...i, hasRedirect: redirected.has(i.path) })),
    pagination: buildPagination({ page, limit, total }),
  });
});

/** POST /admin/not-found/:id/redirect { toPath } — creates a 301 and marks the row resolved */
export const redirectNotFound = asyncHandler(async (req, res) => {
  const log = await NotFoundLog.findById(req.params.id);
  if (!log) throw ApiError.notFound();
  const toPath = req.body.toPath;
  if (toPath === log.path) throw ApiError.badRequest('A URL cannot redirect to itself');
  await Redirect.findOneAndUpdate(
    { fromPath: log.path },
    { $set: { toPath, type: 301, isActive: true, note: 'Created from 404 log' } },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  log.resolved = true;
  await log.save();
  onContentChange('redirects');
  return ApiResponse.ok(res, log, `Redirect created: ${log.path} → ${toPath}`);
});

/** DELETE /admin/not-found/:id — dismiss a row (e.g. bot noise) */
export const deleteNotFound = asyncHandler(async (req, res) => {
  const log = await NotFoundLog.findByIdAndDelete(req.params.id);
  if (!log) throw ApiError.notFound();
  return ApiResponse.ok(res, { id: log._id }, 'Removed');
});
