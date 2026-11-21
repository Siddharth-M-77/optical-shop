import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 300 },
    answer: { type: String, required: true }, // sanitized HTML
    category: { type: String, trim: true, lowercase: true, default: 'general', index: true },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true, versionKey: false }
);

faqSchema.index({ isActive: 1, category: 1, order: 1 });

export default mongoose.model('FAQ', faqSchema);
