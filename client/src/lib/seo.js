/**
 * SEO metadata builder for Next.js App Router `generateMetadata`.
 * Falls back to global SEOSettings and SiteSettings.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');

/**
 * Builds hreflang alternates for a page that has both an English and a Hindi URL.
 * Only pass `hiPath` when a real Hindi translation exists (never point hreflang at a 404).
 */
export function buildAlternates(enPath, hiPath) {
  if (!hiPath) return undefined;
  return {
    'en-IN': `${SITE_URL}${enPath || '/'}`,
    'hi-IN': `${SITE_URL}${hiPath}`,
    'x-default': `${SITE_URL}${enPath || '/'}`,
  };
}

/**
 * @param {object}  o
 * @param {string}  [o.title]          page title (shop name is appended via the title template)
 * @param {string}  [o.description]
 * @param {object}  [o.image]          { url }
 * @param {string}  [o.canonicalPath]  path (may include ?page=N for paginated lists)
 * @param {boolean} [o.noindex]        noindex,nofollow (thin / private pages)
 * @param {object}  [o.robots]         explicit robots override, e.g. { index: false, follow: true }
 * @param {object}  [o.languages]      hreflang map from buildAlternates()
 * @param {'en'|'hi'} [o.locale]
 * @param {boolean} [o.absoluteTitle]  use `title` verbatim (no template)
 */
export function buildPageMetadata({
  title,
  description,
  keywords,
  image,
  canonicalPath = '',
  noindex = false,
  robots: robotsOverride,
  languages,
  locale = 'en',
  absoluteTitle = false,
  seoSettings = null,
  siteSettings = null,
}) {
  const shopName = siteSettings?.shopName || 'Optical Shop';
  const area = siteSettings?.address?.area;
  const city = siteSettings?.address?.city;
  const locationTag = area && city ? ` in ${area}, ${city}` : city ? ` in ${city}` : '';

  // Title: admin "%s | Shop" template; don't append the shop name twice
  const template = seoSettings?.titleTemplate?.includes('%s') ? seoSettings.titleTemplate : `%s | ${shopName}`;
  let finalTitle;
  if (!title) finalTitle = seoSettings?.defaultMetaTitle || `${shopName}${locationTag} | Premium Eyewear & Eye Care`;
  else if (absoluteTitle || title.toLowerCase().includes(shopName.toLowerCase())) finalTitle = title;
  else finalTitle = template.replace('%s', title);

  const finalDescription =
    description ||
    seoSettings?.defaultMetaDescription ||
    siteSettings?.tagline ||
    `Visit ${shopName}${locationTag} for complete eye testing, designer eyeglasses, sunglasses, and contact lenses.`;

  const ogImgUrl = image?.url || seoSettings?.ogImage?.url || siteSettings?.logo?.url || `${SITE_URL}/og-image.jpg`;
  const canonical = `${SITE_URL}${canonicalPath}`;

  const robots = robotsOverride
    ? robotsOverride
    : noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 },
        };

  return {
    title: { absolute: finalTitle },
    description: finalDescription,
    keywords: keywords || seoSettings?.defaultKeywords || ['optical shop', 'eyewear', 'eyeglasses', 'sunglasses', 'eye test', city].filter(Boolean),
    alternates: { canonical, ...(languages && { languages }) },
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      url: canonical,
      siteName: shopName,
      images: [{ url: ogImgUrl, width: 1200, height: 630, alt: finalTitle }],
      locale: locale === 'hi' ? 'hi_IN' : 'en_IN',
      ...(languages && { alternateLocale: [locale === 'hi' ? 'en_IN' : 'hi_IN'] }),
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title: finalTitle, description: finalDescription, images: [ogImgUrl] },
    robots,
  };
}

/** Site-wide verification tags (Search Console, Bing) for the root layout. */
export function buildVerification(seoSettings) {
  const google = seoSettings?.googleSearchConsoleVerification?.trim();
  const bing = seoSettings?.bingVerification?.trim();
  if (!google && !bing) return undefined;
  // Accept either the bare token or the full <meta ... content="..."> snippet
  const token = (v) => (v?.match(/content=["']([^"']+)["']/i)?.[1] || v || '').trim();
  return {
    ...(google && { google: token(google) }),
    ...(bing && { other: { 'msvalidate.01': token(bing) } }),
  };
}

/* ------------------------------------------------------------------ faceted navigation */

// Query params that narrow the result set. `sort` and `page` are not filters.
const FILTER_PARAMS = ['brand', 'gender', 'frameShape', 'frameMaterial', 'frameType', 'search', 'inStock', 'featured'];

/**
 * SEO rules for filterable listing pages:
 * - any filter or sort → canonical = base URL (no duplicate indexable variants)
 * - only ?page=N      → self-referencing canonical (/x?page=N)
 * - more than one filter applied → noindex,follow
 */
export function facetedSeo(basePath, params = {}) {
  const active = FILTER_PARAMS.filter((k) => params[k] !== undefined && params[k] !== '');
  const hasPrice = params.minPrice !== undefined || params.maxPrice !== undefined;
  const filterCount = active.length + (hasPrice ? 1 : 0);
  const hasSort = !!params.sort;
  const page = Number(params.page) || 1;

  const canonicalPath = filterCount === 0 && !hasSort && page > 1 ? `${basePath}?page=${page}` : basePath;
  const robots = filterCount > 1 ? { index: false, follow: true } : undefined;
  return { canonicalPath, robots, filterCount };
}
