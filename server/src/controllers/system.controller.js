import { Area, Blog, BlogCategory, Brand, Category, Page, Product, Service } from '../models/index.js';
import { flushCache } from '../services/cache.service.js';
import { revalidateNow } from '../services/revalidate.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /sitemap (public)
 * Every indexable URL source with lastModified, consumed by client/app/sitemap.js.
 * Items flagged seo.noindex are excluded.
 */
export const sitemapData = asyncHandler(async (_req, res) => {
  const indexable = { 'seo.noindex': { $ne: true } };
  const now = new Date();

  const HI = 'hi.title hi.content';
  const [pages, categories, products, brands, services, blogs, blogCategories, areas] = await Promise.all([
    Page.find({ status: 'published', ...indexable }).select(`slug updatedAt ${HI} -_id`).lean(),
    Category.find({ isActive: true, ...indexable }).select(`slug parent updatedAt ${HI}`).lean(),
    Product.find({ isActive: true, ...indexable }).select('slug updatedAt images -_id').lean(),
    Brand.find({ isActive: true, ...indexable }).select('slug updatedAt -_id').lean(),
    Service.find({ isActive: true, ...indexable }).select(`slug updatedAt ${HI} -_id`).lean(),
    Blog.find({ status: 'published', publishedAt: { $lte: now }, ...indexable }).select(`slug updatedAt coverImage ${HI} -_id`).lean(),
    BlogCategory.find(indexable).select('slug updatedAt -_id').lean(),
    Area.find({ isActive: true, ...indexable }).select(`slug updatedAt ${HI} -_id`).lean(),
  ]);

  // A Hindi URL exists only when the translation has both a title and body content
  const hasHi = (d) => !!(d.hi?.title?.trim() && d.hi?.content?.replace(/<[^>]*>/g, '').trim());

  // Categories (including sub-categories) are served flat at "/:slug"
  const categoryPaths = categories.map((c) => ({ path: `/${c.slug}`, updatedAt: c.updatedAt, hi: hasHi(c) }));

  return ApiResponse.ok(res, {
    pages: pages.map((p) => ({ path: `/${p.slug}`, updatedAt: p.updatedAt, hi: hasHi(p) })),
    categories: categoryPaths,
    products: products.map((p) => ({ path: `/products/${p.slug}`, updatedAt: p.updatedAt, images: (p.images || []).slice(0, 3).map((i) => i.url) })),
    brands: brands.map((b) => ({ path: `/brands/${b.slug}`, updatedAt: b.updatedAt })),
    services: services.map((s) => ({ path: `/services/${s.slug}`, updatedAt: s.updatedAt, hi: hasHi(s) })),
    blogs: blogs.map((b) => ({ path: `/blog/${b.slug}`, updatedAt: b.updatedAt, images: b.coverImage ? [b.coverImage.url] : [], hi: hasHi(b) })),
    blogCategories: blogCategories.map((c) => ({ path: `/blog/category/${c.slug}`, updatedAt: c.updatedAt })),
    areas: areas.map((a) => ({ path: `/areas/${a.slug}`, updatedAt: a.updatedAt, hi: hasHi(a) })),
  });
});

/** POST /admin/system/purge-cache — flushes the API cache and revalidates the whole site */
export const purgeCache = asyncHandler(async (_req, res) => {
  await flushCache();
  await revalidateNow({ paths: ['/'], tags: ['all'] });
  return ApiResponse.ok(res, null, 'Cache cleared and site revalidation requested');
});
