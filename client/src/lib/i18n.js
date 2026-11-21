/**
 * Bilingual helpers (English default, Hindi at /hi/...).
 * A Hindi URL exists only when the entity has a real Hindi translation (title + body),
 * so hreflang never points at an empty or machine-filled page.
 */

const stripTags = (html = '') => String(html).replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();

export const hasHindi = (doc) => !!(doc?.hi?.title?.trim() && stripTags(doc?.hi?.content));

/** Locality in Hindi from settings (admin: Shop settings → Hindi), e.g. "बघौली, खलीलाबाद". */
export const hiLocality = (settings) => settings?.hiLocality?.trim() || '';
export const hiShopName = (settings) => settings?.hiShopName?.trim() || settings?.shopName || '';

/**
 * Hindi meta title targeting local queries, e.g.
 * "प्रोग्रेसिव लेंस – चश्मे की दुकान बघौली | मद्धेशिया चश्मा घर"
 */
export function hindiTitle(doc, settings) {
  if (doc?.hi?.metaTitle?.trim()) return doc.hi.metaTitle.trim();
  const loc = hiLocality(settings);
  const shop = hiShopName(settings);
  const local = `चश्मे की दुकान${loc ? ` ${loc}` : ''}`;
  const head = doc?.hi?.title?.trim() ? `${doc.hi.title.trim()} – ${local}` : local;
  return shop ? `${head} | ${shop}` : head;
}

export function hindiDescription(doc, settings) {
  if (doc?.hi?.metaDescription?.trim()) return doc.hi.metaDescription.trim();
  if (doc?.hi?.shortDescription?.trim()) return doc.hi.shortDescription.trim();
  const loc = hiLocality(settings);
  return `${hiShopName(settings)}${loc ? ` (${loc})` : ''} – मुफ़्त कंप्यूटराइज़्ड आँखों की जाँच, ब्रांडेड चश्मे, धूप के चश्मे और कॉन्टैक्ट लेंस।`;
}

/** Short UI strings for Hindi pages */
export const HI = {
  home: 'होम',
  services: 'सेवाएँ',
  blog: 'ब्लॉग',
  areas: 'क्षेत्र',
  bookTest: 'मुफ़्त आँखों की जाँच बुक करें',
  callUs: 'कॉल करें',
  whatsapp: 'व्हाट्सऐप करें',
  viewProducts: 'चश्मे देखें',
  readEnglish: 'Read in English',
  readHindi: 'हिंदी में पढ़ें',
  directions: 'रास्ता देखें',
  landmarks: 'आस-पास के प्रमुख स्थान',
  distance: 'दुकान से दूरी',
};
