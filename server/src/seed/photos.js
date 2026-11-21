/**
 * Replaces the generated placeholder images with real photography.
 *
 *   npm run seed:photos
 *
 * Photos are free-to-use images from Unsplash (https://unsplash.com/license).
 * Each one is downloaded, smart-cropped to the slot's aspect ratio, stored through the
 * regular storage service (local WebP or Cloudinary) and registered in the media library,
 * so admins can swap any of them later from the panel.
 *
 * Source ids: "photo-<id>" = images.unsplash.com CDN id, anything else = unsplash.com photo slug.
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { connectDB } from '../config/db.js';
import logger from '../utils/logger.js';
import { uploadImage, deleteImage } from '../services/storage.service.js';
import { Media, SiteSettings, Category, Product, Brand, Service, Offer, Gallery, Blog, HomePage } from '../models/index.js';

// Target sizes per slot (width x height)
const SIZE = {
  hero: [2000, 1100],
  category: [1200, 1200],
  product: [1200, 1500],
  service: [1600, 1000],
  offer: [1600, 1000],
  gallery: [1400, 1050],
  blog: [1600, 900],
};

const HERO = [
  { src: '8G-9enXvoiY', alt: 'Inside our eyewear boutique' },
  { src: 'photo-1577803645773-f96470509666', alt: 'Branded sunglasses with UV protection' },
];

const CATEGORIES = {
  eyeglasses: { src: '90uVYog2FKE', alt: 'Woman adjusting her tortoiseshell eyeglasses' },
  sunglasses: { src: 'UGR7ArHKqcc', alt: 'Woman wearing round sunglasses' },
  'contact-lenses': { src: 'gW7RY0R8f2M', alt: 'Colourful contact lens cases' },
  'computer-glasses': { src: 'JpYWVC_dnLw', alt: 'Man in glasses working on a laptop' },
  'kids-eyewear': { src: '__VBBWz-ywg', alt: 'Smiling toddler wearing eyeglasses' },
  'mens-eyeglasses': { src: 'rxv21vABFVU', alt: 'Man wearing black-framed glasses' },
  'womens-eyeglasses': { src: 'fLhghqC2Jp4', alt: 'Woman wearing clear-framed glasses' },
  'kids-eyeglasses': { src: 'xZJK3Dp65OU', alt: 'Boy in glasses doing homework' },
  'mens-sunglasses': { src: 'WGpFhEQrR2M', alt: 'Man wearing aviator sunglasses' },
  'womens-sunglasses': { src: 'ZU58hHD4HLg', alt: 'Woman wearing round tinted sunglasses' },
};

// Matched by SKU prefix / name keyword → [front, alternate]
const PRODUCTS = [
  { match: /clubmaster/i, imgs: ['photo-1574258495973-f010dfbb5371', 'photo-1591076482161-42ce6da69f67'] },
  { match: /titanium/i, imgs: ['Lu_OVy61lzQ', 'mlQ_4Ff6YSM'] },
  { match: /cat-eye/i, imgs: ['rTjFwFmha9E', 'GwglcplmXDs'] },
  { match: /round metal/i, imgs: ['photo-1614715838608-dd527c46231d', 'HsTnjCVQ798'] },
  { match: /kids flexi/i, imgs: ['photo-1625591339971-4c9a87a66871', 'xZJK3Dp65OU'] },
  { match: /aviator/i, imgs: ['MivM1hirbUI', 'tzA2MfnYSb0'] },
  { match: /holbrook/i, imgs: ['photo-1572635196237-14b3f281503f', 'y4n41Lh-fTQ'] },
  { match: /butterfly/i, imgs: ['photo-1508296695146-257a814070b4', 'photo-1509695507497-903c140c43b0'] },
  { match: /soflens/i, imgs: ['KJOAin3cego', 'gW7RY0R8f2M'] },
  { match: /acuvue/i, imgs: ['gW7RY0R8f2M', 'KJOAin3cego'] },
  { match: /bluecut pro/i, imgs: ['HyoRyMAVpNA', 'cYANposXbdg'] },
  { match: /bluecut kids/i, imgs: ['NtNBbiaqH1I', '__VBBWz-ywg'] },
];

const SERVICES = [
  { match: /eye test/i, src: 'fiHQ3-D45zo', alt: 'Phoropter used for eye examinations' },
  { match: /computer|blue/i, src: 'KAzgxInZXMo', alt: 'Man wearing glasses at his computer' },
  { match: /progressive/i, src: 'cMsdRjEApeo', alt: 'Smiling senior man wearing glasses' },
  { match: /contact/i, src: 'KJOAin3cego', alt: 'Contact lens pack' },
  { match: /kids/i, src: 'xZJK3Dp65OU', alt: 'Boy wearing glasses while studying' },
  { match: /repair|adjust/i, src: 'Bebn0qrGEfM', alt: 'Close-up of eyeglass nose pads' },
];

const OFFERS = [
  { match: /branded frames/i, src: 'FY6-bWUun9Q', alt: 'Designer frames on a stack of books' },
  { match: /computer/i, src: 'SUGAfF2CBr8', alt: 'Man in glasses using a laptop' },
];

const GALLERY = [
  { match: /our store/i, src: '8G-9enXvoiY', alt: 'Eyewear boutique interior' },
  { match: /testing room/i, src: 'cguXr4imkks', alt: 'Optometrist explaining an eye chart' },
  { match: /frame wall/i, src: 'xP3HN3sOUrw', alt: 'Illuminated eyewear display' },
  { match: /camp/i, src: '20Y6Ib1KCXM', alt: 'Free eye check camp' },
];

const BLOGS = [
  { match: /how often/i, src: 'jnRAF4U_V5A', alt: 'Illuminated eye test chart' },
  { match: /face shape/i, src: 'GwglcplmXDs', alt: 'Woman trying on statement frames' },
  { match: /blue-light/i, src: 'uTi9PhSJPm8', alt: 'Laptop with eyeglasses beside it' },
];

const BRANDS = {
  'ray-ban': { family: 'Georgia, serif', style: 'italic', weight: 700 },
  oakley: { family: 'Helvetica Neue, Arial, sans-serif', weight: 800, spacing: 6, upper: true },
  'vogue-eyewear': { family: 'Didot, Georgia, serif', weight: 400, spacing: 10, upper: true, text: 'Vogue' },
  'titan-eyeplus': { family: 'Helvetica Neue, Arial, sans-serif', weight: 300, spacing: 4, upper: true },
  fastrack: { family: 'Futura, Helvetica, sans-serif', weight: 700, spacing: 2, upper: true },
  carrera: { family: 'Futura, Helvetica, sans-serif', weight: 500, spacing: 12, upper: true },
  'bausch-lomb': { family: 'Georgia, serif', weight: 400 },
  acuvue: { family: 'Helvetica Neue, Arial, sans-serif', weight: 700, spacing: 3, upper: true },
};

/* ---------------------------------------------------------------- helpers */

