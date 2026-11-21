import { Area } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import slugify from '../utils/slugify.js';
import { analyseArea } from '../utils/contentQuality.js';
import { createCrudController } from './factory.js';

const PUBLIC_FIELDS = 'name slug distanceFromShop travelTime image nearbyLandmarks order updatedAt';

/** Recomputes the cached quality metrics against every other area. */
const beforeSave = async (doc) => {
  if (!doc.slug) doc.slug = slugify(doc.name);
  const others = await Area.find({ _id: { $ne: doc._id } }).select('name slug uniqueContent').lean();
  const a = analyseArea(doc, others);
  doc.quality = { wordCount: a.wordCount, maxSimilarity: a.mostSimilar?.score || 0, similarTo: a.mostSimilar?.name || '' };
};

const crud = createCrudController(Area, {
  resource: 'areas',
  searchFields: ['name', 'slug'],
  defaultSort: 'order,name',
  publicSelect: PUBLIC_FIELDS,
  pathFor: (doc) => (doc?.slug ? `/areas/${doc.slug}` : null),
  beforeSave,
});

export const { list, publicList, getById, create, update, toggle, remove, bulkRemove } = crud;

/** GET /areas/slug/:slug (public) — the area plus a few others for internal linking */
export const getBySlug = asyncHandler(async (req, res) => {
  const area = await Area.findOne({ slug: req.params.slug, isActive: true }).select('-quality').lean();
  if (!area) throw ApiError.notFound('Area not found');
  const others = await Area.find({ _id: { $ne: area._id }, isActive: true }).select('name slug distanceFromShop').sort({ order: 1, name: 1 }).limit(8).lean();
  return ApiResponse.ok(res, { ...area, others });
});

/** POST /admin/areas/analyse — live quality check for the admin editor (unsaved draft). */
export const analyse = asyncHandler(async (req, res) => {
  const { name, uniqueContent, excludeId } = req.body;
  const others = await Area.find(excludeId ? { _id: { $ne: excludeId } } : {}).select('name slug uniqueContent').lean();
  return ApiResponse.ok(res, analyseArea({ name, uniqueContent }, others));
});
