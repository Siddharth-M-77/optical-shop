import { Router } from 'express';
import * as appointment from '../controllers/appointment.controller.js';
import * as area from '../controllers/area.controller.js';
import * as blog from '../controllers/blog.controller.js';
import * as brand from '../controllers/brand.controller.js';
import * as category from '../controllers/category.controller.js';
import { getDashboard } from '../controllers/dashboard.controller.js';
import * as enquiry from '../controllers/enquiry.controller.js';
import * as faq from '../controllers/faq.controller.js';
import * as gallery from '../controllers/gallery.controller.js';
import * as homepage from '../controllers/homepage.controller.js';
import * as media from '../controllers/media.controller.js';
import * as notFound from '../controllers/notFound.controller.js';
import * as offer from '../controllers/offer.controller.js';
import * as page from '../controllers/page.controller.js';
import * as product from '../controllers/product.controller.js';
import * as redirect from '../controllers/redirect.controller.js';
import * as service from '../controllers/service.controller.js';
import * as settings from '../controllers/settings.controller.js';
import { purgeCache } from '../controllers/system.controller.js';
import * as testimonial from '../controllers/testimonial.controller.js';
import * as user from '../controllers/user.controller.js';
import { protect } from '../middlewares/auth.js';
import { superadminOnly } from '../middlewares/role.js';
import { uploadMany } from '../middlewares/upload.js';
import validate from '../middlewares/validate.js';
import { createUserSchema, updateUserSchema } from '../validators/auth.validator.js';
import * as catalogV from '../validators/catalog.validator.js';
import { bulkIdsSchema, idParam } from '../validators/common.js';
import * as contentV from '../validators/content.validator.js';
import { homepageReorderSchema, homepageSchema, homepageSectionSchema } from '../validators/homepage.validator.js';
import { APPOINTMENT_STATUS, ENQUIRY_STATUS } from '../config/constants.js';
import { bulkStatusSchema, updateAppointmentSchema, updateEnquirySchema } from '../validators/lead.validator.js';
import { seoSettingsSchema, siteSettingsSchema } from '../validators/settings.validator.js';
import { crudRouter } from './crud.js';

/**
 * Authenticated admin API.
 * - Every route requires a valid session (protect).
 * - Editors manage content & leads; settings, SEO, redirects and users are superadmin-only.
 */
const router = Router();
router.use(protect);

// Never cache admin responses in browsers/proxies
router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

const byId = validate({ params: idParam });

// ---------- Dashboard ----------
router.get('/dashboard', getDashboard);

// ---------- Catalog ----------
router.use(
  '/products',
  crudRouter(product, {
    createSchema: catalogV.productSchema,
    updateSchema: catalogV.productUpdateSchema,
    extend: (r) => r.post('/:id/duplicate', byId, product.duplicate),
  })
);
router.use(
  '/categories',
  crudRouter(category, {
    createSchema: catalogV.categorySchema,
    updateSchema: catalogV.categoryUpdateSchema,
    extend: (r) => r.get('/tree', category.adminTree),
  })
);
router.use('/brands', crudRouter(brand, { createSchema: catalogV.brandSchema, updateSchema: catalogV.brandUpdateSchema }));
router.use('/services', crudRouter(service, { createSchema: catalogV.serviceSchema, updateSchema: catalogV.serviceUpdateSchema }));

// ---------- Local SEO ----------
router.use(
  '/areas',
  crudRouter(area, {
    createSchema: contentV.areaSchema,
    updateSchema: contentV.areaUpdateSchema,
    extend: (r) => r.post('/analyse', validate({ body: contentV.areaAnalyseSchema }), area.analyse),
  })
);

// ---------- 404 log ----------
router.get('/not-found', notFound.listNotFound);
router.post('/not-found/:id/redirect', validate({ params: idParam, body: contentV.redirectTargetSchema }), notFound.redirectNotFound);
router.delete('/not-found/:id', byId, notFound.deleteNotFound);

