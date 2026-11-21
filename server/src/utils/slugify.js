/**
 * Converts any text into a URL-safe, lowercase, hyphenated slug.
 * "Ray-Ban Aviator Classic (Gold)" -> "ray-ban-aviator-classic-gold"
 */
const slugify = (text = '') =>
  String(text)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 120);

export default slugify;
