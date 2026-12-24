import type { StaticImageData } from 'next/image';
import storefront from '@images/storefront.jpg';
import interior from '@images/interior.jpg';
import frameDisplay from '@images/frame-display.jpg';
import lensFitting from '@images/lens-fitting.jpg';
import repairCounter from '@images/repair-counter.jpg';

/**
 * Shop photos. To replace one, overwrite the file in public/images (same name) and rebuild.
 * Static imports give each version a new hashed URL, so visitors never see a stale cached photo.
 */
export type Photo = { src: StaticImageData; alt: string; caption: string };

export const photos = {
  storefront: { src: storefront, alt: 'Dukaan ka saamne ka hissa, Banjariya Road, Baghauli', caption: 'Dukaan ke saamne' },
  interior: { src: interior, alt: 'Dukaan ke andar ka hissa', caption: 'Dukaan ke andar' },
  frameDisplay: { src: frameDisplay, alt: 'Dukaan mein chashme ke frames ka display', caption: 'Frame display' },
  lensFitting: { src: lensFitting, alt: 'Chashme ke frame mein lens fitting', caption: 'Lens fitting' },
  repairCounter: { src: repairCounter, alt: 'Chashma repair counter', caption: 'Repair counter' },
} satisfies Record<string, Photo>;
