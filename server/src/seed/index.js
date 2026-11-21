/**
 * Seed script.
 *
 *   npm run seed          Idempotent: creates/updates the superadmin, missing settings,
 *                         and sample content only for empty collections.
 *   npm run seed:fresh    Wipes ALL collections (and seed images) first, then seeds everything.
 */
import mongoose from 'mongoose';
import env from '../config/env.js';
import { connectDB } from '../config/db.js';
import {
  Admin,
  Appointment,
  Blog,
  BlogCategory,
  Brand,
  Category,
  Enquiry,
  FAQ,
  Gallery,
  HomePage,
  Media,
  Offer,
  Page,
  Product,
  Redirect,
  SEOSettings,
  Service,
  SiteSettings,
  Testimonial,
} from '../models/index.js';
import { deleteImage } from '../services/storage.service.js';
import logger from '../utils/logger.js';
import * as data from './data.js';
import { PALETTES, makeImage } from './images.js';

const fresh = process.argv.includes('--fresh');

const isEmpty = async (Model) => (await Model.estimatedDocumentCount()) === 0;

const wipe = async () => {
  logger.warn('--fresh: deleting all data');
  const media = await Media.find().lean();
  await Promise.all(media.map((m) => deleteImage(m.publicId, m.provider)));
  const models = [Admin, Appointment, Blog, BlogCategory, Brand, Category, Enquiry, FAQ, Gallery, HomePage, Media, Offer, Page, Product, Redirect, SEOSettings, Service, SiteSettings, Testimonial];
  await Promise.all(models.map((M) => M.deleteMany({})));
};

const seedAdmin = async () => {
  let admin = await Admin.findOne({ email: env.SEED_ADMIN_EMAIL });
  if (!admin) {
    admin = await Admin.create({ name: env.SEED_ADMIN_NAME, email: env.SEED_ADMIN_EMAIL, password: env.SEED_ADMIN_PASSWORD, role: 'superadmin' });
    logger.info(`Superadmin created: ${admin.email}`);
  } else {
    logger.info(`Superadmin exists: ${admin.email} (password unchanged)`);
  }
  return admin;
};

const seedSettings = async (admin) => {
  if (!(await SiteSettings.exists({ key: 'site' }))) {
    const logo = await makeImage(
      { ...pal('blue'), width: 600, height: 200, title: '', showGlasses: true, shape: 'round' },
      { alt: `${data.siteSettings.shopName} logo`, filename: 'logo', uploadedBy: admin._id }
    );
    await SiteSettings.create({ key: 'site', ...data.siteSettings, logo, favicon: { ...logo, alt: 'Favicon' } });
    logger.info('Site settings created');
  }
  if (!(await SEOSettings.exists({ key: 'seo' }))) {
    const ogImage = await makeImage(
      { ...pal('blue'), width: 1200, height: 630, title: data.siteSettings.shopName, subtitle: data.siteSettings.tagline, shape: 'round' },
      { alt: `${data.siteSettings.shopName} – optical shop`, filename: 'og-default', uploadedBy: admin._id }
    );
    await SEOSettings.create({ key: 'seo', ...data.seoSettings, ogImage });
    logger.info('SEO settings created');
  }
};

const pal = (name) => ({ from: PALETTES[name][0], to: PALETTES[name][1] });

const seedCategories = async (admin) => {
  const map = new Map();
  if (!(await isEmpty(Category))) {
    (await Category.find().lean()).forEach((c) => map.set(c.slug, c._id));
    return map;
  }
  for (const root of data.categories) {
    const image = await makeImage(
      { ...pal(root.palette), title: root.name, shape: root.shape },
      { alt: `${root.name} collection`, filename: root.key, folder: 'categories', uploadedBy: admin._id }
    );
    const parent = await Category.create({
      name: root.name,
      slug: root.key,
      shortDescription: root.shortDescription,
      description: root.description,
      image,
      order: root.order,
      seo: { metaTitle: `${root.name} in ${data.siteSettings.address.city}`, metaDescription: root.shortDescription },
    });
    map.set(root.key, parent._id);
    for (const child of root.children || []) {
      const childImage = await makeImage(
        { ...pal(child.palette), title: child.name, shape: child.shape },
        { alt: `${child.name} collection`, filename: child.key, folder: 'categories', uploadedBy: admin._id }
      );
      const doc = await Category.create({ name: child.name, slug: child.key, parent: parent._id, image: childImage, order: child.order });
      map.set(child.key, doc._id);
    }
  }
  logger.info(`Categories: ${map.size}`);
  return map;
};

