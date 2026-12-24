import { siteConfig } from '@/lib/site-config';
/**
 * Admin resource definitions. Each entry drives a generic list page and form page:
 *   /admin/<key>          → list   (columns, search, active toggle, delete)
 *   /admin/<key>/new      → create form
 *   /admin/<key>/<id>     → edit form
 * Field names map 1:1 to the backend Zod schemas (server/src/validators).
 */

const GENDERS = ['men', 'women', 'kids', 'unisex'];
const FRAME_TYPES = ['full-rim', 'half-rim', 'rimless'];
const FRAME_SHAPES = ['round', 'rectangle', 'square', 'aviator', 'cat-eye', 'wayfarer', 'oval', 'geometric', 'clubmaster', 'hexagonal', 'butterfly', 'sports', 'oversized'];
const FRAME_MATERIALS = ['acetate', 'metal', 'titanium', 'tr90', 'stainless-steel', 'plastic', 'mixed', 'beta-titanium'];
const FRAME_SIZES = ['extra-small', 'small', 'medium', 'large', 'extra-large'];

const seoSection = {
  title: 'SEO (Google)',
  description: 'Optional — leave blank to use sensible defaults.',
  fields: [
    { name: 'seo.metaTitle', label: 'Meta title', type: 'text', hint: 'Up to ~60 characters' },
    { name: 'seo.metaDescription', label: 'Meta description', type: 'textarea', rows: 2, hint: 'Up to ~160 characters' },
  ],
};

const slugField = { name: 'slug', label: 'URL slug', type: 'text', hint: 'Leave blank to generate from the name' };

const GALLERY_ALT = { store: 'Dukaan ki photo', products: 'Chashme aur frames ki photo', events: 'Event ki photo' };

/** Description for gallery photos saved without one, e.g. "Dukaan ki photo, <shop>, Baghauli". */
const galleryAlt = (form, text) =>
  `${text || GALLERY_ALT[form.category] || 'Photo'}, ${siteConfig.name}, ${siteConfig.village}`;

/** Hindi translation block. The /hi/... page goes live only when Title AND Content are filled in. */
const hindiSection = (path) => ({
  title: 'हिंदी (Hindi version)',
  description: `Optional. Fill in Title and Content to publish a Hindi page at /hi${path} — write it yourself (no machine translation). Meta title defaults to "… – चश्मे की दुकान <your area>".`,
  fields: [
    { name: 'hi.title', label: 'शीर्षक (Title)', type: 'text', span: 2 },
    { name: 'hi.shortDescription', label: 'संक्षिप्त विवरण (Short description)', type: 'textarea', rows: 2, span: 2 },
    { name: 'hi.content', label: 'सामग्री (Content)', type: 'html', span: 2 },
    { name: 'hi.metaTitle', label: 'Meta title (Hindi)', type: 'text', hint: 'e.g. प्रोग्रेसिव लेंस – चश्मे की दुकान बघौली' },
    { name: 'hi.metaDescription', label: 'Meta description (Hindi)', type: 'textarea', rows: 2 },
  ],
});

