import mongoose from 'mongoose';
import { FRAME_MATERIALS, FRAME_SHAPES, FRAME_TYPES, GENDERS } from '../config/constants.js';
import { Brand, Category, Enquiry, Product } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/helpers.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';
import { getDescendantIds } from './category.controller.js';
import { createCrudController } from './factory.js';

const LIST_FIELDS =
  'name slug sku brand category gender frameType frameShape frameMaterial price salePrice effectivePrice images colorVariants.name colorVariants.hex stock isFeatured createdAt updatedAt';

const POPULATE = [
  { path: 'brand', select: 'name slug logo' },
  { path: 'category', select: 'name slug parent' },
];

const SORTS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  'price-asc': { effectivePrice: 1 },
  'price-desc': { effectivePrice: -1 },
  'name-asc': { name: 1 },
  'name-desc': { name: -1 },
  featured: { isFeatured: -1, createdAt: -1 },
};

const csv = (value) =>
  String(value || '')
    .split(',')
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);

/** Adds the computed inStock flag to lean documents. */
const withStock = (p) => ({
  ...p,
  inStock: (p.stock || 0) + (p.colorVariants || []).reduce((sum, v) => sum + (v.stock || 0), 0) > 0,
});

export const productPath = (doc) => (doc?.slug ? `/products/${doc.slug}` : null);

const beforeSave = async (doc) => {
  const checks = [Category.exists({ _id: doc.category })];
  if (doc.brand) checks.push(Brand.exists({ _id: doc.brand }));
  const [categoryExists, brandExists = true] = await Promise.all(checks);
  if (!categoryExists) throw ApiError.badRequest('Selected category does not exist');
  if (!brandExists) throw ApiError.badRequest('Selected brand does not exist');
};

const beforeDelete = async (docs) => {
  // Keep enquiry history readable after product deletion (productName snapshot remains)
  await Enquiry.updateMany({ product: { $in: docs.map((d) => d._id) } }, { $set: { product: null } });
};

const crud = createCrudController(Product, {
  resource: 'products',
  searchFields: ['name', 'sku', 'tags'],
  filterFields: ['category', 'brand', 'gender', 'frameShape', 'frameMaterial', 'frameType'],
  booleanFilters: ['isActive', 'isFeatured'],
  defaultSort: '-createdAt',
  populate: POPULATE,
  pathFor: productPath,
  beforeSave,
  beforeDelete,
});

export const { list, getById, create, update, toggle, remove, bulkRemove } = crud;

/**
 * Resolves public filter params (slugs, CSV lists, price range) into a Mongo filter.
 * Category filter includes all subcategories.
 */
const buildPublicFilter = async (q) => {
  const filter = { isActive: true };

  if (q.search) {
    const rx = new RegExp(escapeRegex(q.search.slice(0, 100)), 'i');
    filter.$or = [{ name: rx }, { sku: rx }, { tags: rx }];
  }

  const categorySlugs = csv(q.category);
  if (categorySlugs.length) {
    const cats = await Category.find({ slug: { $in: categorySlugs }, isActive: true }).select('_id').lean();
    filter.category = { $in: await getDescendantIds(cats.map((c) => c._id)) };
  }

  const brandSlugs = csv(q.brand);
  if (brandSlugs.length) {
    const brands = await Brand.find({ slug: { $in: brandSlugs }, isActive: true }).select('_id').lean();
    filter.brand = { $in: brands.map((b) => b._id) };
  }

  const pick = (values, allowed) => values.filter((v) => allowed.includes(v));
  const genders = pick(csv(q.gender), GENDERS);
  // "Men" should also show unisex frames
  if (genders.length) filter.gender = { $in: genders.includes('unisex') ? genders : [...genders, 'unisex'] };
  const shapes = pick(csv(q.frameShape), FRAME_SHAPES);
  if (shapes.length) filter.frameShape = { $in: shapes };
  const materials = pick(csv(q.frameMaterial), FRAME_MATERIALS);
  if (materials.length) filter.frameMaterial = { $in: materials };
  const types = pick(csv(q.frameType), FRAME_TYPES);
  if (types.length) filter.frameType = { $in: types };

  if (q.minPrice !== undefined || q.maxPrice !== undefined) {
    filter.effectivePrice = {};
    if (q.minPrice !== undefined) filter.effectivePrice.$gte = Number(q.minPrice);
    if (q.maxPrice !== undefined) filter.effectivePrice.$lte = Number(q.maxPrice);
  }
  if (q.featured === 'true') filter.isFeatured = true;
  if (q.inStock === 'true') filter.$expr = { $gt: [{ $add: ['$stock', { $sum: '$colorVariants.stock' }] }, 0] };

  return filter;
};

