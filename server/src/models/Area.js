import mongoose from 'mongoose';
import { baseOptions, hiSchema, imageSchema, seoSchema } from './shared.js';

/**
 * Local landing page for a real nearby area the shop serves ("Optician near <area>").
 * Each page must carry genuinely unique content — see utils/contentQuality.js.
 */
const areaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    uniqueContent: { type: String, default: '' }, // sanitized HTML, written specifically for this area
    nearbyLandmarks: [{ type: String, trim: true, maxlength: 120 }],
    distanceFromShop: { type: Number, min: 0, max: 100 }, // km
    travelTime: { type: String, trim: true, maxlength: 60 }, // e.g. "8 min by auto"
    image: { type: imageSchema, default: undefined },
    seo: { type: seoSchema, default: () => ({}) },
    hi: { type: hiSchema, default: undefined },
    // Cached quality metrics, recomputed on every save
    quality: {
      wordCount: { type: Number, default: 0 },
      maxSimilarity: { type: Number, default: 0 },
      similarTo: { type: String, default: '' },
    },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: false, index: true },
  },
  baseOptions
);

export default mongoose.model('Area', areaSchema);
