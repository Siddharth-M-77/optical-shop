import { z } from 'zod';
import { bool, image, link, objectId, optionalImage, optionalText } from './common.js';

const limit = (def, max = 24) => z.coerce.number().int().min(1).max(max).default(def);

/** Shared fields every section carries. */
const base = {
  _id: objectId.optional(),
  isActive: bool.default(true),
  order: z.coerce.number().int().min(0).max(1000).default(0),
  heading: optionalText(150),
  subheading: optionalText(300),
};

const section = (type, content) => z.object({ ...base, type: z.literal(type), content: content.default({}) });

const heroSlide = z.object({
  image,
  mobileImage: optionalImage,
  heading: z.string().trim().min(1, 'Slide heading is required').max(150),
  subheading: optionalText(300),
  ctaText: optionalText(40),
  ctaLink: link,
  secondaryCtaText: optionalText(40),
  secondaryCtaLink: link,
});

export const homepageSectionSchema = z.discriminatedUnion('type', [
  section('hero', z.object({ slides: z.array(heroSlide).max(8).default([]), autoplay: bool.default(true), interval: limit(6, 20) })),
  section(
    'usp',
    z.object({
      items: z
        .array(z.object({ icon: optionalText(50), title: z.string().trim().min(1).max(80), text: optionalText(200) }))
        .max(8)
        .default([]),
    })
  ),
  // Empty id lists fall back to automatic selection (top categories / featured products)
  section('featuredCategories', z.object({ categoryIds: z.array(objectId).max(24).default([]), limit: limit(6) })),
  section('featuredProducts', z.object({ productIds: z.array(objectId).max(24).default([]), limit: limit(8) })),
  section('services', z.object({ limit: limit(6) })),
  section('brands', z.object({ limit: limit(12, 48) })),
  section('offers', z.object({ limit: limit(3, 10) })),
  section('testimonials', z.object({ limit: limit(6, 20) })),
  section(
    'stats',
    z.object({
      items: z
        .array(z.object({ value: z.coerce.number().min(0), suffix: optionalText(10), label: z.string().trim().min(1).max(60) }))
        .max(6)
        .default([]),
    })
  ),
  section('faq', z.object({ category: optionalText(50), limit: limit(6, 30) })),
  section('googleReview', z.object({ text: optionalText(300), buttonText: optionalText(40) })),
  section(
    'cta',
    z.object({
      text: optionalText(400),
      buttonText: optionalText(40),
      buttonLink: link,
      secondaryButtonText: optionalText(40),
      secondaryButtonLink: link,
      image: optionalImage,
    })
  ),
]);

export const homepageSchema = z.object({
  sections: z.array(homepageSectionSchema).max(40),
});

export const homepageReorderSchema = z.object({
  sections: z
    .array(z.object({ _id: objectId, order: z.coerce.number().int().min(0), isActive: bool.optional() }))
    .min(1)
    .max(40),
});
