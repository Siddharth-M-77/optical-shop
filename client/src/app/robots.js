import { getSeoSettings } from '@/lib/api';
import { SITE_URL } from '@/lib/seo';

// Always blocked, regardless of what is configured in the admin
const ALWAYS_DISALLOW = ['/admin', '/api'];

export default async function robots() {
  const seo = await getSeoSettings();
  const allowIndexing = seo?.robots?.allowIndexing !== false;
  const configured = (seo?.robots?.disallowPaths || []).filter((p) => typeof p === 'string' && p.startsWith('/'));
  const disallow = [...new Set([...ALWAYS_DISALLOW, ...configured])];

  return {
    rules: [allowIndexing ? { userAgent: '*', allow: '/', disallow } : { userAgent: '*', disallow: ['/'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
