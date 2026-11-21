import mongoose from 'mongoose';
import { ENQUIRY_SOURCES, ENQUIRY_STATUS } from '../config/constants.js';

const enquirySchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 100 },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    message: { type: String, trim: true, maxlength: 2000 },
    source: { type: String, enum: ENQUIRY_SOURCES, default: 'contact-form', index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    productName: { type: String, trim: true }, // snapshot
    pageUrl: { type: String, trim: true },
    status: { type: String, enum: ENQUIRY_STATUS, default: 'new', index: true },
    adminNotes: { type: String, trim: true, maxlength: 2000, default: '' },
    meta: {
      ip: String,
      userAgent: String,
    },
  },
  { timestamps: true, versionKey: false }
);

enquirySchema.index({ createdAt: -1 });

export default mongoose.model('Enquiry', enquirySchema);
