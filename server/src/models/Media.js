import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, index: true }, // Cloudinary public_id or local relative path
    provider: { type: String, enum: ['local', 'gridfs', 'cloudinary'], required: true },
    alt: { type: String, trim: true, default: '', maxlength: 200 },
    filename: { type: String, trim: true },
    mimeType: String,
    size: Number, // bytes after compression
    width: Number,
    height: Number,
    folder: { type: String, trim: true, default: 'general', index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true, versionKey: false }
);

mediaSchema.index({ createdAt: -1 });
mediaSchema.index({ filename: 'text', alt: 'text' });

export default mongoose.model('Media', mediaSchema);
