import type { MetadataRoute } from 'next';
import { getSitemapData } from '@/lib/api';
import { cmsEnabled, navigation, siteConfig } from '@/lib/site-config';

type CmsEntry = { path: string; updatedAt?: string; hi?: boolean };

/** The core pages, plus published CMS pages when the optional CMS is enabled. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const core: MetadataRoute.Sitemap = navigation.map(({ href }) => ({
    url: href === '/' ? siteConfig.url : `${siteConfig.url}${href}`,
    lastModified: siteConfig.contentUpdated,
  }));
  if (!cmsEnabled) return core;

  const listed = new Set(core.map((e) => e.url));
  const data = ((await getSitemapData()) ?? {}) as Record<string, CmsEntry[]>;
  const cmsPages = ['/products', '/services', '/brands', '/book-appointment', '/blog', '/gallery', '/faq'].map((path) => ({ path }));
  const entries: CmsEntry[] = [
    ...cmsPages,
    ...['categories', 'products', 'brands', 'services', 'areas', 'blogs', 'blogCategories', 'pages'].flatMap((key) => data[key] ?? []),
  ];

  const cms = entries.flatMap(({ path, updatedAt, hi }) => {
    const en = `${siteConfig.url}${path}`;
    if (listed.has(en)) return [];
    listed.add(en);
    if (!hi) return [{ url: en, lastModified: updatedAt }];
    const hiUrl = `${siteConfig.url}/hi${path}`;
    const alternates = { languages: { 'en-IN': en, 'hi-IN': hiUrl, 'x-default': en } };
    return [
      { url: en, lastModified: updatedAt, alternates },
      { url: hiUrl, lastModified: updatedAt, alternates },
    ];
  });
  return [...core, ...cms];
}
