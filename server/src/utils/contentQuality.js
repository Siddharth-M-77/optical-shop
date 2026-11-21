/**
 * Lightweight content-quality checks for local landing pages (anti-doorway-page guard).
 * - wordCount: visible words in HTML
 * - similarity: Jaccard similarity of 3-word shingles (0–1). Area names are masked first,
 *   so two pages that differ only by the area name still score as near-duplicates.
 */

export const MIN_AREA_WORDS = 300;
export const MAX_AREA_SIMILARITY = 0.5;

export const htmlToText = (html = '') =>
  String(html)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// Unicode-aware: counts Hindi (Devanagari) words too
const words = (text) => (text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) || []);

export const wordCount = (html) => words(htmlToText(html)).length;

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const shingles = (html, maskNames = []) => {
  let text = htmlToText(html).toLowerCase();
  maskNames.filter(Boolean).forEach((n) => {
    text = text.replace(new RegExp(escapeRe(n.toLowerCase()), 'g'), ' areaname ');
  });
  const w = words(text);
  const set = new Set();
  for (let i = 0; i + 2 < w.length; i += 1) set.add(`${w[i]} ${w[i + 1]} ${w[i + 2]}`);
  return set;
};

export const similarity = (htmlA, htmlB, maskNames = []) => {
  const a = shingles(htmlA, maskNames);
  const b = shingles(htmlB, maskNames);
  if (!a.size || !b.size) return 0;
  let inter = 0;
  a.forEach((s) => b.has(s) && (inter += 1));
  return inter / (a.size + b.size - inter);
};

/**
 * Analyses one area's content against the others.
 * @returns {{ wordCount, tooShort, mostSimilar: {name, slug, score} | null, tooSimilar, warnings: string[] }}
 */
export const analyseArea = ({ name, uniqueContent }, others = []) => {
  const wc = wordCount(uniqueContent);
  let mostSimilar = null;
  others.forEach((o) => {
    const score = similarity(uniqueContent, o.uniqueContent, [name, o.name]);
    if (!mostSimilar || score > mostSimilar.score) mostSimilar = { name: o.name, slug: o.slug, score: Math.round(score * 100) / 100 };
  });
  const tooShort = wc < MIN_AREA_WORDS;
  const tooSimilar = !!mostSimilar && mostSimilar.score > MAX_AREA_SIMILARITY;
  const warnings = [];
  if (tooShort) warnings.push(`Content has ${wc} words — write at least ${MIN_AREA_WORDS} unique words about this area.`);
  if (tooSimilar)
    warnings.push(
      `Content is ${Math.round(mostSimilar.score * 100)}% similar to "${mostSimilar.name}". Rewrite it so each area page is genuinely different.`
    );
  return { wordCount: wc, tooShort, mostSimilar, tooSimilar, warnings };
};
