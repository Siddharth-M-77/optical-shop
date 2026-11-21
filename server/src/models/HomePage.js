import mongoose from 'mongoose';
import { HOMEPAGE_SECTION_TYPES } from '../config/constants.js';

/**
 * Each homepage section has a type, a visibility toggle and an order.
 * `content` holds type-specific data and is strictly validated by Zod
 * (see validators/homepage.validator.js) before it reaches the database.
 */
const sectionSchema = new mongoose.Schema(
  {
    type: { type: String, enum: HOMEPAGE_SECTION_TYPES, required: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    heading: { type: String, trim: true },
    subheading: { type: String, trim: true },
    content: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: true, minimize: false }
);

const homePageSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'home', unique: true, immutable: true },
    sections: { type: [sectionSchema], default: [] },
  },
  { timestamps: true, versionKey: false, minimize: false }
);

homePageSchema.statics.getSingleton = async function getSingleton() {
  const existing = await this.findOne({ key: 'home' });
  if (existing) return existing;
  return this.create({ key: 'home', sections: [] });
};

export default mongoose.model('HomePage', homePageSchema);