const cache = new Map();
const urlFor = (src, width) =>
  src.startsWith('photo-')
    ? `https://images.unsplash.com/${src}?w=${width}&q=85&fm=jpg`
    : `https://unsplash.com/photos/${src}/download?force=true&w=${width}`;

const download = async (src) => {
  if (cache.has(src)) return cache.get(src);
  const res = await fetch(urlFor(src, 2200), { redirect: 'follow' });
  if (!res.ok) throw new Error(`Download failed (${res.status}) for ${src}`);
  const buf = Buffer.from(await res.arrayBuffer());
  cache.set(src, buf);
  return buf;
};

const removeOld = async (image) => {
  if (!image?.publicId) return;
  const media = await Media.findOne({ publicId: image.publicId });
  // Only delete if no other document still points at it (seed reuses some images)
  try {
    await deleteImage(image.publicId, media?.provider || 'local');
  } catch {
    /* already gone */
  }
  if (media) await media.deleteOne();
};

const store = async (buffer, { alt, folder, filename }) => {
  const stored = await uploadImage(buffer, `${filename}.jpg`, folder);
  await Media.create({ ...stored, alt, folder });
  return { url: stored.url, alt, publicId: stored.publicId, width: stored.width, height: stored.height };
};

const photo = async (src, slot, meta) => {
  const [w, h] = SIZE[slot];
  const raw = await download(src);
  const cropped = await sharp(raw)
    .rotate()
    .resize(w, h, { fit: 'cover', position: sharp.strategy.attention })
    .jpeg({ quality: 88 })
    .toBuffer();
  return store(cropped, meta);
};

