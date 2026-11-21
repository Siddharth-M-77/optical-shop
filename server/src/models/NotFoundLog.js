import mongoose from 'mongoose';

/** One row per missing URL; repeat hits bump the counter instead of adding rows. */
const notFoundLogSchema = new mongoose.Schema(
  {
    path: { type: String, required: true, unique: true, trim: true, maxlength: 500 },
    hits: { type: Number, default: 1 },
    lastReferrer: { type: String, trim: true, maxlength: 500, default: '' },
    lastUserAgent: { type: String, trim: true, maxlength: 300, default: '' },
    firstSeen: { type: Date, default: Date.now },
    lastSeen: { type: Date, default: Date.now, index: true },
    resolved: { type: Boolean, default: false, index: true }, // a redirect now exists
  },
  { timestamps: false, versionKey: false }
);

export default mongoose.model('NotFoundLog', notFoundLogSchema);