const seedBrands = async (admin) => {
  const map = new Map();
  if (!(await isEmpty(Brand))) {
    (await Brand.find().lean()).forEach((b) => map.set(b.name, b._id));
    return map;
  }
  for (const b of data.brands) {
    const logo = await makeImage(
      { ...pal('light'), width: 600, height: 300, title: b.name, showGlasses: false, dark: true },
      { alt: `${b.name} logo`, filename: b.name, folder: 'brands', uploadedBy: admin._id }
    );
    const doc = await Brand.create({
      name: b.name,
      logo,
      isFeatured: !!b.isFeatured,
      order: b.order,
      description: `<p>Shop genuine ${b.name} eyewear at ${data.siteSettings.shopName}, ${data.siteSettings.address.area}.</p>`,
    });
    map.set(b.name, doc._id);
  }
  logger.info(`Brands: ${map.size}`);
  return map;
};

const seedProducts = async (admin, categoryMap, brandMap) => {
  if (!(await isEmpty(Product))) return [];
  const created = [];
  for (const p of data.products) {
    const images = [];
    for (let i = 0; i < 2; i += 1) {
      images.push(
        await makeImage(
          { ...pal(i === 0 ? 'light' : p.palette), title: i === 0 ? '' : p.name.split(' ').slice(0, 3).join(' '), shape: p.drawShape, dark: i === 0, lensTint: p.tint },
          { alt: `${p.name} – ${i === 0 ? 'front view' : 'angle view'}`, filename: `${p.sku}-${i + 1}`, folder: 'products', uploadedBy: admin._id }
        )
      );
    }
    const doc = await Product.create({
      name: p.name,
      sku: p.sku,
      brand: brandMap.get(p.brand),
      category: categoryMap.get(p.category),
      gender: p.gender,
      frameType: p.frameType ?? null,
      frameShape: p.frameShape ?? null,
      frameMaterial: p.frameMaterial ?? null,
      colorVariants: (p.colors || []).map((c) => ({ ...c, stock: Math.ceil((p.stock || 0) / (p.colors.length || 1)) })),
      size: p.size,
      price: p.price,
      salePrice: p.salePrice ?? null,
      images,
      shortDescription: p.shortDescription,
      description: `<p>${p.shortDescription}</p><p>Visit ${data.siteSettings.shopName} in ${data.siteSettings.address.area} for a free eye test and expert fitting. Available with single vision, progressive and blue-cut lenses.</p>`,
      specifications: p.noFrame
        ? [{ key: 'Brand', value: p.brand }, ...(p.extraSpecs || [])]
        : [
            { key: 'Brand', value: p.brand },
            { key: 'Frame Material', value: p.frameMaterial },
            { key: 'Frame Shape', value: p.frameShape },
            ...(p.size ? [{ key: 'Size (Lens-Bridge-Temple)', value: `${p.size.lensWidth}-${p.size.bridgeWidth}-${p.size.templeLength} mm` }] : []),
            ...glassesSpecsFor(p),
          ],
      tags: p.tags || [],
      stock: p.colors?.length ? 0 : p.stock,
      isFeatured: !!p.isFeatured,
    });
    created.push(doc);
  }
  logger.info(`Products: ${created.length}`);
  return created;
};

const glassesSpecsFor = (p) => [
  { key: 'Lens Options', value: 'Single vision, progressive, blue-cut, photochromic' },
  { key: 'Warranty', value: '1 year manufacturer warranty' },
  ...(p.extraSpecs || []),
];

