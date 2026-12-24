import type { Photo } from './photos';
import { siteConfig } from './site-config';

type GalleryItem = {
  category?: string;
  caption?: string;
  image?: { url?: string; alt?: string; width?: number; height?: number };
};

const REFRESH_SECONDS = 300;
const MAX_PHOTOS = 9;

/**
 * Photos uploaded in Admin > Gallery, store photos first, then by display order.
 *
 * Only files served from the live domain are used. The sample photos were seeded with a
 * localhost address, so they can never appear as if they were photos of the real shop.
 */
export async function getShopPhotos(): Promise<Photo[]> {
  const api = process.env.API_INTERNAL_URL || `${siteConfig.url}/api/v1`;
  try {
    const res = await fetch(`${api}/gallery`, {
      next: { revalidate: REFRESH_SECONDS, tags: ['gallery'] },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items: GalleryItem[] = (await res.json())?.data ?? [];
    return items
      .filter((item) => item.image?.url?.startsWith(`${siteConfig.url}/uploads/`))
      .sort((a, b) => Number(b.category === 'store') - Number(a.category === 'store'))
      .slice(0, MAX_PHOTOS)
      .map(({ image, caption }) => ({
        src: { src: image!.url!, width: image!.width || 1600, height: image!.height || 1200 },
        alt: image!.alt || caption || `${siteConfig.name}, ${siteConfig.village}`,
        caption: caption || '',
      }));
  } catch (error) {
    // On the running site, failing the refresh makes Next.js keep the last good page
    // instead of replacing real photos with placeholders during a short backend outage.
    const refreshing = process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';
    if (refreshing) throw error;
    console.warn('Gallery photos not loaded, using placeholders:', error);
    return [];
  }
}
