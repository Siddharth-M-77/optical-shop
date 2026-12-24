/**
 * JSON-LD Structured Data Generators for SEO.
 * Product, Breadcrumbs, FAQ and BlogPosting. The Optician schema lives in lib/shop-schema.ts.
 * Note: Never generate self-serving AggregateRating on the business itself (violates Google guidelines).
 */

import { siteConfig } from './site-config';

const siteUrl = siteConfig.url;

/** Product schema — only emitted when the product has a real price. */
export function generateProductSchema(product, siteSettings) {
  if (!product) return null;
  const price = Number(product.salePrice ?? product.effectivePrice ?? product.price);
  if (!Number.isFinite(price) || price <= 0) return null;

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
      seller: { '@type': 'Optician', '@id': `${siteUrl}/#shop`, name: siteSettings?.shopName || siteConfig.name },
    },
  };
}

export function generateBreadcrumbSchema(items = []) {
  if (!items.length) return null;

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
      name: siteSettings?.shopName || siteConfig.name,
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