const seedServices = async (admin) => {
  if (!(await isEmpty(Service))) return;
  for (const [i, s] of data.services.entries()) {
    const image = await makeImage(
      { ...pal(s.palette), title: s.title, shape: 'round' },
      { alt: s.title, filename: s.title, folder: 'services', uploadedBy: admin._id }
    );
    await Service.create({
      title: s.title,
      icon: s.icon,
      image,
      shortDescription: s.shortDescription,
      content: s.content,
      priceLabel: s.priceLabel,
      duration: s.duration,
      isBookable: s.isBookable ?? true,
      isFeatured: !!s.isFeatured,
      order: i + 1,
      seo: { metaDescription: s.shortDescription },
    });
  }
  logger.info(`Services: ${data.services.length}`);
};

const seedSimple = async (admin) => {
  if (await isEmpty(FAQ)) {
    await FAQ.insertMany(data.faqs.map((f, i) => ({ ...f, order: i + 1 })));
    logger.info(`FAQs: ${data.faqs.length}`);
  }
  if (await isEmpty(Testimonial)) {
    await Testimonial.insertMany(data.testimonials.map((t, i) => ({ ...t, order: i + 1, source: 'Google' })));
    logger.info(`Testimonials: ${data.testimonials.length}`);
  }
  if (await isEmpty(Page)) {
    for (const p of data.pages) await Page.create({ ...p, status: 'published', seo: { metaDescription: p.excerpt } });
    logger.info(`Pages: ${data.pages.length}`);
  }
  if (await isEmpty(Offer)) {
    for (const [i, o] of data.offers.entries()) {
      const image = await makeImage(
        { ...pal(o.palette), width: 1600, height: 600, title: o.title, subtitle: o.subtitle, shape: 'wayfarer' },
        { alt: o.title, filename: o.title, folder: 'offers', uploadedBy: admin._id }
      );
      const { palette, ...rest } = o;
      await Offer.create({ ...rest, image, order: i + 1 });
    }
    logger.info(`Offers: ${data.offers.length}`);
  }
  if (await isEmpty(Gallery)) {
    for (const [i, g] of data.gallery.entries()) {
      const image = await makeImage(
        { ...pal(g.palette), width: 1200, height: 900, title: g.caption, shape: 'rectangle' },
        { alt: g.caption, filename: g.caption, folder: 'gallery', uploadedBy: admin._id }
      );
      await Gallery.create({ image, caption: g.caption, category: g.category, order: i + 1 });
    }
    logger.info(`Gallery: ${data.gallery.length}`);
  }
};

const seedBlog = async (admin) => {
  if (!(await isEmpty(BlogCategory))) return;
  const catMap = new Map();
  for (const [i, c] of data.blogCategories.entries()) {
    const doc = await BlogCategory.create({ ...c, order: i + 1 });
    catMap.set(c.name, doc._id);
  }
  for (const [i, b] of data.blogs.entries()) {
    const coverImage = await makeImage(
      { ...pal(b.palette), width: 1200, height: 630, title: b.title, shape: 'round' },
      { alt: b.title, filename: b.title, folder: 'blog', uploadedBy: admin._id }
    );
    await Blog.create({
      title: b.title,
      excerpt: b.excerpt,
      content: b.content,
      coverImage,
      category: catMap.get(b.category),
      tags: b.tags,
      author: admin._id,
      authorName: 'Dr. Neha Kulkarni (Optometrist)',
      status: 'published',
      publishedAt: new Date(Date.now() - (data.blogs.length - i) * 7 * 86400000),
      seo: { metaDescription: b.excerpt },
    });
  }
  logger.info(`Blog: ${data.blogCategories.length} categories, ${data.blogs.length} posts`);
};

