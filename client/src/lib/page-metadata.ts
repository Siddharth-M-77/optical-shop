import type { Metadata } from 'next';
import { siteConfig } from './site-config';

type PageMeta = { path: string; title: string; description: string };

/** Metadata for a core page. Titles are absolute: no template appends the shop name again. */
export function pageMetadata({ path, title, description }: PageMeta): Metadata {
  const url = path === '/' ? siteConfig.url : `${siteConfig.url}${path}`;
  const { ogImage, name } = siteConfig;
  const image = {
    url: `${siteConfig.url}${ogImage.path}`,
    width: ogImage.width,
    height: ogImage.height,
    alt: `${name}, ${siteConfig.category}, ${siteConfig.village}`,
  };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', locale: 'en_IN', siteName: name, title, description, url, images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    robots: { index: true, follow: true },
  };
}
