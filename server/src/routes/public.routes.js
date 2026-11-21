import { Router } from 'express';
import { createAppointment } from '../controllers/appointment.controller.js';
import * as area from '../controllers/area.controller.js';
import * as blog from '../controllers/blog.controller.js';
import * as brand from '../controllers/brand.controller.js';
import * as category from '../controllers/category.controller.js';
import { createEnquiry } from '../controllers/enquiry.controller.js';
import * as faq from '../controllers/faq.controller.js';
import { reportNotFound } from '../controllers/notFound.controller.js';
import * as gallery from '../controllers/gallery.controller.js';
import { getPublicHomepage } from '../controllers/homepage.controller.js';
import * as offer from '../controllers/offer.controller.js';
import * as page from '../controllers/page.controller.js';
import * as product from '../controllers/product.controller.js';
import * as redirect from '../controllers/redirect.controller.js';
import * as service from '../controllers/service.controller.js';
import { getIndexNowKeyPublic, getPublicSeo, getPublicSettings } from '../controllers/settings.controller.js';
import { sitemapData } from '../controllers/system.controller.js';
import * as testimonial from '../controllers/testimonial.controller.js';
import { cacheResponse } from '../middlewares/cache.js';
import { formLimiter, trackingLimiter } from '../middlewares/rateLimiter.js';
import validate from '../middlewares/validate.js';
import { productQuerySchema } from '../validators/catalog.validator.js';
import { slugParam } from '../validators/common.js';
import { createAppointmentSchema, createEnquirySchema } from '../validators/lead.validator.js';
import { notFoundReportSchema } from '../validators/content.validator.js';

/**
 * Public, read-only endpoints used by the Next.js site (SSR/ISR) plus the two public forms.
 * All GET responses are cached and tagged; admin writes purge the relevant tags.
 */
const router = Router();
const bySlug = validate({ params: slugParam });

// Site-wide
router.get('/settings', cacheResponse('settings'), getPublicSettings);
router.get('/seo', cacheResponse('seo', 'settings'), getPublicSeo);
router.get('/homepage', cacheResponse('homepage'), getPublicHomepage);
router.get('/redirects', cacheResponse('redirects'), redirect.publicList);
router.get('/sitemap', cacheResponse('sitemap'), sitemapData);
router.get('/indexnow-key', getIndexNowKeyPublic);

// Catalog
router.get('/categories', cacheResponse('categories', 'menu'), category.publicList);
router.get('/categories/slug/:slug', bySlug, cacheResponse('categories'), category.getBySlug);
router.get('/products', validate({ query: productQuerySchema }), cacheResponse('products'), product.publicList);
router.get('/products/filters', cacheResponse('products'), product.filterOptions);
router.get('/products/meta', cacheResponse('products'), product.meta);
router.get('/products/slug/:slug', bySlug, cacheResponse('products'), product.getBySlug);
router.get('/brands', cacheResponse('brands'), brand.publicList);
router.get('/brands/slug/:slug', bySlug, cacheResponse('brands'), brand.getBySlug);
router.get('/services', cacheResponse('services'), service.publicList);
router.get('/services/slug/:slug', bySlug, cacheResponse('services'), service.getBySlug);

// Content
router.get('/pages', cacheResponse('pages'), page.publicList);
router.get('/pages/slug/:slug', bySlug, cacheResponse('pages'), page.getBySlug);
router.get('/blogs', cacheResponse('blogs'), blog.publicList);
router.get('/blogs/tags', cacheResponse('blogs'), blog.tags);
router.get('/blogs/slug/:slug', bySlug, cacheResponse('blogs'), blog.getBySlug);
router.get('/blog-categories', cacheResponse('blog-categories', 'blogs'), blog.publicCategories);
router.get('/blog-categories/slug/:slug', bySlug, cacheResponse('blog-categories'), blog.publicCategoryBySlug);
router.get('/testimonials', cacheResponse('testimonials'), testimonial.publicList);
router.get('/faqs', cacheResponse('faqs'), faq.publicList);
router.get('/offers', cacheResponse('offers'), offer.publicList);
router.get('/gallery', cacheResponse('gallery'), gallery.publicList);
router.get('/areas', cacheResponse('areas'), area.publicList);
router.get('/areas/slug/:slug', bySlug, cacheResponse('areas'), area.getBySlug);

// 404 tracking (beacon from the site's not-found page)
router.post('/404', trackingLimiter, validate({ body: notFoundReportSchema }), reportNotFound);

router.post('/appointments', formLimiter, validate({ body: createAppointmentSchema }), createAppointment);
router.post(
  '/enquiries',
  (req, res, next) => (['whatsapp-click', 'call-click'].includes(req.body?.source) ? trackingLimiter : formLimiter)(req, res, next),
  validate({ body: createEnquirySchema }),
  createEnquiry
);

export default router;
