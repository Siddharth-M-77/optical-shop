import { z } from 'zod';
import { CONTENT_STATUS, GALLERY_CATEGORIES } from '../config/constants.js';
import {
  bool,
  image,
  link,
  nullableObjectId,
  objectId,
  optionalImage,
  optionalText,
  order,
  richText,
  seo,
  slug,
  toUpdateSchema,
  hi,
} from './common.js';

const optionalDate = z.preprocess((v) => (v === '' || v === undefined ? undefined : v === null ? null : new Date(v)), z.date().nullable().optional());

// ---------------- CMS Page ----------------
export const pageSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(150),
  slug,
  excerpt: optionalText(400),
  content: richText().optional(),
  coverImage: optionalImage,
  sections: z
    .array(z.object({ heading: optionalText(200), content: richText(50_000).optional(), image: optionalImage }))
    .max(30)
    .default([]),
  seo,
  hi,
  status: z.enum(CONTENT_STATUS).default('draft'),
  showInFooter: bool.default(false),
  order,
});
export const pageUpdateSchema = toUpdateSchema(pageSchema);

// ---------------- Blog ----------------
export const blogSchema = z.object({
  title: z.string().trim().min(3, 'Title is required').max(200),
  slug,
  coverImage: optionalImage,
  excerpt: optionalText(500),
  content: richText().optional(),
  category: nullableObjectId.optional(),
  tags: z
    .preprocess((v) => (typeof v === 'string' ? v.split(',') : v), z.array(z.string().trim().toLowerCase().min(1).max(40)).max(20))
    .default([]),
  authorName: optionalText(80),
  status: z.enum(CONTENT_STATUS).default('draft'),
  publishedAt: optionalDate,
  isFeatured: bool.default(false),
  seo,
  hi,
});
export const blogUpdateSchema = toUpdateSchema(blogSchema);

export const blogCategorySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  slug,
  description: optionalText(500),
  order,
  seo,
});
export const blogCategoryUpdateSchema = toUpdateSchema(blogCategorySchema);

// ---------------- Testimonial ----------------
export const testimonialSchema = z.object({
  customerName: z.string().trim().min(2, 'Customer name is required').max(100),
  location: optionalText(100),
  photo: optionalImage,
  rating: z.coerce.number().int().min(1).max(5).default(5),
  review: z.string().trim().min(5, 'Review is required').max(1500),
  source: optionalText(50),
  isActive: bool.default(true),
  order,
});
export const testimonialUpdateSchema = toUpdateSchema(testimonialSchema);

// ---------------- FAQ ----------------
export const faqSchema = z.object({
  question: z.string().trim().min(5, 'Question is required').max(300),
  answer: richText(10_000).refine((v) => v.replace(/<[^>]*>/g, '').trim().length > 0, 'Answer is required'),
  category: z.string().trim().toLowerCase().max(50).default('general'),
  order,
  isActive: bool.default(true),
});
export const faqUpdateSchema = toUpdateSchema(faqSchema);

// ---------------- Offer ----------------
const offerBase = z.object({
  title: z.string().trim().min(2, 'Title is required').max(150),
  subtitle: optionalText(300),
  image,
  mobileImage: optionalImage,
  link,
  buttonText: optionalText(40),
  couponCode: optionalText(30),
  startDate: optionalDate,
  endDate: optionalDate,
  isActive: bool.default(true),
  order,
});
const dateRule = (d) => !d.startDate || !d.endDate || d.endDate >= d.startDate;
const dateMsg = { message: 'End date must be after start date', path: ['endDate'] };
export const offerSchema = offerBase.refine(dateRule, dateMsg);
export const offerUpdateSchema = toUpdateSchema(offerBase).refine(dateRule, dateMsg);

// ---------------- Gallery ----------------
export const gallerySchema = z.object({
  image,
  caption: optionalText(200),
  category: z.enum(GALLERY_CATEGORIES).default('store'),
  order,
  isActive: bool.default(true),
});
export const galleryUpdateSchema = toUpdateSchema(gallerySchema);

/** Bulk-create gallery items from several media library images at once. */
export const galleryBulkSchema = z.object({
  items: z.array(gallerySchema).min(1).max(50),
});

// ---------------- Redirect ----------------
const pathOrUrl = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine((v) => v.startsWith('/') || /^https?:\/\//i.test(v), 'Must start with / or be a full URL');

export const redirectSchema = z.object({
  fromPath: z.string().trim().min(2, 'Source path is required').max(500).startsWith('/', 'Source path must start with /'),
  toPath: pathOrUrl,
  type: z.coerce.number().refine((v) => v === 301 || v === 302, 'Type must be 301 or 302').default(301),
  isActive: bool.default(true),
  note: optionalText(200),
});
export const redirectUpdateSchema = toUpdateSchema(redirectSchema);

// ---------------- Media ----------------
export const mediaUpdateSchema = z.object({
  alt: z.string().trim().max(200),
  folder: optionalText(50),
});

// ---------------- Area (local landing page) ----------------
export const areaSchema = z.object({
  name: z.string().trim().min(2, 'Area name is required').max(100),
  slug,
  uniqueContent: richText(100_000).optional(),
  nearbyLandmarks: z
    .preprocess((v) => (typeof v === 'string' ? v.split(',') : v), z.array(z.string().trim().min(1).max(120)).max(30))
    .default([]),
  distanceFromShop: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0).max(100).optional()),
  travelTime: optionalText(60),
  image: optionalImage,
  seo,
  hi,
  order,
  isActive: bool.default(false),
});
export const areaUpdateSchema = toUpdateSchema(areaSchema);

/** Draft content check from the admin editor (before saving). */
export const areaAnalyseSchema = z.object({
  name: z.string().trim().max(100).default(''),
  uniqueContent: z.string().max(200_000).default(''),
  excludeId: z.preprocess((v) => (v === '' || v === 'new' ? undefined : v), objectId.optional()),
});

// ---------------- 404 log ----------------
export const notFoundReportSchema = z.object({
  path: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine((p) => p.startsWith('/') && !p.startsWith('//'), 'Path must start with /'),
  referrer: z.string().trim().max(500).optional().default(''),
});

/** Body for "Create redirect" from the 404 log. */
export const redirectTargetSchema = z.object({ toPath: pathOrUrl });
