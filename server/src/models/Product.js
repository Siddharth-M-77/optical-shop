import mongoose from 'mongoose';
import { FRAME_MATERIALS, FRAME_SHAPES, FRAME_SIZES, FRAME_TYPES, GENDERS } from '../config/constants.js';
import slugPlugin from './plugins/slugPlugin.js';
import { baseOptions, imageSchema, seoSchema } from './shared.js';

const colorVariantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, trim: true, match: /^#([0-9a-f]{3}|[0-9a-f]{6})$/i },
    sku: { type: String, trim: true },
    images: { type: [imageSchema], default: [] },
    stock: { type: Number, min: 0, default: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    sku: { type: String, required: true, trim: true, uppercase: true, unique: true },
    brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', index: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    gender: { type: String, enum: GENDERS, default: 'unisex', index: true },
    frameType: { type: String, enum: [...FRAME_TYPES, null], default: null, index: true },
    frameShape: { type: String, enum: [...FRAME_SHAPES, null], default: null, index: true },
    frameMaterial: { type: String, enum: [...FRAME_MATERIALS, null], default: null, index: true },
    colorVariants: { type: [colorVariantSchema], default: [] },
    size: {
      label: { type: String, enum: [...FRAME_SIZES, null], default: null },
      lensWidth: Number, // mm
      bridgeWidth: Number, // mm
      templeLength: Number, // mm
    },
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0, default: null },
    // Denormalized price actually charged; used for filtering & sorting
    effectivePrice: { type: Number, min: 0, index: true },
    images: { type: [imageSchema], default: [] },
    shortDescription: { type: String, trim: true, maxlength: 400 },
    description: { type: String, default: '' },
    specifications: {
      type: [{ key: { type: String, trim: true }, value: { type: String, trim: true }, _id: false }],
      default: [],
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    stock: { type: Number, min: 0, default: 0 },
    isFeatured: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  baseOptions
);

productSchema.plugin(slugPlugin, { source: 'name' });
productSchema.index({ isActive: 1, category: 1, effectivePrice: 1 });
productSchema.index({ isActive: 1, createdAt: -1 });

productSchema.virtual('inStock').get(function inStock() {
  const variantStock = (this.colorVariants || []).reduce((sum, v) => sum + (v.stock || 0), 0);
  return (this.stock || 0) + variantStock > 0;
});

productSchema.pre('validate', function computePrice() {
  if (this.salePrice !== null && this.salePrice !== undefined && this.salePrice >= this.price) {
    this.invalidate('salePrice', 'Sale price must be lower than the regular price');
  }
  this.effectivePrice = this.salePrice ?? this.price;
});

export default mongoose.model('Product', productSchema);