export const RESOURCES = {
  products: {
    label: 'Products',
    singular: 'Product',
    endpoint: '/admin/products',
    titleKey: 'name',
    imageKey: 'images.0',
    publicPath: (d) => `/products/${d.slug}`,
    columns: [
      { key: 'name', label: 'Product', primary: true, sub: (d) => [d.brand?.name, d.sku].filter(Boolean).join(' · ') },
      { key: 'category.name', label: 'Category' },
      { key: 'price', label: 'Price', format: 'price', sub: (d) => (d.salePrice ? `Sale ₹${d.salePrice.toLocaleString('en-IN')}` : '') },
      { key: 'stock', label: 'Stock' },
    ],
    filters: [{ key: 'isFeatured', label: 'Featured only', value: 'true' }],
    defaults: { gender: 'unisex', isActive: true, isFeatured: false, stock: 0, images: [], colorVariants: [], specifications: [], tags: [] },
    sections: [
      {
        title: 'Basic details',
        fields: [
          { name: 'name', label: 'Product name', type: 'text', required: true, span: 2 },
          { name: 'sku', label: 'SKU', type: 'text', required: true, hint: 'Letters, numbers, - and _ (e.g. RB-3025-GLD)' },
          slugField,
          { name: 'category', label: 'Category', type: 'relation', endpoint: '/admin/categories', required: true, placeholder: 'Choose a category' },
          { name: 'brand', label: 'Brand', type: 'relation', endpoint: '/admin/brands' },
        ],
      },
      {
        title: 'Price & stock',
        fields: [
          { name: 'price', label: 'MRP', type: 'number', prefix: '₹', required: true, min: 0 },
          { name: 'salePrice', label: 'Sale price', type: 'number', prefix: '₹', nullable: true, min: 0, hint: 'Must be lower than MRP. Leave blank for no discount.' },
          { name: 'stock', label: 'Stock quantity', type: 'number', min: 0 },
        ],
      },
      {
        title: 'Photos',
        fields: [{ name: 'images', label: 'Product images', type: 'images', folder: 'products', span: 2 }],
      },
      {
        title: 'Frame details',
        fields: [
          { name: 'gender', label: 'Gender', type: 'select', options: GENDERS },
          { name: 'frameType', label: 'Frame type', type: 'select', options: FRAME_TYPES, nullable: true },
          { name: 'frameShape', label: 'Frame shape', type: 'select', options: FRAME_SHAPES, nullable: true },
          { name: 'frameMaterial', label: 'Material', type: 'select', options: FRAME_MATERIALS, nullable: true },
          { name: 'size.label', label: 'Frame size', type: 'select', options: FRAME_SIZES, nullable: true },
          { name: 'size.lensWidth', label: 'Lens width (mm)', type: 'number', min: 0 },
          { name: 'size.bridgeWidth', label: 'Bridge width (mm)', type: 'number', min: 0 },
          { name: 'size.templeLength', label: 'Temple length (mm)', type: 'number', min: 0 },
          { name: 'colorVariants', label: 'Colours available (with stock)', type: 'colors', span: 2 },
        ],
      },
      {
        title: 'Description',
        fields: [
          { name: 'shortDescription', label: 'Short description', type: 'textarea', rows: 2, span: 2 },
          { name: 'description', label: 'Full description', type: 'html', span: 2 },
          { name: 'specifications', label: 'Specifications', type: 'keyvalue', span: 2 },
          { name: 'tags', label: 'Tags', type: 'tags', span: 2 },
        ],
      },
      {
        title: 'Visibility',
        fields: [
          { name: 'isActive', label: 'Show on website', type: 'boolean' },
          { name: 'isFeatured', label: 'Featured / Bestseller', type: 'boolean', hint: 'Shown on the homepage' },
        ],
      },
      seoSection,
    ],
  },

  categories: {
    label: 'Categories',
    singular: 'Category',
    endpoint: '/admin/categories',
    titleKey: 'name',
    imageKey: 'image',
    publicPath: (d) => `/${d.slug}`,
    columns: [
      { key: 'name', label: 'Category', primary: true, sub: (d) => (d.parent?.name ? `in ${d.parent.name}` : 'Top level') },
      { key: 'order', label: 'Order' },
    ],
    defaults: { isActive: true, showInMenu: true, order: 0 },
    sections: [
      {
        title: 'Details',
        fields: [
          { name: 'name', label: 'Name', type: 'text', required: true },
          slugField,
          { name: 'parent', label: 'Parent category', type: 'relation', endpoint: '/admin/categories', placeholder: '— Top level —' },
          { name: 'order', label: 'Display order', type: 'number', min: 0 },
          { name: 'shortDescription', label: 'Short description', type: 'textarea', rows: 2, span: 2 },
          { name: 'description', label: 'Description', type: 'html', span: 2 },
        ],
      },
      { title: 'Image', fields: [{ name: 'image', label: 'Category image', type: 'image', folder: 'categories' }] },
      {
        title: 'Visibility',
        fields: [
          { name: 'isActive', label: 'Show on website', type: 'boolean' },
          { name: 'showInMenu', label: 'Show in menu', type: 'boolean' },
        ],
      },
      hindiSection('/<slug>'),
      seoSection,
    ],
  },

  brands: {
    label: 'Brands',
    singular: 'Brand',
    endpoint: '/admin/brands',
    titleKey: 'name',
    imageKey: 'logo',
    imageFit: 'contain',
    publicPath: (d) => `/brands/${d.slug}`,
    columns: [
      { key: 'name', label: 'Brand', primary: true, sub: (d) => d.website || '' },
      { key: 'order', label: 'Order' },
    ],
    defaults: { isActive: true, isFeatured: false, order: 0 },
    sections: [
      {
        title: 'Details',
        fields: [
          { name: 'name', label: 'Brand name', type: 'text', required: true },
          slugField,
          { name: 'website', label: 'Website', type: 'url', placeholder: 'https://' },
          { name: 'order', label: 'Display order', type: 'number', min: 0 },
          { name: 'description', label: 'Description', type: 'html', span: 2 },
        ],
      },
      { title: 'Logo', fields: [{ name: 'logo', label: 'Brand logo', type: 'image', folder: 'brands', hint: 'PNG with transparent background works best' }] },
      {
        title: 'Visibility',
        fields: [
          { name: 'isActive', label: 'Show on website', type: 'boolean' },
          { name: 'isFeatured', label: 'Featured brand', type: 'boolean' },
        ],
      },
      seoSection,
    ],
  },

  services: {
    label: 'Services',
    singular: 'Service',
    endpoint: '/admin/services',
    titleKey: 'title',
    imageKey: 'image',
    publicPath: (d) => `/services/${d.slug}`,
    columns: [
      { key: 'title', label: 'Service', primary: true, sub: (d) => d.priceLabel || '' },
      { key: 'duration', label: 'Duration' },
      { key: 'order', label: 'Order' },
    ],
    defaults: { isActive: true, isBookable: true, isFeatured: false, order: 0 },
    sections: [
      {
        title: 'Details',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true },
          slugField,
          { name: 'priceLabel', label: 'Price label', type: 'text', placeholder: 'e.g. Free / Starting at ₹1,499' },
          { name: 'price', label: 'Price', type: 'number', prefix: '₹', nullable: true },
          { name: 'duration', label: 'Duration', type: 'text', placeholder: 'e.g. 20 minutes' },
          { name: 'order', label: 'Display order', type: 'number', min: 0 },
          { name: 'shortDescription', label: 'Short description', type: 'textarea', rows: 2, span: 2 },
          { name: 'content', label: 'Full description', type: 'html', span: 2 },
        ],
      },
      { title: 'Image', fields: [{ name: 'image', label: 'Service image', type: 'image', folder: 'services', altFrom: 'title' }] },
      {
        title: 'Visibility',
        fields: [
          { name: 'isActive', label: 'Show on website', type: 'boolean' },
          { name: 'isBookable', label: 'Can be booked online', type: 'boolean' },
          { name: 'isFeatured', label: 'Featured', type: 'boolean' },
        ],
      },
      hindiSection('/services/<slug>'),
      seoSection,
    ],
  },

  offers: {
    label: 'Offers',
    singular: 'Offer',
    endpoint: '/admin/offers',
    titleKey: 'title',
    imageKey: 'image',
    columns: [
      { key: 'title', label: 'Offer', primary: true, sub: (d) => (d.couponCode ? `Code: ${d.couponCode}` : '') },
      { key: 'endDate', label: 'Ends', format: 'date' },
    ],
    defaults: { isActive: true, order: 0 },
    sections: [
      {
        title: 'Offer',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true, span: 2 },
          { name: 'subtitle', label: 'Description', type: 'textarea', rows: 2, span: 2 },
          { name: 'couponCode', label: 'Coupon code', type: 'text' },
          { name: 'buttonText', label: 'Button text', type: 'text', placeholder: 'Shop the offer' },
          { name: 'link', label: 'Button link', type: 'text', placeholder: '/eyeglasses' },
          { name: 'order', label: 'Display order', type: 'number', min: 0 },
          { name: 'startDate', label: 'Starts', type: 'date' },
          { name: 'endDate', label: 'Ends', type: 'date' },
        ],
      },
      { title: 'Image', fields: [{ name: 'image', label: 'Offer image', type: 'image', folder: 'offers', altFrom: 'title', required: true }] },
      { title: 'Visibility', fields: [{ name: 'isActive', label: 'Show on website', type: 'boolean' }] },
    ],
  },

  testimonials: {
    label: 'Testimonials',
    singular: 'Testimonial',
    endpoint: '/admin/testimonials',
    titleKey: 'customerName',
    imageKey: 'photo',
    searchHint: 'Search by name',
    columns: [
      { key: 'customerName', label: 'Customer', primary: true, sub: (d) => d.location || '' },
      { key: 'rating', label: 'Rating', format: 'stars' },
    ],
    defaults: { isActive: true, rating: 5, order: 0 },
    sections: [
      {
        title: 'Review',
        fields: [
          { name: 'customerName', label: 'Customer name', type: 'text', required: true },
          { name: 'location', label: 'Location', type: 'text', placeholder: 'e.g. Andheri West' },
          { name: 'rating', label: 'Rating', type: 'rating' },
          { name: 'source', label: 'Source', type: 'text', placeholder: 'e.g. Google' },
          { name: 'review', label: 'Review', type: 'textarea', rows: 4, required: true, span: 2 },
          { name: 'order', label: 'Display order', type: 'number', min: 0 },
        ],
      },
      { title: 'Photo (optional)', fields: [{ name: 'photo', label: 'Customer photo', type: 'image', folder: 'testimonials', altFrom: 'customerName' }] },
      { title: 'Visibility', fields: [{ name: 'isActive', label: 'Show on website', type: 'boolean' }] },
    ],
  },

  faqs: {
    label: 'FAQs',
    singular: 'FAQ',
    endpoint: '/admin/faqs',
    titleKey: 'question',
    columns: [
      { key: 'question', label: 'Question', primary: true },
      { key: 'category', label: 'Category' },
      { key: 'order', label: 'Order' },
    ],
    defaults: { isActive: true, category: 'general', order: 0 },
    sections: [
      {
        title: 'Question',
        fields: [
          { name: 'question', label: 'Question', type: 'text', required: true, span: 2 },
          { name: 'answer', label: 'Answer', type: 'html', required: true, span: 2 },
          { name: 'category', label: 'Category', type: 'text', placeholder: 'general' },
          { name: 'order', label: 'Display order', type: 'number', min: 0 },
        ],
      },
      { title: 'Visibility', fields: [{ name: 'isActive', label: 'Show on website', type: 'boolean' }] },
    ],
  },

  gallery: {
    label: 'Gallery',
    singular: 'Gallery photo',
    multiUpload: true,
    endpoint: '/admin/gallery',
    intro: 'Photos uploaded here from the live admin panel appear on the Home page within about 5 minutes. The photo with the lowest display order in the “Store” album comes first in the slider.',
    titleKey: 'caption',
    imageKey: 'image',
    columns: [
      { key: 'caption', label: 'Photo', primary: true },
      { key: 'category', label: 'Album' },
      { key: 'order', label: 'Order' },
    ],
    defaults: { isActive: true, category: 'store', order: 0 },
    sections: [
      {
        title: 'Photo',
        fields: [
          { name: 'image', label: 'Image', type: 'image', folder: 'gallery', altFrom: 'caption', altFallback: galleryAlt, aiAlt: true, required: true, span: 2 },
          { name: 'caption', label: 'Caption', type: 'text' },
          {
            name: 'category',
            label: 'Album',
            type: 'select',
            options: [
              { value: 'store', label: 'Store — shop photos' },
              { value: 'products', label: 'Products — frames & displays' },
              { value: 'events', label: 'Events — eye camps etc.' },
            ],
          },
          { name: 'order', label: 'Display order', type: 'number', min: 0 },
        ],
      },
      { title: 'Visibility', fields: [{ name: 'isActive', label: 'Show on website', type: 'boolean' }] },
    ],
  },

  blogs: {
    label: 'Blog posts',
    singular: 'Blog post',
    endpoint: '/admin/blogs',
    titleKey: 'title',
    imageKey: 'coverImage',
    publicPath: (d) => `/blog/${d.slug}`,
    noToggle: true,
    columns: [
      { key: 'title', label: 'Post', primary: true, sub: (d) => d.authorName || '' },
      { key: 'status', label: 'Status', format: 'badge' },
      { key: 'publishedAt', label: 'Published', format: 'date' },
    ],
    defaults: { status: 'draft', isFeatured: false, tags: [] },
    sections: [
      {
        title: 'Post',
        fields: [
          { name: 'title', label: 'Title', type: 'text', required: true, span: 2 },
          slugField,
          { name: 'category', label: 'Category', type: 'relation', endpoint: '/admin/blog-categories' },
          { name: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 2, span: 2 },
          { name: 'content', label: 'Content', type: 'html', span: 2 },
          { name: 'authorName', label: 'Author', type: 'text' },
          { name: 'tags', label: 'Tags', type: 'tags' },
        ],
      },
      { title: 'Cover image', fields: [{ name: 'coverImage', label: 'Cover image', type: 'image', folder: 'blog', altFrom: 'title' }] },
      {
        title: 'Publishing',
        fields: [
          { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
          { name: 'publishedAt', label: 'Publish date', type: 'date' },
          { name: 'isFeatured', label: 'Featured post', type: 'boolean' },
        ],
      },
      hindiSection('/blog/<slug>'),
      seoSection,
    ],
  },
};

