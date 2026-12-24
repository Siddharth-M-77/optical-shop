'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Photo } from '@/lib/photos';
import { cn } from '@/lib/utils';

const MAX_HEIGHT_REM = 36;
const button =
  'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink/80 text-white hover:bg-ink disabled:opacity-0';

/**
 * Swipeable photos (native scroll snapping, so swiping works before JavaScript loads).
 * The box takes the first photo's shape; other shapes are shown whole, never cropped.
 */
export default function PhotoSlider({ photos, sizes }: { photos: Photo[]; sizes: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const { width, height } = photos[0].src;
  const many = photos.length > 1;

  const goTo = (index: number) => {
    const el = track.current;
    el?.scrollTo({ left: index * el.clientWidth }); // smoothness comes from CSS, which respects reduced motion
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Dukaan ki photos"
      className="mx-auto"
      style={{ width: `min(100%, ${((MAX_HEIGHT_REM * width) / height).toFixed(2)}rem)` }}
    >
      <div className="relative overflow-hidden rounded-3xl bg-ink-soft" style={{ aspectRatio: `${width} / ${height}` }}>
        <ul
          ref={track}
          tabIndex={0}
          aria-label="Photos, side mein scroll karein"
          onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto scroll-smooth"
        >
          {photos.map((photo, i) => (
            <li key={photo.src.src} className="relative h-full w-full shrink-0 snap-center snap-always">
              <Image src={photo.src.src} alt={photo.alt} fill sizes={sizes} priority={i === 0} className="object-contain" />
              {photo.caption && (
                <p className="absolute inset-x-0 bottom-0 bg-ink/80 px-4 py-2 text-white">{photo.caption}</p>
              )}
            </li>
          ))}
        </ul>
        {many && (
          <>
            <button type="button" onClick={() => goTo(current - 1)} disabled={current === 0} aria-label="Pichhli photo" className={cn(button, 'left-3')}>
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => goTo(current + 1)} disabled={current >= photos.length - 1} aria-label="Agli photo" className={cn(button, 'right-3')}>
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      {many && (
        <p className="mt-3 text-center text-white/80" aria-live="polite">
          Photo {current + 1} / {photos.length}
        </p>
      )}
    </section>
  );
}
