import { getSitemapData } from '@/lib/api';
import { SITE_URL } from '@/lib/seo';

/**
 * XML sitemap. Excludes /admin and /api by construction (only public content is listed).
 * Entities with a real Hindi translation get a /hi/... entry plus hreflang alternates.
 */
export default async function sitemap() {
  const data = await getSitemapData();

  const staticRoutes = ['', '/products', '/services', '/brands', '/book-appointment', '/about', '/contact', '/blog', '/gallery', '/faq', '/testimonials', '/areas'].map(
    (route) => ({
      url: `${SITE_URL}${route}`,
      lastModified: new Date(),
      changeFrequency: route === '' ? 'daily' : 'weekly',
      priority: route === '' ? 1.0 : 0.8,
    })
  );

  if (!data) return staticRoutes;

  /** One entry (+ Hindi twin when available) per item. */
  const entries = (items = [], { changeFrequency, priority }) =>
    items.flatMap((item) => {
      const en = `${SITE_URL}${item.path}`;
      const hi = item.hi ? `${SITE_URL}/hi${item.path}` : null;
      const languages = hi ? { 'en-IN': en, 'hi-IN': hi, 'x-default': en } : undefined;
      const base = { lastModified: item.updatedAt || new Date(), changeFrequency, ...(item.images?.length && { images: item.images }) };
      const out = [{ url: en, priority, ...base, ...(languages && { alternates: { languages } }) }];
      if (hi) out.push({ url: hi, priority: Math.max(priority - 0.1, 0.1), ...base, alternates: { languages } });
      return out;
    });

  return [
    ...staticRoutes,
    ...entries(data.categories, { changeFrequency: 'weekly', priority: 0.9 }),
    ...entries(data.products, { changeFrequency: 'weekly', priority: 0.8 }),
    ...entries(data.brands, { changeFrequency: 'monthly', priority: 0.7 }),
    ...entries(data.services, { changeFrequency: 'monthly', priority: 0.8 }),
    ...entries(data.areas, { changeFrequency: 'monthly', priority: 0.8 }),
    ...entries(data.blogs, { changeFrequency: 'weekly', priority: 0.7 }),
    ...entries(data.blogCategories, { changeFrequency: 'monthly', priority: 0.6 }),
    ...entries(data.pages, { changeFrequency: 'monthly', priority: 0.6 }),
  ];
}
