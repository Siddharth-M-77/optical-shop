import { getIndexNowKey } from '../services/indexnow.service.js';
import { SEOSettings, SiteSettings } from '../models/index.js';
import { onContentChange } from '../services/content.service.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { interpolateLocation } from '../utils/helpers.js';

// ---------------- Site settings ----------------

/** GET /settings (public) */
export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await SiteSettings.getSingleton();
  return ApiResponse.ok(res, settings.toObject());
});

/** GET /admin/settings */
export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await SiteSettings.getSingleton();
  return ApiResponse.ok(res, settings);
});

/** PUT /admin/settings */
export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await SiteSettings.getSingleton();
  settings.set(req.body);
  await settings.save();
  // Settings appear in the layout (header/footer/JSON-LD) of every page
  onContentChange('settings');
  onContentChange('seo');
  return ApiResponse.ok(res, settings, 'Settings saved');
});

// ---------------- SEO settings ----------------

/**
 * GET /seo (public)
 * Returns SEO settings with {shopName}/{city}/{area} tokens already resolved,
 * plus the raw templates so the frontend can build per-page fallbacks.
 */
export const getPublicSeo = asyncHandler(async (_req, res) => {
  const [seo, site] = await Promise.all([SEOSettings.getSingleton(), SiteSettings.getSingleton()]);
  const data = seo.toObject();
  const resolved = {
    defaultMetaTitle: interpolateLocation(data.defaultMetaTitle, site),
    defaultMetaDescription: interpolateLocation(data.defaultMetaDescription, site),
    titleTemplate: interpolateLocation(data.titleTemplate, site),
  };
  return ApiResponse.ok(res, {
    ...data,
    ...resolved,
    location: { area: site.address?.area, city: site.address?.city, state: site.address?.state },
  });
});

/** GET /admin/seo */
export const getSeo = asyncHandler(async (_req, res) => {
  const seo = await SEOSettings.getSingleton();
  return ApiResponse.ok(res, seo);
});

/** PUT /admin/seo */
export const updateSeo = asyncHandler(async (req, res) => {
  const seo = await SEOSettings.getSingleton();
  seo.set(req.body);
  await seo.save();
  onContentChange('seo');
  return ApiResponse.ok(res, seo, 'SEO settings saved');
});

/** GET /indexnow-key (public) — the key the site serves at /indexnow-key.txt for IndexNow verification */
export const getIndexNowKeyPublic = asyncHandler(async (_req, res) => {
  const { key, enabled } = await getIndexNowKey();
  return ApiResponse.ok(res, { key: enabled ? key : null });
});
