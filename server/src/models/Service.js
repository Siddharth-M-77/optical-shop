import mongoose from 'mongoose';
import slugPlugin from './plugins/slugPlugin.js';
import { baseOptions, imageSchema, seoSchema, hiSchema } from './shared.js';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    icon: { type: String, trim: true }, // icon key rendered by the frontend icon set (e.g. "eye")
    image: { type: imageSchema, default: undefined },
    shortDescription: { type: String, trim: true, maxlength: 300 },
    content: { type: String, default: '' },
    price: { type: Number, min: 0, default: null },
    priceLabel: { type: String, trim: true }, // e.g. "Free", "Starting at ₹499"
    duration: { type: String, trim: true }, // e.g. "20–30 minutes"
    isBookable: { type: Boolean, default: true }, // shows in appointment form
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
    hi: { type: hiSchema, default: undefined },
  },
  baseOptions
);

serviceSchema.plugin(slugPlugin, { source: 'title' });

export default mongoose.model('Service', serviceSchema);
