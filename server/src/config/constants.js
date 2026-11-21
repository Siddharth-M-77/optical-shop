/**
 * Shared enums used by models, validators and the public "meta" endpoint
 * (so the frontend filter UI always matches what the database accepts).
 */
export const ROLES = ['superadmin', 'editor'];

export const GENDERS = ['men', 'women', 'kids', 'unisex'];
export const FRAME_TYPES = ['full-rim', 'half-rim', 'rimless'];
export const FRAME_SHAPES = [
  'round', 'rectangle', 'square', 'aviator', 'cat-eye', 'wayfarer', 'oval',
  'geometric', 'clubmaster', 'hexagonal', 'butterfly', 'sports', 'oversized',
];
export const FRAME_MATERIALS = ['acetate', 'metal', 'titanium', 'tr90', 'stainless-steel', 'plastic', 'mixed', 'beta-titanium'];
export const FRAME_SIZES = ['extra-small', 'small', 'medium', 'large', 'extra-large'];

export const CONTENT_STATUS = ['draft', 'published'];
export const APPOINTMENT_STATUS = ['pending', 'confirmed', 'completed', 'cancelled'];
export const ENQUIRY_STATUS = ['new', 'contacted', 'converted', 'closed'];
export const ENQUIRY_SOURCES = ['contact-form', 'product-enquiry', 'whatsapp-click', 'call-click'];
export const GALLERY_CATEGORIES = ['store', 'products', 'events'];
export const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const HOMEPAGE_SECTION_TYPES = [
  'hero',
  'usp',
  'featuredCategories',
  'featuredProducts',
  'services',
  'brands',
  'offers',
  'testimonials',
  'stats',
  'faq',
  'googleReview',
  'cta',
];

/**
 * Top-level URL segments used by the Next.js app. Root-level categories and
 * CMS pages share the "/:slug" namespace, so these slugs can never be used.
 */
export const RESERVED_SLUGS = [
  'admin', 'api', 'shop', 'products', 'product', 'brands', 'services', 'blog',
  'book-appointment', 'contact', 'faq', 'faqs', 'gallery', 'testimonials', 'search',
  'sitemap.xml', 'robots.txt', 'uploads', '_next', 'static', 'login', 'cart', 'account',
  'areas', 'hi', 'about', 'indexnow-key.txt',
];
