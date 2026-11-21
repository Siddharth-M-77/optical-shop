import mongoose from 'mongoose';

/**
 * Reusable image sub-document. Alt text is required for accessibility & SEO.
 */
export const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, required: [true, 'Image alt text is required'], trim: true, maxlength: 200 },
    publicId: { type: String, trim: true },
    width: Number,
    height: Number,
  },
  { _id: false }
);

/**
 * Per-entity SEO fields. Empty values fall back to global SEO settings on the frontend.
 */
export const seoSchema = new mongoose.Schema(
  {
    metaTitle: { type: String, trim: true, maxlength: 120 },
    metaDescription: { type: String, trim: true, maxlength: 320 },
    keywords: [{ type: String, trim: true }],
    ogImage: { type: imageSchema, default: undefined },
    canonical: { type: String, trim: true },
    noindex: { type: Boolean, default: false },
  },
  { _id: false }
);

/**
 * Hindi (hi-IN) translation of an entity's public text. Optional: the /hi/... page
 * only exists (and hreflang is only emitted) when `title` and `content` are filled in.
 */
export const hiSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, maxlength: 200 },
    shortDescription: { type: String, trim: true, maxlength: 500 },
    content: { type: String, default: '' }, // sanitized HTML
    metaTitle: { type: String, trim: true, maxlength: 120 },
    metaDescription: { type: String, trim: true, maxlength: 320 },
  },
  { _id: false }
);

/** Default schema options shared by all models. */
export const baseOptions = {
  timestamps: true,
  versionKey: false,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
};
