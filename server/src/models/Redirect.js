import mongoose from 'mongoose';
import { normalizePath } from '../utils/helpers.js';

const redirectSchema = new mongoose.Schema(
  {
    fromPath: { type: String, required: true, unique: true, trim: true },
    toPath: { type: String, required: true, trim: true },
    type: { type: Number, enum: [301, 302], default: 301 },
    isActive: { type: Boolean, default: true, index: true },
    isAuto: { type: Boolean, default: false }, // created automatically when a slug changed
    note: { type: String, trim: true, maxlength: 200 },
  },
  { timestamps: true, versionKey: false }
);

redirectSchema.pre('validate', function normalize() {
  if (this.fromPath) this.fromPath = normalizePath(this.fromPath);
  // toPath may be an absolute external URL; only normalize internal paths
  if (this.toPath && !/^https?:\/\//i.test(this.toPath)) this.toPath = normalizePath(this.toPath);
  if (this.fromPath && this.fromPath === this.toPath) this.invalidate('toPath', 'Redirect target cannot equal the source path');
});

export default mongoose.model('Redirect', redirectSchema);
