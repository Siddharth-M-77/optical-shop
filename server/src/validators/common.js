import { z } from 'zod';
import sanitizeHtml from '../utils/sanitizeHtml.js';

/** Converts '' and null to undefined so optional fields from HTML forms behave. */
const emptyToUndefined = (v) => (v === '' || v === null ? undefined : v);

export const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

/** ObjectId that may be cleared with null / '' (e.g. removing a parent category). */
export const nullableObjectId = z.preprocess((v) => (v === '' ? null : v), objectId.nullable());

export const idParam = z.object({ id: objectId });
export const slugParam = z.object({ slug: z.string().trim().toLowerCase().min(1).max(160) });

export const slug = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .toLowerCase()
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may contain only lowercase letters, numbers and hyphens')
    .optional()
);

export const trimmed = (max = 200) => z.string().trim().max(max);
export const optionalText = (max = 200) => z.preprocess((v) => (v === null ? '' : v), z.string().trim().max(max).optional());

/** Rich text from the editor: size-limited and sanitized. */
export const richText = (max = 200_000) =>
  z.preprocess((v) => (v === null || v === undefined ? '' : v), z.string().max(max).transform((html) => sanitizeHtml(html)));

/** URL or site-relative path ("/eyeglasses"). */
export const link = z.preprocess(
  emptyToUndefined,
  z
    .string()
    .trim()
    .max(500)
    .refine((v) => v.startsWith('/') || /^(https?:|mailto:|tel:)/i.test(v), 'Must be a URL or a path starting with /')
    .optional()
);

export const url = z.preprocess(emptyToUndefined, z.string().trim().url('Must be a valid URL').max(1000).optional());

export const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s()-]/g, ''))
  .refine((v) => /^(\+?91|0)?[6-9]\d{9}$/.test(v) || /^\+?\d{8,15}$/.test(v), 'Enter a valid phone number');

export const optionalPhone = z.preprocess(emptyToUndefined, phone.optional());
export const optionalEmail = z.preprocess(emptyToUndefined, z.string().trim().toLowerCase().email('Enter a valid email').optional());

export const nonNegativeInt = z.coerce.number().int().min(0);
export const order = z.coerce.number().int().min(0).max(100000).default(0);
export const bool = z.preprocess((v) => (v === 'true' ? true : v === 'false' ? false : v), z.boolean());

/** Number that can be cleared with '' / null. */
export const nullableNumber = z.preprocess(
  (v) => (v === undefined ? undefined : v === '' || v === null ? null : Number(v)),
  z.number().min(0).nullable().optional()
);

/** Image object; alt text is mandatory (SEO + accessibility). */
/** Base name of an uploaded file without folders / random suffix / extension: "products/2026/11/rb-3025-1-ab12cd34.webp" → "rb-3025-1". */
const fileBase = (v = '') =>
  String(v)
    .split('?')[0]
    .split('/')
    .pop()
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .toLowerCase();

const looksLikeFilename = (alt, img) => {
  const a = alt.trim().toLowerCase();
  if (/\.(webp|jpe?g|png|gif|avif|svg)$/i.test(a)) return true;
  const names = [img.url, img.publicId].filter(Boolean).map(fileBase);
  // also compare without the random "-1a2b3c4d" suffix the storage service appends
  const stripped = names.map((n) => n.replace(/-[0-9a-f]{8}$/, ''));
  return [...names, ...stripped].some((n) => n && (a === n || a === n.replace(/[-_]+/g, ' ')));
};

export const image = z
  .object({
    url: z.string().trim().min(1, 'Image URL is required').max(1000),
    alt: z.string().trim().min(5, 'Image alt text must be at least 5 characters — describe what the photo shows').max(200),
    publicId: z.string().trim().max(300).optional(),
    width: z.coerce.number().int().positive().optional(),
    height: z.coerce.number().int().positive().optional(),
  })
  .refine((img) => !looksLikeFilename(img.alt, img), {
    message: 'Image alt text cannot be the file name — describe what the photo shows',
    path: ['alt'],
  });

/** Optional image that can be removed by sending null. */
export const optionalImage = z.preprocess((v) => (v === '' ? null : v), image.nullable().optional());

export const seo = z
  .object({
    metaTitle: optionalText(120),
    metaDescription: optionalText(320),
    keywords: z
      .preprocess(
        (v) => (typeof v === 'string' ? v.split(',') : v),
        z.array(z.string().trim().min(1).max(60)).max(30)
      )
      .optional(),
    ogImage: optionalImage,
    canonical: url,
    noindex: bool.optional(),
  })
  .partial()
  .optional();

export const bulkIdsSchema = z.object({ ids: z.array(objectId).min(1, 'Select at least one item').max(500) });

/** Generic list query (admin tables). Specific routes extend it. */
export const listQuery = z
  .object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    search: z.string().max(100).optional(),
    sort: z.string().max(100).optional(),
  })
  .passthrough();

/**
 * Builds a PATCH schema from a create schema: every field becomes optional and
 * `.default()` values are removed. (Zod 4's `.partial()` would still apply defaults,
 * e.g. silently resetting `isActive` to true or a user's role to "editor".)
 */
export const toUpdateSchema = (objectSchema) => {
  const shape = {};
  for (const [key, field] of Object.entries(objectSchema.shape)) {
    shape[key] = (field instanceof z.ZodDefault ? field.unwrap() : field).optional();
  }
  return z.object(shape);
};

/** Hindi translation block shared by Page, Service, Category and Blog. */
export const hi = z
  .object({
    title: optionalText(200),
    shortDescription: optionalText(500),
    content: richText(100_000).optional(),
    metaTitle: optionalText(120),
    metaDescription: optionalText(320),
  })
  .partial()
  .optional();
