import { Brand, Category, FAQ, HomePage, Offer, Product, Service, Testimonial } from '../models/index.js';
import { onContentChange } from '../services/content.service.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

const PRODUCT_CARD_FIELDS = 'name slug brand category price salePrice effectivePrice images colorVariants.name colorVariants.hex gender frameShape isFeatured';

/** Keeps documents in the order of the given id list (admin-curated order). */
const inIdOrder = (docs, ids) => {
  const map = new Map(docs.map((d) => [String(d._id), d]));
  return ids.map((id) => map.get(String(id))).filter(Boolean);
};

/** Loads the data each dynamic section needs, so the homepage renders from one request. */
const resolvers = {
  async featuredCategories({ categoryIds = [], limit = 6 }) {
    if (categoryIds.length) {
      const docs = await Category.find({ _id: { $in: categoryIds }, isActive: true }).select('name slug image shortDescription parent').lean();
      return inIdOrder(docs, categoryIds);
    }
    return Category.find({ parent: null, isActive: true }).select('name slug image shortDescription').sort({ order: 1 }).limit(limit).lean();
  },
  async featuredProducts({ productIds = [], limit = 8 }) {
    const populate = { path: 'brand', select: 'name slug' };
    if (productIds.length) {
      const docs = await Product.find({ _id: { $in: productIds }, isActive: true }).select(PRODUCT_CARD_FIELDS).populate(populate).lean();
      return inIdOrder(docs, productIds);
    }
    return Product.find({ isFeatured: true, isActive: true }).select(PRODUCT_CARD_FIELDS).populate(populate).sort({ updatedAt: -1 }).limit(limit).lean();
  },
  services: ({ limit = 6 }) =>
    Service.find({ isActive: true }).select('title slug icon image shortDescription priceLabel').sort({ order: 1 }).limit(limit).lean(),
  brands: ({ limit = 12 }) => Brand.find({ isActive: true }).select('name slug logo').sort({ isFeatured: -1, order: 1 }).limit(limit).lean(),
  offers: ({ limit = 3 }) => Offer.find(Offer.liveFilter()).sort({ order: 1 }).limit(limit).lean(),
  testimonials: ({ limit = 6 }) =>
    Testimonial.find({ isActive: true }).select('customerName location photo rating review source').sort({ order: 1, createdAt: -1 }).limit(limit).lean(),
  faq: ({ category, limit = 6 }) =>
    FAQ.find({ isActive: true, ...(category && { category }) }).select('question answer').sort({ order: 1 }).limit(limit).lean(),
};

/** GET /homepage (public) — active sections in admin order with resolved items */
export const getPublicHomepage = asyncHandler(async (_req, res) => {
  const home = await HomePage.getSingleton();
  const sections = home.sections
    .filter((s) => s.isActive)
    .sort((a, b) => a.order - b.order)
    .map((s) => s.toObject());

  const resolved = await Promise.all(
    sections.map(async (section) => {
      const resolver = resolvers[section.type];
      const items = resolver ? await resolver(section.content || {}) : undefined;
      return items ? { ...section, items } : section;
    })
  );

  // Hide data-driven sections that would render empty
  const visible = resolved.filter((s) => !Array.isArray(s.items) || s.items.length > 0);
  return ApiResponse.ok(res, { sections: visible, updatedAt: home.updatedAt });
});

/** GET /admin/homepage — raw sections including inactive ones */
export const getHomepage = asyncHandler(async (_req, res) => {
  const home = await HomePage.getSingleton();
  const data = home.toObject();
  data.sections.sort((a, b) => a.order - b.order);
  return ApiResponse.ok(res, data);
});

/** PUT /admin/homepage — replace all sections (builder "Save") */
export const updateHomepage = asyncHandler(async (req, res) => {
  const home = await HomePage.getSingleton();
  home.sections = req.body.sections.map((s, i) => ({ ...s, order: s.order ?? i }));
  home.markModified('sections');
  await home.save();
  onContentChange('homepage');
  return ApiResponse.ok(res, home, 'Homepage saved');
});

/** PATCH /admin/homepage/reorder — drag & drop order and visibility only */
export const reorderHomepage = asyncHandler(async (req, res) => {
  const home = await HomePage.getSingleton();
  for (const { _id, order, isActive } of req.body.sections) {
    const section = home.sections.id(_id);
    if (!section) throw ApiError.badRequest(`Section ${_id} not found`);
    section.order = order;
    if (typeof isActive === 'boolean') section.isActive = isActive;
  }
  await home.save();
  onContentChange('homepage');
  return ApiResponse.ok(res, home, 'Section order saved');
});

/** PATCH /admin/homepage/sections/:id — update a single section's content */
export const updateSection = asyncHandler(async (req, res) => {
  const home = await HomePage.getSingleton();
  const section = home.sections.id(req.params.id);
  if (!section) throw ApiError.notFound('Section not found');
  if (req.body.type !== section.type) throw ApiError.badRequest('Section type cannot be changed');
  const { _id, ...data } = req.body;
  section.set(data);
  home.markModified('sections');
  await home.save();
  onContentChange('homepage');
  return ApiResponse.ok(res, section, 'Section saved');
});
