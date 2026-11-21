import mongoose from 'mongoose';
import { WEEK_DAYS } from '../config/constants.js';
import { imageSchema } from './shared.js';

const openingHourSchema = new mongoose.Schema(
  {
    day: { type: String, enum: WEEK_DAYS, required: true },
    isOpen: { type: Boolean, default: true },
    open: { type: String, default: '10:00' }, // 24h HH:mm
    close: { type: String, default: '21:00' },
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    // Single-document collection; "key" guarantees only one row exists
    key: { type: String, default: 'site', unique: true, immutable: true },
    shopName: { type: String, required: true, trim: true },
    legalName: { type: String, trim: true },
    tagline: { type: String, trim: true },
    // Hindi versions used on /hi/... pages and Hindi meta titles
    hiShopName: { type: String, trim: true, maxlength: 100 },
    hiLocality: { type: String, trim: true, maxlength: 120 }, // e.g. "बघौली, खलीलाबाद"
    logo: { type: imageSchema, default: undefined },
    logoDark: { type: imageSchema, default: undefined },
    favicon: { type: imageSchema, default: undefined },

    // NAP — the single source of truth for Name, Address, Phone everywhere on the site
    phone: { type: String, trim: true },
    alternatePhone: { type: String, trim: true },
    whatsapp: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: {
      streetAddress: { type: String, trim: true },
      area: { type: String, trim: true }, // locality / neighbourhood, used in local SEO titles
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      postalCode: { type: String, trim: true },
      country: { type: String, trim: true, default: 'IN' },
    },
    googleMapEmbed: { type: String, trim: true }, // iframe src URL
    googleMapLink: { type: String, trim: true }, // "Get directions" link
    geo: {
      lat: { type: Number, min: -90, max: 90 },
      lng: { type: Number, min: -180, max: 180 },
    },
    openingHours: { type: [openingHourSchema], default: () => WEEK_DAYS.map((day) => ({ day })) },
    priceRange: { type: String, default: '₹₹' },
    currency: { type: String, default: 'INR' },

    social: {
      facebook: String,
      instagram: String,
      youtube: String,
      twitter: String,
      linkedin: String,
      pinterest: String,
    },
    gbpReviewLink: { type: String, trim: true }, // Google Business Profile "write a review" URL
    gbpProfileLink: { type: String, trim: true },

    theme: {
      primaryColor: { type: String, default: '#0f4c81' },
      secondaryColor: { type: String, default: '#f59e0b' },
      accentColor: { type: String, default: '#0ea5e9' },
    },

    footerText: { type: String, trim: true },
    announcementBar: {
      text: { type: String, trim: true },
      link: { type: String, trim: true },
      isActive: { type: Boolean, default: false },
    },
    whatsappDefaultMessage: { type: String, default: 'Hi! I would like to know more about your eyewear.' },
  },
  { timestamps: true, versionKey: false }
);

/** Returns the settings document, creating it with defaults if missing. */
siteSettingsSchema.statics.getSingleton = async function getSingleton() {
  const existing = await this.findOne({ key: 'site' });
  if (existing) return existing;
  return this.create({ key: 'site', shopName: 'Optical Shop' });
};

export default mongoose.model('SiteSettings', siteSettingsSchema);
