import { Blog, BlogCategory } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/helpers.js';
import { buildListQuery, buildPagination } from '../utils/queryBuilder.js';
import { createCrudController } from './factory.js';

const PUBLIC_LIST_FIELDS = 'title slug coverImage excerpt category tags authorName author readingTime publishedAt isFeatured updatedAt';
const POPULATE = [
  { path: 'category', select: 'name slug' },
  { path: 'author', select: 'name avatar' },
];

/** Published and not scheduled in the future. */
const publishedFilter = () => ({ status: 'published', publishedAt: { $lte: new Date() } });

// ---------------- Blog posts ----------------

const blogCrud = createCrudController(Blog, {
  resource: 'blogs',
  searchFields: ['title', 'slug', 'tags'],
  filterFields: ['status', 'category'],
  booleanFilters: ['isFeatured'],
  defaultSort: '-createdAt',
  populate: POPULATE,
  publicFilter: publishedFilter,
  toggleField: 'isFeatured',
  pathFor: (doc) => (doc?.slug ? `/blog/${doc.slug}` : null),
  beforeSave: async (doc, req, { isNew }) => {
    if (isNew && !doc.author) doc.author = req.user._id;
    if (doc.category && !(await BlogCategory.exists({ _id: doc.category }))) {
      throw ApiError.badRequest('Selected blog category does not exist');
    }
  },
});

export const { list, getById, create, update, toggle, remove, bulkRemove } = blogCrud;

/** GET /blogs (public) — ?category=<slug>&tag=<tag>&search=&page= */
export const publicList = asyncHandler(async (req, res) => {
  const filter = publishedFilter();
  if (req.query.category) {
    const category = await BlogCategory.findOne({ slug: String(req.query.category) }).select('_id').lean();
    if (!category) return ApiResponse.ok(res, { items: [], pagination: buildPagination({ page: 1, limit: 9, total: 0 }) });
    filter.category = category._id;
  }
  if (req.query.tag) filter.tags = String(req.query.tag).toLowerCase();
  if (req.query.featured === 'true') filter.isFeatured = true;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(String(req.query.search).slice(0, 100)), 'i');
    filter.$or = [{ title: rx }, { excerpt: rx }, { tags: rx }];
  }

  const { page, limit, skip } = buildListQuery(req.query, { defaultLimit: 9, maxLimit: 50 });
  const [items, total] = await Promise.all([
    Blog.find(filter).select(PUBLIC_LIST_FIELDS).populate(POPULATE).sort({ publishedAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Blog.countDocuments(filter),
  ]);
  return ApiResponse.ok(res, { items, pagination: buildPagination({ page, limit, total }) });
});

/** GET /blogs/slug/:slug (public) — post with related posts and prev/next links */
export const getBySlug = asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug, ...publishedFilter() }).populate(POPULATE).lean();
  if (!blog) throw ApiError.notFound('Post not found');

  const relatedFilter = {
    ...publishedFilter(),
    _id: { $ne: blog._id },
    $or: [...(blog.category ? [{ category: blog.category._id }] : []), ...(blog.tags?.length ? [{ tags: { $in: blog.tags } }] : [])],
  };
  if (!relatedFilter.$or.length) delete relatedFilter.$or;

  const [related, prev, next] = await Promise.all([
    Blog.find(relatedFilter).select(PUBLIC_LIST_FIELDS).populate(POPULATE).sort({ publishedAt: -1 }).limit(3).lean(),
    Blog.findOne({ ...publishedFilter(), publishedAt: { $lt: blog.publishedAt } }).select('title slug').sort({ publishedAt: -1 }).lean(),
    Blog.findOne({ status: 'published', publishedAt: { $gt: blog.publishedAt, $lte: new Date() } }).select('title slug').sort({ publishedAt: 1 }).lean(),
  ]);

  return ApiResponse.ok(res, { ...blog, related, prev, next });
});

/** GET /blogs/tags (public) — tag cloud with counts */
export const tags = asyncHandler(async (_req, res) => {
  const result = await Blog.aggregate([
    { $match: publishedFilter() },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 50 },
  ]);
  return ApiResponse.ok(res, result.map((t) => ({ tag: t._id, count: t.count })));
});

// ---------------- Blog categories ----------------

const categoryCrud = createCrudController(BlogCategory, {
  resource: 'blog-categories',
  searchFields: ['name', 'slug'],
  booleanFilters: [],
  defaultSort: 'order,name',
  publicFilter: {},
  pathFor: (doc) => (doc?.slug ? `/blog/category/${doc.slug}` : null),
  beforeDelete: async (docs) => {
    // Posts become uncategorised instead of blocking deletion
    await Blog.updateMany({ category: { $in: docs.map((d) => d._id) } }, { $set: { category: null } });
  },
});

export const categoryAdmin = {
  list: categoryCrud.list,
  getById: categoryCrud.getById,
  create: categoryCrud.create,
  update: categoryCrud.update,
  remove: categoryCrud.remove,
  bulkRemove: categoryCrud.bulkRemove,
};

/** GET /blog-categories (public) — with published post counts */
export const publicCategories = asyncHandler(async (_req, res) => {
  const [categories, counts] = await Promise.all([
    BlogCategory.find().select('name slug description order updatedAt').sort({ order: 1, name: 1 }).lean(),
    Blog.aggregate([{ $match: publishedFilter() }, { $group: { _id: '$category', count: { $sum: 1 } } }]),
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  return ApiResponse.ok(
    res,
    categories.map((c) => ({ ...c, postCount: countMap.get(String(c._id)) || 0 }))
  );
});

/** GET /blog-categories/slug/:slug (public) */
export const publicCategoryBySlug = categoryCrud.getBySlug;
