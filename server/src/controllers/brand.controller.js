import { Brand, Product } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createCrudController } from './factory.js';

const crud = createCrudController(Brand, {
  resource: 'brands',
  searchFields: ['name', 'slug'],
  booleanFilters: ['isActive', 'isFeatured'],
  defaultSort: 'order,name',
  publicSelect: 'name slug logo isFeatured order updatedAt',
  pathFor: (doc) => (doc?.slug ? `/brands/${doc.slug}` : null),
  beforeDelete: async (docs) => {
    const count = await Product.countDocuments({ brand: { $in: docs.map((d) => d._id) } });
    if (count) throw ApiError.badRequest(`${count} product(s) use this brand. Reassign them first.`);
  },
});

export const { list, publicList, getById, create, update, toggle, remove, bulkRemove } = crud;

/** GET /brands/slug/:slug (public) — brand with active product count */
export const getBySlug = asyncHandler(async (req, res) => {
  const brand = await Brand.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!brand) throw ApiError.notFound('Brand not found');
  const productCount = await Product.countDocuments({ brand: brand._id, isActive: true });
  return ApiResponse.ok(res, { ...brand, productCount });
});
