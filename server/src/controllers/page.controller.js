import { Page } from '../models/index.js';
import { assertRootSlugAvailable } from '../services/content.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import slugify from '../utils/slugify.js';
import { createCrudController } from './factory.js';

const crud = createCrudController(Page, {
  resource: 'pages',
  searchFields: ['title', 'slug'],
  filterFields: ['status'],
  booleanFilters: ['showInFooter'],
  defaultSort: 'order,title',
  publicFilter: { status: 'published' },
  toggleField: 'showInFooter',
  pathFor: (doc) => (doc?.slug ? `/${doc.slug}` : null),
  beforeSave: async (doc, _req, { isNew }) => {
    if (!doc.slug) doc.slug = slugify(doc.title);
    if (isNew || doc.isModified('slug')) await assertRootSlugAvailable(doc.slug, { excludePageId: doc._id });
  },
});

export const { list, getById, getBySlug, create, update, toggle, remove, bulkRemove } = crud;

/** GET /pages (public) — lightweight list for footer links & sitemap */
export const publicList = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (req.query.footer === 'true') filter.showInFooter = true;
  const pages = await Page.find(filter).select('title slug showInFooter order updatedAt').sort({ order: 1, title: 1 }).lean();
  return ApiResponse.ok(res, pages);
});