RESOURCES.pages = {
  label: 'Pages',
  singular: 'Page',
  endpoint: '/admin/pages',
  titleKey: 'title',
  imageKey: 'coverImage',
  publicPath: (d) => `/${d.slug}`,
  noToggle: true,
  columns: [
    { key: 'title', label: 'Page', primary: true, sub: (d) => `/${d.slug || ''}` },
    { key: 'status', label: 'Status', format: 'badge' },
    { key: 'order', label: 'Order' },
  ],
  defaults: { status: 'draft', showInFooter: false, order: 0, sections: [] },
  sections: [
    {
      title: 'Page',
      fields: [
        { name: 'title', label: 'Title', type: 'text', required: true, span: 2 },
        slugField,
        { name: 'order', label: 'Display order', type: 'number', min: 0 },
        { name: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 2, span: 2 },
        { name: 'content', label: 'Content', type: 'html', span: 2 },
      ],
    },
    { title: 'Cover image', fields: [{ name: 'coverImage', label: 'Cover image', type: 'image', folder: 'pages', altFrom: 'title' }] },
    {
      title: 'Publishing',
      fields: [
        { name: 'status', label: 'Status', type: 'select', options: ['draft', 'published'] },
        { name: 'showInFooter', label: 'Link in footer', type: 'boolean' },
      ],
    },
    hindiSection('/<slug>'),
    seoSection,
  ],
};

