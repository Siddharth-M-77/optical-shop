import sharp from 'sharp';
import { Media } from '../models/index.js';
import { uploadImage } from '../services/storage.service.js';

/**
 * Generates branded placeholder images for seed data (no external downloads needed).
 * Every image is stored through the regular storage service (local WebP or Cloudinary)
 * and registered in the media library so admins can reuse or replace it.
 */

const escapeXml = (s = '') => String(s).replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]);

/** Draws a pair of glasses in the requested frame shape, centred at (cx, cy). */
const glasses = (cx, cy, size, shape = 'rectangle', stroke = '#ffffff', fill = 'none') => {
  const lensW = size * 0.38;
  const lensH = shape === 'round' ? lensW : size * 0.26;
  const gap = size * 0.1;
  const sw = Math.max(4, size * 0.03);
  const lx = cx - gap / 2 - lensW;
  const rx = cx + gap / 2;
  const top = cy - lensH / 2;

  let lenses;
  if (shape === 'round') {
    const r = lensW / 2;
    lenses = `<circle cx="${lx + r}" cy="${cy}" r="${r}"/><circle cx="${rx + r}" cy="${cy}" r="${r}"/>`;
  } else if (shape === 'aviator') {
    const lens = (x) =>
      `<path d="M${x} ${top} Q${x + lensW / 2} ${top - lensH * 0.15} ${x + lensW} ${top} Q${x + lensW * 1.02} ${cy + lensH * 0.7} ${x + lensW / 2} ${cy + lensH * 0.65} Q${x - lensW * 0.02} ${cy + lensH * 0.6} ${x} ${top} Z"/>`;
    lenses = lens(lx) + lens(rx);
  } else if (shape === 'cat-eye') {
    const lens = (x, flip) => {
      const outer = flip ? x + lensW : x;
      const inner = flip ? x : x + lensW;
      return `<path d="M${outer} ${top - lensH * 0.2} Q${(outer + inner) / 2} ${top} ${inner} ${top + lensH * 0.1} Q${inner} ${cy + lensH * 0.6} ${(outer + inner) / 2} ${cy + lensH * 0.55} Q${outer} ${cy + lensH * 0.4} ${outer} ${top - lensH * 0.2} Z"/>`;
    };
    lenses = lens(lx, false) + lens(rx, true);
  } else {
    const radius = shape === 'square' ? lensH * 0.12 : shape === 'wayfarer' ? lensH * 0.3 : lensH * 0.22;
    lenses = `<rect x="${lx}" y="${top}" width="${lensW}" height="${lensH}" rx="${radius}"/><rect x="${rx}" y="${top}" width="${lensW}" height="${lensH}" rx="${radius}"/>`;
  }

  const bridge = `<path d="M${cx - gap / 2} ${cy - lensH * 0.15} Q${cx} ${cy - lensH * 0.4} ${cx + gap / 2} ${cy - lensH * 0.15}" fill="none"/>`;
  const temples = `<path d="M${lx} ${top + lensH * 0.15} L${lx - size * 0.1} ${top + lensH * 0.05}" fill="none"/><path d="M${rx + lensW} ${top + lensH * 0.15} L${rx + lensW + size * 0.1} ${top + lensH * 0.05}" fill="none"/>`;
  return `<g stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" fill="${fill}">${lenses}${bridge}${temples}</g>`;
};

/** Builds an SVG placeholder. */
const buildSvg = ({ width, height, from, to, title, subtitle, shape, showGlasses = true, dark = false, lensTint }) => {
  const text = dark ? '#0f172a' : '#ffffff';
  const sub = dark ? '#334155' : 'rgba(255,255,255,0.85)';
  const titleSize = Math.round(Math.min(width, height) * 0.075);
  const subSize = Math.round(titleSize * 0.55);
  const glassesSize = Math.min(width, height) * (title ? 0.75 : 0.9);
  const cy = title ? height * 0.42 : height * 0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
  ${showGlasses ? glasses(width / 2, cy, glassesSize, shape, dark ? '#1e293b' : '#ffffff', lensTint || 'none') : ''}
  ${title ? `<text x="50%" y="${height * 0.8}" font-family="Helvetica, Arial, sans-serif" font-size="${titleSize}" font-weight="700" fill="${text}" text-anchor="middle">${escapeXml(title)}</text>` : ''}
  ${subtitle ? `<text x="50%" y="${height * 0.8 + subSize * 1.6}" font-family="Helvetica, Arial, sans-serif" font-size="${subSize}" fill="${sub}" text-anchor="middle">${escapeXml(subtitle)}</text>` : ''}
</svg>`;
};

/**
 * Renders, stores and registers a placeholder image.
 * @returns {Promise<{url, alt, publicId, width, height}>} ready to embed in a model's image field
 */
export const makeImage = async (options, { alt, folder = 'seed', filename = 'image', uploadedBy } = {}) => {
  const svg = buildSvg({ width: 1200, height: 1200, ...options });
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  const stored = await uploadImage(png, `${filename}.png`, folder);
  await Media.create({ ...stored, alt, folder, uploadedBy });
  return { url: stored.url, alt, publicId: stored.publicId, width: stored.width, height: stored.height };
};

export const PALETTES = {
  blue: ['#0f4c81', '#0ea5e9'],
  teal: ['#0f766e', '#14b8a6'],
  amber: ['#b45309', '#f59e0b'],
  rose: ['#9f1239', '#f43f5e'],
  slate: ['#1e293b', '#475569'],
  violet: ['#5b21b6', '#8b5cf6'],
  emerald: ['#065f46', '#10b981'],
  light: ['#f1f5f9', '#e2e8f0'],
  sand: ['#fef3c7', '#fde68a'],
};