const svgToImage = async (svg, meta) => store(await sharp(Buffer.from(svg)).png().toBuffer(), meta);

const esc = (s = '') => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]);

/* ---------------------------------------------------------------- steps */

const used = new Set(); // publicIds already replaced this run (avoid double deletes)
const replace = async (oldImage, makeNew) => {
  const fresh = await makeNew();
  if (oldImage?.publicId && !used.has(oldImage.publicId)) {
    used.add(oldImage.publicId);
    await removeOld(oldImage);
  }
  return fresh;
};

const doSettings = async () => {
  const settings = await SiteSettings.findOne();
  if (!settings) return;
  const name = settings.shopName || 'Optical Shop';
  // Width grows with the name so long names never clip (≈34px per glyph at 68px Georgia)
  const logoW = Math.max(900, 240 + Math.ceil(name.length * 36));
  const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${logoW}" height="200" viewBox="0 0 ${logoW} 200">
    <circle cx="100" cy="100" r="78" fill="#0e1424"/>
    <circle cx="100" cy="100" r="77" fill="none" stroke="#c9a15a" stroke-opacity=".55" stroke-width="2"/>
    <g fill="none" stroke="#d9b97a" stroke-width="7" stroke-linecap="round">
      <circle cx="74" cy="104" r="19"/><circle cx="126" cy="104" r="19"/>
      <path d="M93 100 Q100 92 107 100"/><path d="M55 98 L44 92"/><path d="M145 98 L156 92"/>
    </g>
    <text x="210" y="112" font-family="Georgia, 'Times New Roman', serif" font-size="68" fill="#0e1424">${esc(name)}</text>
    <text x="213" y="152" font-family="Helvetica Neue, Arial, sans-serif" font-size="19" letter-spacing="7" fill="#956f37">OPTICIANS · EYE CARE</text>
  </svg>`;
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="100" fill="#0e1424"/>
    <g fill="none" stroke="#d9b97a" stroke-width="9" stroke-linecap="round">
      <circle cx="70" cy="104" r="24"/><circle cx="130" cy="104" r="24"/>
      <path d="M94 100 Q100 90 106 100"/><path d="M46 98 L32 90"/><path d="M154 98 L168 90"/>
    </g></svg>`;

  settings.logo = await replace(settings.logo, () =>
    svgToImage(logoSvg, { alt: `${name} logo`, folder: 'seed', filename: 'logo' })
  );
  settings.favicon = await replace(settings.favicon, () =>
    svgToImage(iconSvg, { alt: `${name} icon`, folder: 'seed', filename: 'favicon' })
  );
  await settings.save();
  logger.info('Logo & favicon updated');
};

const doCategories = async () => {
  for (const cat of await Category.find()) {
    const cfg = CATEGORIES[cat.slug];
    if (!cfg) continue;
    cat.image = await replace(cat.image, () =>
      photo(cfg.src, 'category', { alt: cfg.alt, folder: 'categories', filename: cat.slug })
    );
    await cat.save();
  }
  logger.info('Category images updated');
};

const doProducts = async () => {
  for (const p of await Product.find()) {
    const cfg = PRODUCTS.find((c) => c.match.test(p.name));
    if (!cfg) continue;
    const old = p.images || [];
    const next = [];
    for (let i = 0; i < cfg.imgs.length; i++) {
      next.push(
        await photo(cfg.imgs[i], 'product', {
          alt: `${p.name} – ${i === 0 ? 'front view' : 'lifestyle view'}`,
          folder: 'products',
          filename: `${p.sku || p.slug}-${i + 1}`.toLowerCase(),
        })
      );
    }
    for (const img of old) if (!used.has(img.publicId)) (used.add(img.publicId), await removeOld(img));
    p.images = next;
    await p.save();
  }
  logger.info('Product images updated');
};

