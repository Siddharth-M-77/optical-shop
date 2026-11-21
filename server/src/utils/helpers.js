import env from '../config/env.js';

/** Escapes user input so it can be used safely inside a RegExp. */
export const escapeRegex = (str = '') => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Escapes text for safe interpolation into HTML emails. */
export const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Returns today's date as YYYY-MM-DD in the configured shop timezone. */
export const todayInShopTz = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: env.APP_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date()
  );

/** Converts YYYY-MM-DD into a UTC-midnight Date (how appointment dates are stored). */
export const dateOnlyToUTC = (yyyyMmDd) => new Date(`${yyyyMmDd}T00:00:00.000Z`);

/** Normalizes a URL path: leading slash, no trailing slash, lowercase, no query/hash. */
export const normalizePath = (p = '') => {
  let out = String(p).trim().split('#')[0].split('?')[0];
  if (!out.startsWith('/')) out = `/${out}`;
  if (out.length > 1) out = out.replace(/\/+$/, '');
  return out.replace(/\/{2,}/g, '/').toLowerCase();
};

/** Replaces {shopName}, {city}, {area}, {state} tokens using site settings. */
export const interpolateLocation = (template = '', settings = {}) =>
  String(template)
    .replace(/\{shopName\}/g, settings.shopName || '')
    .replace(/\{city\}/g, settings.address?.city || '')
    .replace(/\{area\}/g, settings.address?.area || '')
    .replace(/\{state\}/g, settings.address?.state || '')
    .replace(/\s{2,}/g, ' ')
    .replace(/,\s*,/g, ',')
    .trim();

/** Normalizes an Indian phone number to digits with country code, e.g. 919876543210 */
export const toWhatsAppNumber = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
};

/** Strips HTML tags and collapses whitespace (used for reading time & excerpts). */
export const stripHtml = (html = '') =>
  String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
