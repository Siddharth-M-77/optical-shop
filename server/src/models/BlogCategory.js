import mongoose from 'mongoose';
import slugPlugin from './plugins/slugPlugin.js';
import { baseOptions, seoSchema } from './shared.js';

const blogCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500 },
    order: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  baseOptions
);

blogCategorySchema.plugin(slugPlugin, { source: 'name' });

export default mongoose.model('BlogCategory', blogCategorySchema);
