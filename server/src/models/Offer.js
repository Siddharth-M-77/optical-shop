import mongoose from 'mongoose';
import { imageSchema } from './shared.js';

const offerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    subtitle: { type: String, trim: true, maxlength: 300 },
    image: { type: imageSchema, required: true },
    mobileImage: { type: imageSchema, default: undefined },
    link: { type: String, trim: true },
    buttonText: { type: String, trim: true, default: 'Shop Now' },
    couponCode: { type: String, trim: true, uppercase: true },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    isActive: { type: Boolean, default: true, index: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, versionKey: false }
);

offerSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

offerSchema.pre('validate', function checkDates() {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }
});

/** Filter for offers that are active and within their date window right now. */
offerSchema.statics.liveFilter = function liveFilter(now = new Date()) {
  return {
    isActive: true,
    $and: [
      { $or: [{ startDate: null }, { startDate: { $lte: now } }] },
      { $or: [{ endDate: null }, { endDate: { $gte: now } }] },
    ],
  };
};

export default mongoose.model('Offer', offerSchema);
