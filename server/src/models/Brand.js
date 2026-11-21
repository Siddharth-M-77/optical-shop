import mongoose from 'mongoose';
import slugPlugin from './plugins/slugPlugin.js';
import { baseOptions, imageSchema, seoSchema } from './shared.js';

const brandSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    logo: { type: imageSchema, default: undefined },
    description: { type: String, default: '' },
    website: { type: String, trim: true },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  baseOptions
);

brandSchema.plugin(slugPlugin, { source: 'name' });

export default mongoose.model('Brand', brandSchema);