// ---------- Content ----------
router.use('/pages', crudRouter(page, { createSchema: contentV.pageSchema, updateSchema: contentV.pageUpdateSchema }));
router.use('/blogs', crudRouter(blog, { createSchema: contentV.blogSchema, updateSchema: contentV.blogUpdateSchema }));
router.use(
  '/blog-categories',
  crudRouter(blog.categoryAdmin, { createSchema: contentV.blogCategorySchema, updateSchema: contentV.blogCategoryUpdateSchema })
);
router.use(
  '/testimonials',
  crudRouter(testimonial, { createSchema: contentV.testimonialSchema, updateSchema: contentV.testimonialUpdateSchema })
);
router.use('/faqs', crudRouter(faq, { createSchema: contentV.faqSchema, updateSchema: contentV.faqUpdateSchema }));
router.use('/offers', crudRouter(offer, { createSchema: contentV.offerSchema, updateSchema: contentV.offerUpdateSchema }));
router.use(
  '/gallery',
  crudRouter(gallery, {
    createSchema: contentV.gallerySchema,
    updateSchema: contentV.galleryUpdateSchema,
    extend: (r) => r.post('/bulk', validate({ body: contentV.galleryBulkSchema }), gallery.bulkCreate),
  })
);

// ---------- Homepage builder ----------
router.get('/homepage', homepage.getHomepage);
router.put('/homepage', validate({ body: homepageSchema }), homepage.updateHomepage);
router.patch('/homepage/reorder', validate({ body: homepageReorderSchema }), homepage.reorderHomepage);
router.patch('/homepage/sections/:id', validate({ params: idParam, body: homepageSectionSchema }), homepage.updateSection);

// ---------- Media library ----------
router.get('/media', media.listMedia);
router.get('/media/folders', media.listFolders);
router.post('/media', uploadMany('files', 20), media.uploadMedia);
router.post('/media/bulk-delete', validate({ body: bulkIdsSchema }), media.bulkDeleteMedia);
router.patch('/media/:id', validate({ params: idParam, body: contentV.mediaUpdateSchema }), media.updateMedia);
router.delete('/media/:id', byId, media.deleteMedia);

// ---------- Leads ----------
const appointments = Router();
appointments.get('/', appointment.listAppointments);
appointments.get('/export', appointment.exportAppointments);
appointments.patch('/bulk-status', validate({ body: bulkStatusSchema(APPOINTMENT_STATUS) }), appointment.bulkUpdateStatus);
appointments.post('/bulk-delete', validate({ body: bulkIdsSchema }), appointment.bulkDeleteAppointments);
appointments.get('/:id', byId, appointment.getAppointment);
appointments.patch('/:id', validate({ params: idParam, body: updateAppointmentSchema }), appointment.updateAppointment);
appointments.delete('/:id', byId, appointment.deleteAppointment);
router.use('/appointments', appointments);

const enquiries = Router();
enquiries.get('/', enquiry.listEnquiries);
enquiries.get('/export', enquiry.exportEnquiries);
enquiries.patch('/bulk-status', validate({ body: bulkStatusSchema(ENQUIRY_STATUS) }), enquiry.bulkUpdateStatus);
enquiries.post('/bulk-delete', validate({ body: bulkIdsSchema }), enquiry.bulkDeleteEnquiries);
enquiries.get('/:id', byId, enquiry.getEnquiry);
enquiries.patch('/:id', validate({ params: idParam, body: updateEnquirySchema }), enquiry.updateEnquiry);
enquiries.delete('/:id', byId, enquiry.deleteEnquiry);
router.use('/enquiries', enquiries);

// ---------- Superadmin only ----------
router.get('/settings', superadminOnly, settings.getSettings);
router.put('/settings', superadminOnly, validate({ body: siteSettingsSchema }), settings.updateSettings);
router.get('/seo', superadminOnly, settings.getSeo);
router.put('/seo', superadminOnly, validate({ body: seoSettingsSchema }), settings.updateSeo);
router.use(
  '/redirects',
  superadminOnly,
  crudRouter(redirect, { createSchema: contentV.redirectSchema, updateSchema: contentV.redirectUpdateSchema })
);
router.post('/system/purge-cache', superadminOnly, purgeCache);

const users = Router();
users.get('/', user.listUsers);
users.post('/', validate({ body: createUserSchema }), user.createUser);
users.get('/:id', byId, user.getUser);
users.patch('/:id', validate({ params: idParam, body: updateUserSchema }), user.updateUser);
users.delete('/:id', byId, user.deleteUser);
router.use('/users', superadminOnly, users);

export default router;
