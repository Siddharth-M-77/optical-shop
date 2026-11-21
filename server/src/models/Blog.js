import mongoose from 'mongoose';
import { CONTENT_STATUS } from '../config/constants.js';
import { stripHtml } from '../utils/helpers.js';
import slugPlugin from './plugins/slugPlugin.js';
import { baseOptions, imageSchema, seoSchema, hiSchema } from './shared.js';

const blogSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    coverImage: { type: imageSchema, default: undefined },
    excerpt: { type: String, trim: true, maxlength: 500 },
    content: { type: String, default: '' },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'BlogCategory', default: null, index: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    authorName: { type: String, trim: true }, // display name override
    readingTime: { type: Number, default: 1 }, // minutes
    status: { type: String, enum: CONTENT_STATUS, default: 'draft', index: true },
    publishedAt: { type: Date, index: true },
    isFeatured: { type: Boolean, default: false },
    seo: { type: seoSchema, default: () => ({}) },
    hi: { type: hiSchema, default: undefined },
  },
  baseOptions
);

blogSchema.plugin(slugPlugin, { source: 'title' });
blogSchema.index({ status: 1, publishedAt: -1 });
blogSchema.index({ tags: 1 });

blogSchema.pre('save', function computeDerivedFields() {
  if (this.isModified('content')) {
    const words = stripHtml(this.content).split(' ').filter(Boolean).length;
    this.readingTime = Math.max(1, Math.round(words / 200));
    if (!this.excerpt) this.excerpt = stripHtml(this.content).slice(0, 200);
  }
  // First publish sets publishedAt; admins may also schedule by setting a future date
  if (this.status === 'published' && !this.publishedAt) this.publishedAt = new Date();
});

export default mongoose.model('Blog', blogSchema);
