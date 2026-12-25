import Image from 'next/image';
import type { Photo } from '@/lib/photos';

/**
 * Every shop photo, whole and never cropped, moving sideways as the visitor scrolls down.
 * Without the scroll script it is a normal row that can be swiped.
 */
export default function ScrollGallery({ photos }: { photos: Photo[] }) {
  return (
    <section data-gallery aria-labelledby="gallery-title" className="relative bg-coal">
      <div className="sticky top-0 flex min-h-[100svh] flex-col justify-center overflow-hidden pb-20 pt-24 md:pb-8">
        <div className="container mx-auto mb-6 flex items-end justify-between gap-6">
          <h2 id="gallery-title" className="section-title">
            Dukaan ko andar se dekhein
          </h2>
          <p className="shrink-0 text-paper/90">{photos.length} photos</p>
        </div>
        <div data-gallery-viewport tabIndex={0} role="group" aria-label="Dukaan ki photos" className="no-scrollbar container mx-auto overflow-x-auto">
          <ul data-gallery-track className="relative flex w-max items-center gap-5 sm:gap-8">
            {photos.map((photo) => {
              const ratio = photo.src.width / photo.src.height;
              return (
                <li key={photo.src.src} className="relative shrink-0 will-change-transform">
                  <Image
                    src={photo.src.src}
                    alt={photo.alt}
                    width={photo.src.width}
                    height={photo.src.height}
                    sizes={`(min-width: 768px) ${Math.round(66 * ratio)}vh, 84vw`}
                    style={{ height: `min(62svh, ${(84 / ratio).toFixed(1)}vw)`, aspectRatio: ratio }}
                    className="w-auto max-w-none rounded-3xl border border-white/10 bg-coal-card shadow-2xl"
                  />
                  {photo.caption && <p className="absolute inset-x-0 bottom-0 rounded-b-3xl bg-coal/80 px-4 py-2 text-paper">{photo.caption}</p>}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="container mx-auto mt-6" aria-hidden="true">
          <div className="h-0.5 overflow-hidden rounded-full bg-white/10">
            <div data-gallery-bar className="h-full origin-left scale-x-0 bg-gradient-to-r from-neon-yellow to-neon-pink" />
          </div>
        </div>
      </div>
    </section>
  );
}
