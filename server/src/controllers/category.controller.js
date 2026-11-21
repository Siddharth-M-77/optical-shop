import { Category, Product } from '../models/index.js';
import { assertRootSlugAvailable } from '../services/content.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import slugify from '../utils/slugify.js';
import { createCrudController } from './factory.js';

/** Public URL of a category: "/eyeglasses" or "/eyeglasses/mens-eyeglasses". */
/** Every category (top-level or child) is served at "/:slug" by the website's [slug] route. */
export const categoryPath = async (doc) => (doc?.slug ? `/${doc.slug}` : null);

/** Returns the ids of a category and all of its descendants. */
export const getDescendantIds = async (rootIds) => {
  const all = [...rootIds];
  let frontier = [...rootIds];
  // Category trees are shallow (2–3 levels); iterate breadth-first
  while (frontier.length) {
    // eslint-disable-next-line no-await-in-loop
    const children = await Category.find({ parent: { $in: frontier } }).select('_id').lean();
    frontier = children.map((c) => c._id);
    all.push(...frontier);
  }
  return all;
};

const beforeSave = async (doc, _req, { isNew }) => {
  if (!doc.slug) doc.slug = slugify(doc.name);

  if (doc.parent) {
    const parent = await Category.findById(doc.parent).select('parent').lean();
    if (!parent) throw ApiError.badRequest('Parent category not found');
    // Prevent cycles: the new parent must not be this category or one of its descendants
    if (!isNew) {
      const descendants = await getDescendantIds([doc._id]);
      if (descendants.some((id) => id.equals(doc.parent))) {
        throw ApiError.badRequest('A category cannot be moved under itself or its subcategory');
      }
    }
  }

  // All categories share the flat "/:slug" URL space with CMS pages
  if (isNew || doc.isModified('slug')) {
    await assertRootSlugAvailable(doc.slug, { excludeCategoryId: doc._id });
  }
};

const beforeDelete = async (docs) => {
  const ids = docs.map((d) => d._id);
  const [children, products] = await Promise.all([
    Category.countDocuments({ parent: { $in: ids }, _id: { $nin: ids } }),
    Product.countDocuments({ category: { $in: ids } }),
  ]);
  if (children) throw ApiError.badRequest('Delete or move the subcategories first');
  if (products) throw ApiError.badRequest(`${products} product(s) use this category. Reassign them first.`);
};

/**
 * URLs are flat ("/:slug"), so renaming a parent never changes a child's URL.
 * A category's own slug change is redirected by the factory via pathFor.
 */
const afterSave = async () => {};

const crud = createCrudController(Category, {
  resource: 'categories',
  searchFields: ['name', 'slug'],
  filterFields: ['parent'],
  booleanFilters: ['isActive', 'showInMenu'],
  defaultSort: 'order,name',
  populate: { path: 'parent', select: 'name slug' },
  publicSelect: 'name slug shortDescription image parent order',
  pathFor: categoryPath,
  beforeSave,
  afterSave,
  beforeDelete,
});

export const { list, getById, create, update, toggle, remove, bulkRemove } = crud;

/** Builds a nested tree from a flat list of categories. */
const buildTree = (categories) => {
  const map = new Map(categories.map((c) => [String(c._id), { ...c, children: [] }]));
  const roots = [];
  for (const node of map.values()) {
    const parentId = node.parent ? String(node.parent._id || node.parent) : null;
    if (parentId && map.has(parentId)) map.get(parentId).children.push(node);
    else roots.push(node);
  }
  return roots;
};

/** GET /categories (public) — flat list, or nested with ?tree=true */
export const publicList = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.parent === 'root') filter.parent = null;
  if (req.query.menu === 'true') filter.showInMenu = true;

  const categories = await Category.find(filter)
    .select('name slug shortDescription image parent order showInMenu updatedAt')
    .sort({ order: 1, name: 1 })
    .lean();

  return ApiResponse.ok(res, req.query.tree === 'true' ? buildTree(categories) : categories);
});

/** GET /categories/admin-tree — tree of all categories for the admin parent picker */
export const adminTree = asyncHandler(async (_req, res) => {
  const categories = await Category.find().select('name slug parent order isActive').sort({ order: 1, name: 1 }).lean();
  return ApiResponse.ok(res, buildTree(categories));
});

/**
 * GET /categories/slug/:slug (public)
 * Returns the category with its children, ancestors (for breadcrumbs) and product count.
 */
export const getBySlug = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!category) throw ApiError.notFound('Category not found');

  const ancestors = [];
  let parentId = category.parent;
  while (parentId) {
    // eslint-disable-next-line no-await-in-loop
    const parent = await Category.findOne({ _id: parentId, isActive: true }).select('name slug parent').lean();
    if (!parent) break;
    ancestors.unshift({ _id: parent._id, name: parent.name, slug: parent.slug });
    parentId = parent.parent;
  }

  const [children, descendantIds] = await Promise.all([
    Category.find({ parent: category._id, isActive: true }).select('name slug image shortDescription order').sort({ order: 1 }).lean(),
    getDescendantIds([category._id]),
  ]);
  const productCount = await Product.countDocuments({ category: { $in: descendantIds }, isActive: true });

  return ApiResponse.ok(res, { ...category, ancestors, children, productCount });
});
