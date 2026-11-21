import mongoose from 'mongoose';
import { GALLERY_CATEGORIES } from '../config/constants.js';
import { imageSchema } from './shared.js';

const gallerySchema = new mongoose.Schema(
  {
    image: { type: imageSchema, required: true },
    caption: { type: String, trim: true, maxlength: 200 },
    category: { type: String, enum: GALLERY_CATEGORIES, default: 'store', index: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

export default mongoose.model('Gallery', gallerySchema);
