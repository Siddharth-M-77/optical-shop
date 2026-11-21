import Image from 'next/image';
import Link from 'next/link';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { getGallery } from '@/lib/api';
import { cn } from '@/lib/utils';
import TrackedLink from '@/components/common/TrackedLink';

/**
 * "Visit our store" photo mosaic. Photos come from Admin → Gallery (album: Store),
 * so the shop owner controls exactly what is shown here.
 */
export default async function StorePhotos({ settings, title = 'Step inside our store', className }) {
  const photos = (await getGallery('store')).filter((p) => p?.image?.url).slice(0, 5);
  if (photos.length === 0) return null;

  const area = [settings?.address?.area, settings?.address?.city].filter(Boolean).join(', ');

  return (
    <section className={cn('py-20 sm:py-24', className)}>
      <div className="container mx-auto">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow mb-4">Visit us</p>
            <h2 className="section-title">{title}</h2>
            {area && (
              <p className="section-sub flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold-500" /> {area}
              </p>
            )}
          </div>
          <Link href="/gallery" className="group inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-ink">
            <span className="link-underline">See all photos</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 transition-all group-hover:bg-ink group-hover:text-white">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        <div
          className={cn(
            'grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:gap-4',
            photos.length >= 3 && 'lg:grid-cols-4'
          )}
        >
          {photos.map((p, i) => (
            <figure
              key={p._id}
              className={cn(
                'group relative overflow-hidden rounded-3xl bg-neutral-200',
                // First photo is the big hero tile when there are enough photos to fill the grid
                i === 0 && photos.length >= 3 && 'col-span-2 row-span-2',
                photos.length === 1 && 'col-span-2 row-span-2',
                // With 4 photos the last one spans two columns so the grid has no gap
                photos.length === 4 && i === 3 && 'lg:col-span-2'
              )}
            >
              <Image
                src={p.image.url}
                alt={p.image.alt || p.caption || 'Our store'}
                fill
                sizes={i === 0 ? '(max-width: 1024px) 100vw, 50vw' : '(max-width: 1024px) 50vw, 25vw'}
                className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105"
              />
              {p.caption && (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 to-transparent p-4 text-sm font-medium text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  {p.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {settings?.googleMapLink && (
            <TrackedLink kind="direction" href={settings.googleMapLink} target="_blank" rel="noopener noreferrer" className="btn-outline">
              <MapPin className="h-4 w-4" /> Get directions
            </TrackedLink>
          )}
          <Link href="/book-appointment" className="btn-primary">
            Book a visit
          </Link>
        </div>
      </div>
    </section>
  );
}
