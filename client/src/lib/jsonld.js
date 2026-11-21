/**
 * JSON-LD Structured Data Generators for SEO.
 * Generates valid Google-compliant schema for Optician/LocalBusiness, Product, Breadcrumbs, FAQ, and BlogPosting.
 * Note: Never generate self-serving AggregateRating on the business itself (violates Google guidelines).
 */

/**
 * True for a real profile URL — rejects seed placeholders ("YOUR_CID") and bare
 * domain roots like "https://www.facebook.com/" that don't identify this business.
 */
const isRealProfileUrl = (u) => {
  if (!u || /YOUR_|example\.com/i.test(u)) return false;
  try {
    const url = new URL(u);
    return /^https?:$/.test(url.protocol) && (url.pathname.replace(/\/+$/, '').length > 0 || url.search.length > 1);
  } catch {
    return false;
  }
};

/**
 * Optician / LocalBusiness schema.
 * @param {object} siteSettings
 * @param {object} [extra]
 * @param {Array}  [extra.areas]        active Area docs → areaServed
 * @param {Array}  [extra.storePhotos]  Gallery items (album "store") → image
 */
export function generateLocalBusinessSchema(siteSettings, { areas = [], storePhotos = [] } = {}) {
  if (!siteSettings) return null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const {
    shopName, legalName, logo, phone, alternatePhone, email, address, geo, openingHours, priceRange,
    social, gbpProfileLink, googleMapLink,
  } = siteSettings;

  // Google Business Profile first, then social profiles
  const sameAs = [...new Set([gbpProfileLink, social?.facebook, social?.instagram, social?.twitter, social?.youtube, social?.linkedin].filter(isRealProfileUrl))];

  const openingHoursSpecification = (openingHours || [])
    .filter((h) => h.isOpen)
    .map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${h.day}`,
      opens: h.open || '10:00',
      closes: h.close || '21:00',
    }));

  // Real store photos first; fall back to the logo only if there are none
  const images = storePhotos.map((p) => p?.image?.url).filter(Boolean).slice(0, 10);
  const city = address?.city;
  const areaServed = areas
    .filter((a) => a?.name)
    .map((a) => ({ '@type': 'Place', name: city ? `${a.name}, ${city}` : a.name, url: `${siteUrl}/areas/${a.slug}` }));

  return {
    '@context': 'https://schema.org',
    '@type': ['Optician', 'LocalBusiness'],
    '@id': `${siteUrl}/#store`,
    name: shopName,
    legalName: legalName || shopName,
    url: siteUrl,
    logo: logo?.url || undefined,
    image: images.length ? images : logo?.url ? [logo.url] : undefined,
    telephone: phone || alternatePhone,
    email: email || undefined,
    priceRange: priceRange || '₹₹',
    hasMap: [googleMapLink, gbpProfileLink].find(isRealProfileUrl),
    address: {
      '@type': 'PostalAddress',
      streetAddress: address?.streetAddress || '',
      addressLocality: address?.area || address?.city || '',
      addressRegion: address?.state || '',
      postalCode: address?.postalCode || '',
      addressCountry: address?.country || 'IN',
    },
    geo: geo?.lat && geo?.lng ? { '@type': 'GeoCoordinates', latitude: geo.lat, longitude: geo.lng } : undefined,
    areaServed: areaServed.length ? areaServed : city ? { '@type': 'City', name: city } : undefined,
    openingHoursSpecification,
    sameAs: sameAs.length ? sameAs : undefined,
  };
}

/** Product schema — only emitted when the product has a real price. */
export function generateProductSchema(product, siteSettings) {
  if (!product) return null;
  const price = Number(product.salePrice ?? product.effectivePrice ?? product.price);
  if (!Number.isFinite(price) || price <= 0) return null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const inStock = typeof product.inStock === 'boolean' ? product.inStock : Number(product.stock) > 0;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images?.map((img) => img.url) || [],
    description: product.shortDescription || product.description?.replace(/<[^>]+>/g, '').trim() || product.name,
    sku: product.sku || String(product._id),
    brand: product.brand?.name ? { '@type': 'Brand', name: product.brand.name } : undefined,
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: 'INR',
      price: price.toFixed(2),
      itemCondition: 'https://schema.org/NewCondition',
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Optician', '@id': `${siteUrl}/#store`, name: siteSettings?.shopName || 'Optical Shop' },
    },
  };
}

export function generateBreadcrumbSchema(items = []) {
  if (!items.length) return null;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

export function generateFAQSchema(faqs = []) {
  const list = Array.isArray(faqs) ? faqs : faqs?.items || [];
  if (!list.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.answer?.replace(/<[^>]+>/g, '') || f.answer,
      },
    })),
  };
}

export function generateArticleSchema(blog, siteSettings) {
  if (!blog) return null;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.excerpt || blog.title,
    image: blog.coverImage?.url ? [blog.coverImage.url] : undefined,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.publishedAt,
    author: {
      '@type': 'Person',
      name: blog.author || siteSettings?.shopName || 'Optometrist',
    },
    publisher: {
      '@type': 'Organization',
      name: siteSettings?.shopName || 'Optical Shop',
      logo: siteSettings?.logo?.url ? {
        '@type': 'ImageObject',
        url: siteSettings.logo.url,
      } : undefined,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${siteUrl}/blog/${blog.slug}`,
    },
  };
}
