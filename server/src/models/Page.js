import mongoose from 'mongoose';
import { CONTENT_STATUS } from '../config/constants.js';
import slugPlugin from './plugins/slugPlugin.js';
import { baseOptions, imageSchema, seoSchema, hiSchema } from './shared.js';

const pageSectionSchema = new mongoose.Schema(
  {
    heading: { type: String, trim: true },
    content: { type: String, default: '' }, // sanitized HTML
    image: { type: imageSchema, default: undefined },
  },
  { _id: true }
);

const pageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    excerpt: { type: String, trim: true, maxlength: 400 },
    content: { type: String, default: '' },
    coverImage: { type: imageSchema, default: undefined },
    sections: { type: [pageSectionSchema], default: [] },
    seo: { type: seoSchema, default: () => ({}) },
    hi: { type: hiSchema, default: undefined },
    status: { type: String, enum: CONTENT_STATUS, default: 'draft', index: true },
    showInFooter: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  baseOptions
);

pageSchema.plugin(slugPlugin, { source: 'title' });

export default mongoose.model('Page', pageSchema);
