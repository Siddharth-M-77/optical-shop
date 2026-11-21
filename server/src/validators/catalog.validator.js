import { z } from 'zod';
import { FRAME_MATERIALS, FRAME_SHAPES, FRAME_SIZES, FRAME_TYPES, GENDERS } from '../config/constants.js';
import {
  bool,
  image,
  nonNegativeInt,
  nullableNumber,
  nullableObjectId,
  objectId,
  optionalImage,
  optionalText,
  order,
  richText,
  seo,
  slug,
  toUpdateSchema,
  url,
  hi,
} from './common.js';

/** Enum field that may be cleared to null (e.g. contact lenses have no frame shape). */
const nullableEnum = (values) => z.preprocess((v) => (v === '' ? null : v), z.enum(values).nullable().optional());
const mm = z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0).max(300).optional());

// ---------------- Category ----------------
export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(100),
  slug,
  shortDescription: optionalText(300),
  description: richText(50_000).optional(),
  image: optionalImage,
  bannerImage: optionalImage,
  parent: nullableObjectId.optional(),
  seo,
  hi,
  order,
  isActive: bool.default(true),
  showInMenu: bool.default(true),
});
export const categoryUpdateSchema = toUpdateSchema(categorySchema);

// ---------------- Brand ----------------
export const brandSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  slug,
  logo: optionalImage,
  description: richText(20_000).optional(),
  website: url,
  isFeatured: bool.default(false),
  isActive: bool.default(true),
  order,
  seo,
});
export const brandUpdateSchema = toUpdateSchema(brandSchema);

// ---------------- Product ----------------
const colorVariant = z.object({
  _id: objectId.optional(),
  name: z.string().trim().min(1, 'Color name is required').max(50),
  hex: z.preprocess((v) => (v === '' ? undefined : v), z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, 'Invalid hex color').optional()),
  sku: optionalText(60),
  images: z.array(image).max(10).default([]),
  stock: nonNegativeInt.default(0),
});

const productBase = z.object({
  name: z.string().trim().min(2, 'Name is required').max(150),
  slug,
  sku: z.string().trim().toUpperCase().min(2, 'SKU is required').max(60).regex(/^[A-Z0-9-_]+$/, 'SKU may contain letters, numbers, - and _'),
  brand: nullableObjectId.optional(),
  category: objectId,
  gender: z.enum(GENDERS).default('unisex'),
  frameType: nullableEnum(FRAME_TYPES),
  frameShape: nullableEnum(FRAME_SHAPES),
  frameMaterial: nullableEnum(FRAME_MATERIALS),
  colorVariants: z.array(colorVariant).max(20).default([]),
  size: z
    .object({ label: nullableEnum(FRAME_SIZES), lensWidth: mm, bridgeWidth: mm, templeLength: mm })
    .partial()
    .optional(),
  price: z.coerce.number().min(0, 'Price must be positive').max(10_000_000),
  salePrice: nullableNumber,
  images: z.array(image).max(15).default([]),
  shortDescription: optionalText(400),
  description: richText(50_000).optional(),
  specifications: z
    .array(z.object({ key: z.string().trim().min(1).max(80), value: z.string().trim().min(1).max(300) }))
    .max(40)
    .default([]),
  tags: z
    .preprocess((v) => (typeof v === 'string' ? v.split(',') : v), z.array(z.string().trim().toLowerCase().min(1).max(40)).max(30))
    .default([]),
  stock: nonNegativeInt.default(0),
  isFeatured: bool.default(false),
  isActive: bool.default(true),
  seo,
});

const salePriceRule = (d) => d.salePrice === null || d.salePrice === undefined || d.price === undefined || d.salePrice < d.price;
const salePriceMsg = { message: 'Sale price must be lower than the regular price', path: ['salePrice'] };

export const productSchema = productBase.refine(salePriceRule, salePriceMsg);
export const productUpdateSchema = toUpdateSchema(productBase).refine(salePriceRule, salePriceMsg);

/** Public listing query (crawlable URL params). */
export const productQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(1000).optional(),
    limit: z.coerce.number().int().min(1).max(60).optional(),
    search: z.string().trim().max(100).optional(),
    category: z.string().trim().max(500).optional(),
    brand: z.string().trim().max(500).optional(),
    gender: z.string().trim().max(100).optional(),
    frameShape: z.string().trim().max(300).optional(),
    frameMaterial: z.string().trim().max(300).optional(),
    frameType: z.string().trim().max(100).optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    inStock: z.enum(['true', 'false']).optional(),
    featured: z.enum(['true', 'false']).optional(),
    sort: z.enum(['newest', 'oldest', 'price-asc', 'price-desc', 'name-asc', 'name-desc', 'featured']).optional(),
  })
  .passthrough();

// ---------------- Service ----------------
export const serviceSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(120),
  slug,
  icon: optionalText(50),
  image: optionalImage,
  shortDescription: optionalText(300),
  content: richText(50_000).optional(),
  price: nullableNumber,
  priceLabel: optionalText(60),
  duration: optionalText(60),
  isBookable: bool.default(true),
  isFeatured: bool.default(false),
  isActive: bool.default(true),
  order,
  seo,
  hi,
});
export const serviceUpdateSchema = toUpdateSchema(serviceSchema);
