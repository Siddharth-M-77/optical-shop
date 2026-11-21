import { FAQ } from '../models/index.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createCrudController } from './factory.js';

const crud = createCrudController(FAQ, {
  resource: 'faqs',
  searchFields: ['question', 'answer'],
  filterFields: ['category'],
  defaultSort: 'category,order',
  slugField: '_id',
});

export const { list, getById, create, update, toggle, remove, bulkRemove } = crud;

/** GET /faqs (public) — all active FAQs (optionally by ?category=), plus the category list */
export const publicList = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = String(req.query.category).toLowerCase();
  const limit = Math.min(parseInt(req.query.limit, 10) || 200, 200);

  const [items, categories] = await Promise.all([
    FAQ.find(filter).select('question answer category order').sort({ order: 1, createdAt: 1 }).limit(limit).lean(),
    FAQ.distinct('category', { isActive: true }),
  ]);
  return ApiResponse.ok(res, { items, categories: categories.sort() });
});
