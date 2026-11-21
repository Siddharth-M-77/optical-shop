import { z } from 'zod';
import { WEEK_DAYS } from '../config/constants.js';
import { bool, link, optionalEmail, optionalImage, optionalText, url } from './common.js';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24h HH:mm format');
const hex = z.preprocess(
  (v) => (v === '' ? undefined : v),
  z.string().regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i, 'Use a hex color like #0f4c81').optional()
);

const coordinate = (min, max) =>
  z.preprocess((v) => (v === '' || v === null || v === undefined ? undefined : Number(v)), z.number().min(min).max(max).optional());

export const siteSettingsSchema = z
  .object({
    shopName: z.string().trim().min(2, 'Shop name is required').max(100),
    legalName: optionalText(150),
    tagline: optionalText(200),
    hiShopName: optionalText(100),
    hiLocality: optionalText(120),
    logo: optionalImage,
    logoDark: optionalImage,
    favicon: optionalImage,
    phone: optionalText(20),
    alternatePhone: optionalText(20),
    whatsapp: optionalText(20),
    email: optionalEmail,
    address: z
      .object({
        streetAddress: optionalText(200),
        area: optionalText(100),
        city: optionalText(100),
        state: optionalText(100),
        postalCode: optionalText(12),
        country: optionalText(2),
      })
      .partial()
      .optional(),
    // Accepts either the iframe src URL or the full <iframe> snippet copied from Google Maps
    googleMapEmbed: z
      .preprocess((v) => {
        if (typeof v !== 'string' || !v.trim()) return undefined;
        const match = v.match(/src=["']([^"']+)["']/i);
        return match ? match[1] : v.trim();
      }, z.string().url().refine((u) => /^https:\/\/(www\.)?google\.[a-z.]+\/maps/i.test(u), 'Must be a Google Maps embed URL').optional()),
    googleMapLink: url,
    geo: z.object({ lat: coordinate(-90, 90), lng: coordinate(-180, 180) }).partial().optional(),
    openingHours: z
      .array(z.object({ day: z.enum(WEEK_DAYS), isOpen: bool.default(true), open: time.default('10:00'), close: time.default('21:00') }))
      .max(7)
      .refine((arr) => new Set(arr.map((d) => d.day)).size === arr.length, 'Each day can only appear once')
      .optional(),
    priceRange: optionalText(10),
    currency: optionalText(3),
    social: z
      .object({ facebook: url, instagram: url, youtube: url, twitter: url, linkedin: url, pinterest: url })
      .partial()
      .optional(),
    gbpReviewLink: url,
    gbpProfileLink: url,
    theme: z.object({ primaryColor: hex, secondaryColor: hex, accentColor: hex }).partial().optional(),
    footerText: optionalText(1000),
    announcementBar: z
      .object({ text: optionalText(200), link, isActive: bool.optional() })
      .partial()
      .optional(),
    whatsappDefaultMessage: optionalText(500),
  })
  .partial()
  .required({ shopName: true });

export const seoSettingsSchema = z
  .object({
    defaultMetaTitle: optionalText(120),
    titleTemplate: z
      .preprocess((v) => (v === '' ? undefined : v), z.string().trim().max(120).refine((v) => v.includes('%s'), 'Title template must contain %s').optional()),
    defaultMetaDescription: optionalText(320),
    defaultKeywords: z.preprocess((v) => (typeof v === 'string' ? v.split(',') : v), z.array(z.string().trim().min(1).max(60)).max(40)).optional(),
    ogImage: optionalImage,
    twitterHandle: optionalText(50),
    googleAnalyticsId: z.preprocess((v) => (v === '' ? null : v), z.string().trim().regex(/^(G|UA|AW)-[A-Z0-9-]+$/i, 'Invalid Google Analytics ID').nullable().optional()),
    googleTagManagerId: z.preprocess((v) => (v === '' ? null : v), z.string().trim().regex(/^GTM-[A-Z0-9]+$/i, 'Invalid GTM ID').nullable().optional()),
    googleSearchConsoleVerification: optionalText(200),
    bingVerification: optionalText(200),
    indexNowEnabled: bool.optional(),
    facebookPixelId: z.preprocess((v) => (v === '' ? null : v), z.string().trim().regex(/^\d{5,20}$/, 'Invalid Pixel ID').nullable().optional()),
    robots: z
      .object({
        allowIndexing: bool.optional(),
        disallowPaths: z.array(z.string().trim().startsWith('/').max(200)).max(50).optional(),
        customRules: optionalText(5000),
      })
      .partial()
      .optional(),
    customHeadScripts: optionalText(20000),
  })
  .partial();
