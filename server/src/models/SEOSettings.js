import crypto from 'crypto';
import mongoose from 'mongoose';
import { imageSchema } from './shared.js';

const seoSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'seo', unique: true, immutable: true },
    // Supports tokens: {shopName} {area} {city} {state}
    defaultMetaTitle: { type: String, trim: true, default: 'Optical Shop in {area}, {city} | {shopName}' },
    // "%s" is replaced with the page title, e.g. "%s | {shopName}"
    titleTemplate: { type: String, trim: true, default: '%s | {shopName}' },
    defaultMetaDescription: { type: String, trim: true, maxlength: 320 },
    defaultKeywords: [{ type: String, trim: true }],
    ogImage: { type: imageSchema, default: undefined },
    twitterHandle: { type: String, trim: true },

    googleAnalyticsId: { type: String, trim: true }, // G-XXXXXXX
    googleTagManagerId: { type: String, trim: true }, // GTM-XXXXXX
    googleSearchConsoleVerification: { type: String, trim: true },
    bingVerification: { type: String, trim: true },
    facebookPixelId: { type: String, trim: true },
    // IndexNow (Bing, Yandex, Seznam…): URLs are submitted automatically on publish.
    indexNowKey: { type: String, trim: true, default: () => crypto.randomBytes(16).toString('hex') },
    indexNowEnabled: { type: Boolean, default: true },

    robots: {
      allowIndexing: { type: Boolean, default: true },
      disallowPaths: { type: [String], default: ['/admin', '/api'] },
      customRules: { type: String, default: '' }, // extra raw lines appended to robots.txt
    },

    // Raw HTML injected into <head>. Superadmin-only (see routes).
    customHeadScripts: { type: String, default: '' },
  },
  { timestamps: true, versionKey: false }
);

seoSettingsSchema.statics.getSingleton = async function getSingleton() {
  const existing = await this.findOne({ key: 'seo' });
  if (existing) return existing;
  return this.create({ key: 'seo' });
};

export default mongoose.model('SEOSettings', seoSettingsSchema);
