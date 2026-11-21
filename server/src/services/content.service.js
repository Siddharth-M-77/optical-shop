import { Category, Page, Redirect } from '../models/index.js';
import { RESERVED_SLUGS } from '../config/constants.js';
import ApiError from '../utils/ApiError.js';
import { invalidateTags } from './cache.service.js';
import { triggerRevalidation } from './revalidate.service.js';
import { queueIndexNow } from './indexnow.service.js';

/**
 * Resources whose data is embedded in the aggregated homepage/menu/sitemap payloads.
 * Changing them must also purge those aggregate caches.
 */
const AGGREGATE_DEPENDENTS = {
  products: ['homepage', 'sitemap'],
  categories: ['homepage', 'menu', 'sitemap', 'products'],
  brands: ['homepage', 'sitemap', 'products'],
  services: ['homepage', 'sitemap'],
  testimonials: ['homepage'],
  faqs: ['homepage'],
  offers: ['homepage'],
  blogs: ['sitemap'],
  'blog-categories': ['blogs', 'sitemap'],
  pages: ['sitemap', 'menu'],
  settings: ['homepage'],
  areas: ['sitemap', 'settings'],
};

/**
 * Called after every admin write. Purges the API cache and asks Next.js to revalidate.
 * @param {string} resource  e.g. "products"
 * @param {string[]} slugs   slugs of affected documents (adds "products:<slug>" tags)
 */
export const onContentChange = (resource, slugs = []) => {
  const entityTags = slugs.filter(Boolean).map((s) => `${resource}:${s}`);
  const tags = [resource, ...entityTags, ...(AGGREGATE_DEPENDENTS[resource] || [])];
  invalidateTags(tags);
  triggerRevalidation({ tags });
  queueIndexNow(resource, slugs);
};

/**
 * When a public URL changes (slug edit), create a 301 from the old URL to the new one,
 * re-point existing redirects at the new URL (no chains) and drop any loop.
 */
export const createAutoRedirect = async (fromPath, toPath) => {
  if (!fromPath || !toPath || fromPath === toPath) return;
  await Redirect.deleteOne({ fromPath: toPath });
  await Redirect.updateMany({ toPath: fromPath }, { $set: { toPath } });
  await Redirect.findOneAndUpdate(
    { fromPath },
    { $set: { toPath, type: 301, isActive: true, isAuto: true, note: 'Auto-created after URL change' } },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  onContentChange('redirects');
};

/**
 * Root-level categories and CMS pages both live at "/:slug".
 * Ensures a slug is not reserved and not used by the other collection.
 */
export const assertRootSlugAvailable = async (slug, { excludeCategoryId, excludePageId } = {}) => {
  if (!slug) return;
  if (RESERVED_SLUGS.includes(slug)) throw ApiError.conflict(`The URL "/${slug}" is reserved by the website`);
  const [category, page] = await Promise.all([
    Category.exists({ slug, parent: null, ...(excludeCategoryId && { _id: { $ne: excludeCategoryId } }) }),
    Page.exists({ slug, ...(excludePageId && { _id: { $ne: excludePageId } }) }),
  ]);
  if (category) throw ApiError.conflict(`The URL "/${slug}" is already used by a category`);
  if (page) throw ApiError.conflict(`The URL "/${slug}" is already used by a page`);
};
