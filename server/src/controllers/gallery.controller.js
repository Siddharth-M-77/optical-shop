import { Gallery } from '../models/index.js';
import { onContentChange } from '../services/content.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createCrudController } from './factory.js';

const crud = createCrudController(Gallery, {
  resource: 'gallery',
  searchFields: ['caption', 'image.alt'],
  filterFields: ['category'],
  defaultSort: 'order,-createdAt',
  slugField: '_id',
});

export const { list, getById, create, update, toggle, remove, bulkRemove } = crud;

/** GET /gallery (public) — ?category=store|products|events */
export const publicList = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.category = String(req.query.category);
  const items = await Gallery.find(filter).select('image caption category order').sort({ order: 1, createdAt: -1 }).limit(200).lean();
  return ApiResponse.ok(res, items);
});

/** POST /admin/gallery/bulk — add many images from the media library at once */
export const bulkCreate = asyncHandler(async (req, res) => {
  const items = await Gallery.insertMany(req.body.items);
  onContentChange('gallery');
  return ApiResponse.created(res, items, `${items.length} image(s) added`);
});