const doList = async (Model, rules, field, slot, folder, keyField) => {
  for (const doc of await Model.find()) {
    const label = doc[keyField] || '';
    const cfg = rules.find((r) => r.match.test(label));
    if (!cfg) continue;
    doc[field] = await replace(doc[field], () =>
      photo(cfg.src, slot, { alt: cfg.alt, folder, filename: doc.slug || label.slice(0, 40) })
    );
    await doc.save();
  }
  logger.info(`${Model.modelName} images updated`);
};

/**
 * Official brand logos live in ./assets/brands/<slug>.svg (sourced from Wikimedia Commons,
 * where they are listed as public-domain text logos; trademarks remain with their owners).
 * Brands without a file get a typographic wordmark instead.
 */
const BRAND_ASSET_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'brands');

const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

/** Trims surrounding whitespace, then fits the mark large inside a 600x300 transparent canvas. */
const fitLogo = async (input, density = 300) => {
  const trimmed = await sharp(input, { density }).trim({ threshold: 10 }).png().toBuffer();
  const mark = await sharp(trimmed).resize(520, 200, { fit: 'inside', background: TRANSPARENT }).png().toBuffer();
  return sharp({ create: { width: 600, height: 300, channels: 4, background: TRANSPARENT } })
    .composite([{ input: mark, gravity: 'center' }])
    .png()
    .toBuffer();
};

const officialLogo = async (slug) => {
  try {
    return await fitLogo(await fs.readFile(path.join(BRAND_ASSET_DIR, `${slug}.svg`)));
  } catch {
    return null;
  }
};

const doBrands = async () => {
  let official = 0;
  for (const b of await Brand.find()) {
    const png = await officialLogo(b.slug);
    if (png) {
      b.logo = await replace(b.logo, () => store(png, { alt: `${b.name} logo`, folder: 'brands', filename: b.slug }));
      await b.save();
      official++;
      continue;
    }
    const st = BRANDS[b.slug] || { family: 'Georgia, serif', weight: 600 };
    let text = st.text || b.name;
    if (st.upper) text = text.toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 600 300">
      <text x="300" y="168" text-anchor="middle" font-family="${st.family}" font-size="${text.length > 12 ? 50 : 64}"
        font-weight="${st.weight}" font-style="${st.style || 'normal'}" letter-spacing="${st.spacing || 0}" fill="#0e1424">${esc(text)}</text>
    </svg>`;
    b.logo = await replace(b.logo, async () =>
      store(await fitLogo(Buffer.from(svg), 144), { alt: `${b.name} logo`, folder: 'brands', filename: b.slug })
    );
    await b.save();
  }
  logger.info(`Brand logos updated (${official} official, rest wordmarks)`);
};

const doHero = async () => {
  const home = await HomePage.findOne();
  const hero = home?.sections?.find((s) => s.type === 'hero');
  if (!hero?.content?.slides) return;
  const slides = hero.content.slides;
  for (let i = 0; i < slides.length && i < HERO.length; i++) {
    slides[i].image = await replace(slides[i].image, () =>
      photo(HERO[i].src, 'hero', { alt: HERO[i].alt, folder: 'homepage', filename: `hero-${i + 1}` })
    );
  }
  home.markModified('sections');
  await home.save();
  logger.info('Hero slides updated');
};

const run = async () => {
  await connectDB();
  await doSettings();
  if (process.argv.includes('--logo')) return logger.info('Logo regenerated ✔');
  await doBrands();
  if (process.argv.includes('--brands')) return logger.info('Brand logos regenerated ✔');
  await doHero();
  await doCategories();
  await doProducts();
  await doList(Service, SERVICES, 'image', 'service', 'services', 'title');
  await doList(Offer, OFFERS, 'image', 'offer', 'offers', 'title');
  await doList(Gallery, GALLERY, 'image', 'gallery', 'gallery', 'caption');
  await doList(Blog, BLOGS, 'coverImage', 'blog', 'blog', 'title');
  logger.info(`Photos applied ✔ (${cache.size} unique photos)`);
};

run()
  .catch((err) => {
    logger.error(`seed:photos failed: ${err.stack || err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());
