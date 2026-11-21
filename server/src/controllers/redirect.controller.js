import { Redirect } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { normalizePath } from '../utils/helpers.js';
import { createCrudController } from './factory.js';

/** Rejects redirects that would create a loop (A -> B -> ... -> A). */
const assertNoLoop = async (doc) => {
  if (/^https?:\/\//i.test(doc.toPath)) return;
  const from = normalizePath(doc.fromPath);
  let current = normalizePath(doc.toPath);
  const seen = new Set([from]);
  for (let i = 0; i < 10; i += 1) {
    if (seen.has(current)) throw ApiError.badRequest('This redirect would create a redirect loop');
    seen.add(current);
    // eslint-disable-next-line no-await-in-loop
    const next = await Redirect.findOne({ fromPath: current, isActive: true, _id: { $ne: doc._id } }).select('toPath').lean();
    if (!next || /^https?:\/\//i.test(next.toPath)) return;
    current = next.toPath;
  }
};

const crud = createCrudController(Redirect, {
  resource: 'redirects',
  searchFields: ['fromPath', 'toPath', 'note'],
  filterFields: ['type'],
  booleanFilters: ['isActive', 'isAuto'],
  defaultSort: '-createdAt',
  slugField: 'fromPath',
  beforeSave: assertNoLoop,
});

export const { list, getById, create, update, toggle, remove, bulkRemove } = crud;

/** GET /redirects (public) — compact map consumed by Next.js middleware */
export const publicList = asyncHandler(async (_req, res) => {
  const redirects = await Redirect.find({ isActive: true }).select('fromPath toPath type -_id').lean();
  return ApiResponse.ok(res, redirects);
});