/** GET /products (public) — filters, sorting & pagination via crawlable query params */
export const publicList = asyncHandler(async (req, res) => {
  const q = req.validatedQuery || req.query;
  const filter = await buildPublicFilter(q);
  const { page, limit, skip } = buildListQuery(q, { defaultLimit: 12, maxLimit: 60 });
  const sort = { ...(SORTS[q.sort] || SORTS.newest), _id: -1 };

  const [items, total] = await Promise.all([
    Product.find(filter).select(LIST_FIELDS).populate(POPULATE).sort(sort).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return ApiResponse.ok(res, { items: items.map(withStock), pagination: buildPagination({ page, limit, total }) });
});

/**
 * GET /products/filters (public)
 * Facets for the filter sidebar, scoped to an optional category.
 */
export const filterOptions = asyncHandler(async (req, res) => {
  const match = { isActive: true };
  const categorySlugs = csv(req.query.category);
  if (categorySlugs.length) {
    const cats = await Category.find({ slug: { $in: categorySlugs } }).select('_id').lean();
    match.category = { $in: await getDescendantIds(cats.map((c) => c._id)) };
  }

  const [facets] = await Product.aggregate([
    { $match: match },
    {
      $facet: {
        brands: [{ $match: { brand: { $ne: null } } }, { $group: { _id: '$brand', count: { $sum: 1 } } }],
        genders: [{ $group: { _id: '$gender', count: { $sum: 1 } } }],
        frameShapes: [{ $match: { frameShape: { $ne: null } } }, { $group: { _id: '$frameShape', count: { $sum: 1 } } }],
        frameMaterials: [{ $match: { frameMaterial: { $ne: null } } }, { $group: { _id: '$frameMaterial', count: { $sum: 1 } } }],
        frameTypes: [{ $match: { frameType: { $ne: null } } }, { $group: { _id: '$frameType', count: { $sum: 1 } } }],
        price: [{ $group: { _id: null, min: { $min: '$effectivePrice' }, max: { $max: '$effectivePrice' } } }],
      },
    },
  ]);

  const brandDocs = await Brand.find({ _id: { $in: facets.brands.map((b) => b._id) }, isActive: true })
    .select('name slug')
    .sort({ name: 1 })
    .lean();
  const brandCount = new Map(facets.brands.map((b) => [String(b._id), b.count]));
  const toOptions = (arr) => arr.map((f) => ({ value: f._id, count: f.count })).sort((a, b) => a.value.localeCompare(b.value));

  return ApiResponse.ok(res, {
    brands: brandDocs.map((b) => ({ value: b.slug, label: b.name, count: brandCount.get(String(b._id)) || 0 })),
    genders: toOptions(facets.genders),
    frameShapes: toOptions(facets.frameShapes),
    frameMaterials: toOptions(facets.frameMaterials),
    frameTypes: toOptions(facets.frameTypes),
    price: { min: facets.price[0]?.min ?? 0, max: facets.price[0]?.max ?? 0 },
  });
});

/** GET /products/slug/:slug (public) — product, breadcrumb trail and related products */
export const getBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate([
      { path: 'brand', select: 'name slug logo' },
      { path: 'category', select: 'name slug parent' },
    ])
    .lean();
  if (!product) throw ApiError.notFound('Product not found');

  // Breadcrumb: root category -> subcategory
  const breadcrumb = [];
  if (product.category) {
    breadcrumb.push({ name: product.category.name, slug: product.category.slug });
    if (product.category.parent) {
      const parent = await Category.findById(product.category.parent).select('name slug').lean();
      if (parent) breadcrumb.unshift({ name: parent.name, slug: parent.slug });
    }
  }

  // Related: same category first, then same brand, excluding this product
  const relatedFilter = {
    _id: { $ne: product._id },
    isActive: true,
    $or: [{ category: product.category?._id }, ...(product.brand ? [{ brand: product.brand._id }] : [])],
  };
  const related = await Product.find(relatedFilter).select(LIST_FIELDS).populate(POPULATE).sort({ isFeatured: -1, createdAt: -1 }).limit(8).lean();

  return ApiResponse.ok(res, { ...withStock(product), breadcrumb, related: related.map(withStock) });
});

/** GET /products/meta (public) — allowed enum values for admin forms & filter labels */
export const meta = asyncHandler(async (_req, res) =>
  ApiResponse.ok(res, { genders: GENDERS, frameShapes: FRAME_SHAPES, frameMaterials: FRAME_MATERIALS, frameTypes: FRAME_TYPES })
);

/** POST /admin/products/:id/duplicate — clones a product as an inactive draft */
export const duplicate = asyncHandler(async (req, res) => {
  const source = await Product.findById(req.params.id).lean();
  if (!source) throw ApiError.notFound('Product not found');
  const { _id, slug, sku, createdAt, updatedAt, ...rest } = source;
  const copy = new Product({
    ...rest,
    _id: new mongoose.Types.ObjectId(),
    name: `${source.name} (Copy)`,
    sku: `${sku}-COPY-${Date.now().toString(36).toUpperCase()}`,
    isActive: false,
    isFeatured: false,
  });
  await copy.save();
  return ApiResponse.created(res, copy, 'Product duplicated as inactive draft');
});
