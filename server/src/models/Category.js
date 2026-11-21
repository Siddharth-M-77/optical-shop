import mongoose from 'mongoose';
import slugPlugin from './plugins/slugPlugin.js';
import { baseOptions, imageSchema, seoSchema, hiSchema } from './shared.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    shortDescription: { type: String, trim: true, maxlength: 300 },
    description: { type: String, default: '' }, // sanitized HTML shown on the category page
    image: { type: imageSchema, default: undefined },
    bannerImage: { type: imageSchema, default: undefined },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    seo: { type: seoSchema, default: () => ({}) },
    hi: { type: hiSchema, default: undefined },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
    showInMenu: { type: Boolean, default: true },
  },
  baseOptions
);

categorySchema.plugin(slugPlugin, { source: 'name' });
categorySchema.index({ parent: 1, order: 1 });

categorySchema.pre('validate', function preventSelfParent() {
  if (this.parent && this.parent.equals(this._id)) {
    this.invalidate('parent', 'A category cannot be its own parent');
  }
});

export default mongoose.model('Category', categorySchema);
