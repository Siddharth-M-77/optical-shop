import mongoose from 'mongoose';
import { imageSchema } from './shared.js';

const testimonialSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    location: { type: String, trim: true },
    photo: { type: imageSchema, default: undefined },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    review: { type: String, required: true, trim: true, maxlength: 1500 },
    source: { type: String, trim: true, default: 'Google' },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

testimonialSchema.index({ isActive: 1, order: 1 });

export default mongoose.model('Testimonial', testimonialSchema);