const seedHomepage = async (admin) => {
  if (await HomePage.exists({ key: 'home' })) return;
  const s = data.siteSettings;
  const slide = async (title, subtitle, palette, shape, file) =>
    makeImage(
      { ...pal(palette), width: 1920, height: 800, title: '', shape, showGlasses: true },
      { alt: title, filename: file, folder: 'homepage', uploadedBy: admin._id }
    );

  const sections = [
    {
      type: 'hero',
      content: {
        autoplay: true,
        interval: 6,
        slides: [
          {
            image: await slide('Free computerised eye test', '', 'blue', 'round', 'hero-1'),
            heading: `Your Trusted Optical Shop in ${s.address.area}`,
            subheading: 'Free computerised eye test, 1,500+ branded frames and same-day glasses.',
            ctaText: 'Book Free Eye Test',
            ctaLink: '/book-appointment',
            secondaryCtaText: 'Shop Eyeglasses',
            secondaryCtaLink: '/eyeglasses',
          },
          {
            image: await slide('Branded sunglasses', '', 'amber', 'aviator', 'hero-2'),
            heading: 'Branded Sunglasses with 100% UV Protection',
            subheading: 'Ray-Ban, Oakley, Carrera and more – prescription options available.',
            ctaText: 'Shop Sunglasses',
            ctaLink: '/sunglasses',
          },
        ],
      },
    },
    {
      type: 'usp',
      content: {
        items: [
          { icon: 'eye', title: 'Free Eye Test', text: 'By qualified optometrists' },
          { icon: 'badge-check', title: '100% Genuine Brands', text: 'Authorised retailer' },
          { icon: 'zap', title: 'Same-Day Glasses', text: 'On most single-vision lenses' },
          { icon: 'wrench', title: 'Free Adjustments', text: 'Lifetime frame service' },
        ],
      },
    },
    { type: 'featuredCategories', heading: 'Shop by Category', subheading: 'Eyewear for every need and every age', content: { categoryIds: [], limit: 5 } },
    { type: 'featuredProducts', heading: 'Trending Eyewear', subheading: 'Handpicked bestsellers from our store', content: { productIds: [], limit: 8 } },
    { type: 'offers', heading: 'Current Offers', content: { limit: 2 } },
    { type: 'services', heading: 'Our Eye Care Services', subheading: `Complete vision care under one roof in ${s.address.area}`, content: { limit: 6 } },
    {
      type: 'stats',
      content: {
        items: [
          { value: 15, suffix: '+', label: 'Years of experience' },
          { value: 50000, suffix: '+', label: 'Happy customers' },
          { value: 1500, suffix: '+', label: 'Frames in store' },
          { value: 25, suffix: '+', label: 'Premium brands' },
        ],
      },
    },
    { type: 'brands', heading: 'Brands We Carry', content: { limit: 12 } },
    { type: 'testimonials', heading: 'What Our Customers Say', content: { limit: 6 } },
    {
      type: 'googleReview',
      heading: 'Loved our service?',
      content: { text: 'Your review helps other families in Mumbai find trusted eye care.', buttonText: 'Review us on Google' },
    },
    { type: 'faq', heading: 'Frequently Asked Questions', content: { limit: 6 } },
    {
      type: 'cta',
      heading: 'Book Your Free Eye Test Today',
      content: {
        text: `Visit ${s.shopName}, ${s.address.area} – walk in or book a slot online.`,
        buttonText: 'Book Appointment',
        buttonLink: '/book-appointment',
        secondaryButtonText: 'Call Us',
        secondaryButtonLink: `tel:${s.phone.replace(/\s/g, '')}`,
      },
    },
  ].map((sec, i) => ({ isActive: true, order: i, ...sec }));

  await HomePage.create({ key: 'home', sections });
  logger.info(`Homepage sections: ${sections.length}`);
};

const run = async () => {
  await connectDB();
  if (fresh) await wipe();
  const admin = await seedAdmin();
  await seedSettings(admin);
  const categoryMap = await seedCategories(admin);
  const brandMap = await seedBrands(admin);
  await seedProducts(admin, categoryMap, brandMap);
  await seedServices(admin);
  await seedSimple(admin);
  await seedBlog(admin);
  await seedHomepage(admin);
  logger.info('Seed complete ✔');
  logger.info(`Login: ${env.SEED_ADMIN_EMAIL} / ${fresh || (await Admin.countDocuments()) === 1 ? env.SEED_ADMIN_PASSWORD : '(existing password)'}`);
};

run()
  .catch((err) => {
    logger.error(`Seed failed: ${err.stack || err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
