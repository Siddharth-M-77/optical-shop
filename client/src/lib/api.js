/**
 * Server-side API client for Next.js SSR / SSG / ISR.
 * Talks directly to Express using API_INTERNAL_URL. Returns null without any network call
 * when the CMS is disabled, so the core website builds and runs without a backend.
 */
import { cmsEnabled, siteConfig } from './site-config';

const API_URL = process.env.API_INTERNAL_URL;
const REVALIDATE_SECONDS = parseInt(process.env.REVALIDATE_SECONDS || '3600', 10);

/**
 * Perform a cached GET request to the Express backend with Next.js revalidation tags.
 * @param {string} endpoint - e.g. '/settings' or '/products?category=sunglasses'
 * @param {Object} options - custom fetch options (tags, cache, revalidate)
 */
export async function fetchAPI(endpoint, { tags = [], revalidate = REVALIDATE_SECONDS, cache } = {}) {
  if (!cmsEnabled || !API_URL) return null;
  const url = `${API_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const fetchOptions = {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  };

  if (cache === 'no-store') {
    fetchOptions.cache = 'no-store';
  } else {
    fetchOptions.next = {
      revalidate,
      tags: tags.length ? tags : undefined,
    };
  }

  try {
    const res = await fetch(url, fetchOptions);
    if (!res.ok) {
      if (res.status === 404) return null;
      console.error(`[fetchAPI] ${res.status} ${res.statusText} for ${url}`);
      return null;
    }
    const json = await res.json();
    return json?.data ?? null;
  } catch (error) {
    console.error(`[fetchAPI error] ${url}:`, error.message);
    return null;
  }
}

// Convenience helpers
/**
 * CMS settings (theme, logo, social links) with the shop's name, address, phone, hours and map
 * always taken from site-config, so these details are identical on every page.
 */
export const getSettings = async () => {
  const cms = await fetchAPI('/settings', { tags: ['settings'] });
  const { address, phone, hours, maps, geo } = siteConfig;
  return {
    ...cms,
    shopName: siteConfig.name,
    hiShopName: siteConfig.nameHi,
    phone: phone.display,
    alternatePhone: undefined,
    whatsapp: phone.display,
    address: {
      streetAddress: address.street,
      city: address.locality,
      state: address.region,
      postalCode: address.postalCode,
      country: address.countryCode,
    },
    geo: { lat: geo.latitude, lng: geo.longitude },
    googleMapLink: maps.directions,
    googleMapEmbed: maps.embed,
    openingHours: hours.days.map((day) => ({ day, isOpen: true, open: hours.opens, close: hours.closes })),
  };
};
export const getSeoSettings = () => fetchAPI('/seo', { tags: ['seo', 'settings'] });
export const getHomepage = () => fetchAPI('/homepage', { tags: ['homepage'] });
export const getCategories = async () => {
  const data = await fetchAPI('/categories', { tags: ['categories', 'menu'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getCategoryBySlug = (slug) => fetchAPI(`/categories/slug/${slug}`, { tags: ['categories', `category-${slug}`] });
export const getProducts = (query = {}) => {
  const params = new URLSearchParams(query).toString();
  return fetchAPI(`/products${params ? `?${params}` : ''}`, { tags: ['products'] });
};
export const getProductBySlug = (slug) => fetchAPI(`/products/slug/${slug}`, { tags: ['products', `product-${slug}`] });
export const getProductFilters = (category) =>
  fetchAPI(`/products/filters${category ? `?category=${encodeURIComponent(category)}` : ''}`, { tags: ['products'] });
export const getBrands = async () => {
  const data = await fetchAPI('/brands', { tags: ['brands'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getBrandBySlug = (slug) => fetchAPI(`/brands/slug/${slug}`, { tags: ['brands', `brand-${slug}`] });
export const getServices = async () => {
  const data = await fetchAPI('/services', { tags: ['services'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getServiceBySlug = (slug) => fetchAPI(`/services/slug/${slug}`, { tags: ['services', `service-${slug}`] });
export const getPages = async () => {
  const data = await fetchAPI('/pages', { tags: ['pages'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getPageBySlug = (slug) => fetchAPI(`/pages/slug/${slug}`, { tags: ['pages', `page-${slug}`] });
export const getBlogs = (query = {}) => {
  const params = new URLSearchParams(query).toString();
  return fetchAPI(`/blogs${params ? `?${params}` : ''}`, { tags: ['blogs'] });
};
export const getBlogBySlug = (slug) => fetchAPI(`/blogs/slug/${slug}`, { tags: ['blogs', `blog-${slug}`] });
export const getBlogCategories = async () => {
  const data = await fetchAPI('/blog-categories', { tags: ['blog-categories'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getBlogCategoryBySlug = (slug) => fetchAPI(`/blog-categories/slug/${slug}`, { tags: ['blog-categories'] });
export const getTestimonials = async () => {
  const data = await fetchAPI('/testimonials', { tags: ['testimonials'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getFaqs = async () => {
  const data = await fetchAPI('/faqs', { tags: ['faqs'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getOffers = async () => {
  const data = await fetchAPI('/offers', { tags: ['offers'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getGallery = async (category) => {
  const data = await fetchAPI(`/gallery${category ? `?category=${encodeURIComponent(category)}` : ''}`, { tags: ['gallery'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getRedirects = () => fetchAPI('/redirects', { tags: ['redirects'] });
export const getSitemapData = () => fetchAPI('/sitemap', { tags: ['sitemap'] });
export const getAreas = async () => {
  const data = await fetchAPI('/areas?limit=100', { tags: ['areas'] });
  return Array.isArray(data) ? data : data?.items || [];
};
export const getAreaBySlug = (slug) => fetchAPI(`/areas/slug/${encodeURIComponent(slug)}`, { tags: ['areas', `areas:${slug}`] });
