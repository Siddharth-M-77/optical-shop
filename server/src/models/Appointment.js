import mongoose from 'mongoose';
import { APPOINTMENT_STATUS } from '../config/constants.js';

const appointmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', default: null },
    serviceName: { type: String, trim: true }, // snapshot, survives service deletion
    preferredDate: { type: Date, required: true, index: true }, // stored as UTC midnight of the chosen day
    preferredTime: { type: String, trim: true },
    message: { type: String, trim: true, maxlength: 1000 },
    status: { type: String, enum: APPOINTMENT_STATUS, default: 'pending', index: true },
    adminNotes: { type: String, trim: true, maxlength: 2000, default: '' },
    meta: {
      ip: String,
      userAgent: String,
      pageUrl: String,
    },
  },
  { timestamps: true, versionKey: false }
);

appointmentSchema.index({ createdAt: -1 });
appointmentSchema.index({ status: 1, preferredDate: 1 });

export default mongoose.model('Appointment', appointmentSchema);
