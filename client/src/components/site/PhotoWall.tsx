import type { CSSProperties } from 'react';
import Image from 'next/image';
import type { Photo } from '@/lib/photos';

type Props = { photos: Photo[]; title: string; scatter?: boolean };

/**
 * Photos from Admin > Gallery in rows. Each keeps its own shape, so nothing is cropped.
 * On scroll they fly into their row (data-fly), or with `scatter` the section stays on screen while
 * photos zoom in one after another (data-scatter). See SiteMotion and globals.css.
 */
export default function PhotoWall({ photos, title, scatter = false }: Props) {
  return (
    <section data-scatter={scatter || undefined} aria-label={title} className="glow-bg">
      <div className="scatter-stage container mx-auto overflow-hidden py-14 sm:py-24">
        <h2 className="section-title">{title}</h2>
        <ul className="mt-10 flex flex-wrap items-start justify-center gap-3 [--row:15rem] sm:gap-5 sm:[--row:20rem] lg:[--row:25rem]">
          {photos.map(({ src, alt, caption }) => {
            const ratio = src.width / src.height;
            const width = `calc(var(--row) * ${ratio.toFixed(3)})`;
            const style: CSSProperties = { flex: `${ratio.toFixed(3)} 1 ${width}`, maxWidth: `min(100%, ${width} * 1.25)`, aspectRatio: ratio };
            return (
              <li key={src.src} data-fly={!scatter || undefined} style={{ ...style, '--ratio': ratio } as CSSProperties}>
                <figure className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-coal-card sm:rounded-3xl sm:shadow-2xl">
                  <Image
                    src={src.src}
                    alt={alt}
                    fill
                    sizes={scatter ? `(min-width: 768px) ${Math.round(76 * ratio)}vh, 86vw` : `(min-width: 1024px) ${Math.round(480 * ratio)}px, (min-width: 640px) ${Math.round(390 * ratio)}px, ${Math.round(Math.min(94, 80 * ratio))}vw`}
                    className="object-contain transition-transform duration-700 group-hover:scale-105"
                  />
                  {caption && <figcaption className="absolute inset-x-0 bottom-0 bg-coal/80 px-4 py-2 text-paper">{caption}</figcaption>}
                </figure>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