RESOURCES.areas = {
  label: 'Area pages',
  singular: 'Area page',
  endpoint: '/admin/areas',
  titleKey: 'name',
  imageKey: 'image',
  publicPath: (d) => `/areas/${d.slug}`,
  qualityCheck: true,
  intro:
    'Create pages only for real nearby areas your customers come from. Each page needs at least 300 words written specifically about that area (landmarks, how to reach you, local needs). Copy-pasted pages with only the area name changed are flagged — Google treats them as doorway pages and can penalise the whole site.',
  columns: [
    { key: 'name', label: 'Area', primary: true, sub: (d) => (d.distanceFromShop != null ? `${d.distanceFromShop} km from shop` : '') },
    { key: 'quality.wordCount', label: 'Words', format: 'words' },
    { key: 'quality.maxSimilarity', label: 'Similarity', format: 'similarity', sub: (d) => (d.quality?.similarTo ? `vs ${d.quality.similarTo}` : '') },
  ],
  defaults: { isActive: false, order: 0, nearbyLandmarks: [] },
  sections: [
    {
      title: 'Area',
      fields: [
        { name: 'name', label: 'Area name', type: 'text', required: true, placeholder: 'e.g. Khalilabad Bazaar' },
        slugField,
        { name: 'distanceFromShop', label: 'Distance from shop (km)', type: 'number', min: 0, step: 0.1 },
        { name: 'travelTime', label: 'Travel time', type: 'text', placeholder: 'e.g. 10 min by auto' },
        { name: 'nearbyLandmarks', label: 'Nearby landmarks', type: 'tags', span: 2, placeholder: 'Railway station, Tehsil office, Main market' },
        { name: 'order', label: 'Display order', type: 'number', min: 0 },
      ],
    },
    {
      title: 'Unique content',
      description: 'Write about this specific area: how to reach the shop from here, local landmarks, who you serve here, common eye-care needs. Minimum 300 words.',
      fields: [{ name: 'uniqueContent', label: 'Content', type: 'html', span: 2 }],
    },
    { title: 'Image', fields: [{ name: 'image', label: 'Area / route photo', type: 'image', folder: 'areas', altFrom: 'name' }] },
    { title: 'Visibility', fields: [{ name: 'isActive', label: 'Publish this area page', type: 'boolean', hint: 'Keep off until the content is unique and long enough' }] },
    hindiSection('/areas/<slug>'),
    seoSection,
  ],
};

export const RESOURCE_KEYS = Object.keys(RESOURCES);
