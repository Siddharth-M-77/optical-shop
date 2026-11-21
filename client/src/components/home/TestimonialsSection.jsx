import Image from 'next/image';
import { Star } from 'lucide-react';
import SectionHeader from '@/components/common/SectionHeader';
import { cn } from '@/lib/utils';

function Stars({ rating = 5 }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn('h-4 w-4', i < rating ? 'fill-gold-400 text-gold-400' : 'text-neutral-300')} />
      ))}
    </div>
  );
}

export default function TestimonialsSection({ section }) {
  const items = section?.items || [];
  if (items.length === 0) return null;

  const [featured, ...rest] = items;

  return (
    <section className="border-y border-neutral-200/70 bg-white py-20 sm:py-28">
      <div className="container mx-auto">
        <SectionHeader
          eyebrow="Kind words"
          title={section?.heading || 'Loved by Thousands of Happy Eyes'}
          subtitle={section?.subheading}
          link="/testimonials"
          linkText="Read all reviews"
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Featured quote */}
          <figure className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-cream p-8 ring-1 ring-neutral-200/70 sm:p-12 lg:col-span-5 lg:row-span-2">
            <span className="pointer-events-none absolute -right-4 -top-10 font-heading text-[14rem] leading-none text-gold-200/60" aria-hidden="true">
              &ldquo;
            </span>
            <div className="relative">
              <Stars rating={featured.rating || 5} />
              <blockquote className="mt-6 font-heading text-2xl font-light leading-snug text-ink sm:text-3xl">
                {featured.review}
              </blockquote>
            </div>
            <figcaption className="relative mt-10 flex items-center gap-4">
              <Avatar t={featured} size="lg" />
              <div>
                <p className="font-semibold text-ink">{featured.customerName}</p>
                {featured.location && <p className="text-sm text-neutral-500">{featured.location}</p>}
              </div>
            </figcaption>
          </figure>

          {/* Supporting quotes */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {rest.slice(0, 4).map((t, idx) => (
              <figure
                key={t._id || idx}
                className="flex flex-col justify-between rounded-3xl border border-neutral-200/70 p-6 transition-all duration-500 hover:border-neutral-300 hover:shadow-soft"
              >
                <div>
                  <Stars rating={t.rating || 5} />
                  <blockquote className="mt-4 line-clamp-5 text-sm leading-relaxed text-neutral-600">{t.review}</blockquote>
                </div>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-neutral-100 pt-4">
                  <Avatar t={t} />
                  <div>
                    <p className="text-sm font-semibold text-ink">{t.customerName}</p>
                    {t.location && <p className="text-xs text-neutral-400">{t.location}</p>}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Avatar({ t, size = 'md' }) {
  const dim = size === 'lg' ? 'h-12 w-12 text-base' : 'h-10 w-10 text-sm';
  return t.photo?.url ? (
    <div className={cn('relative overflow-hidden rounded-full bg-neutral-200 ring-2 ring-white', dim)}>
      <Image src={t.photo.url} alt={t.customerName || ''} fill sizes="48px" className="object-cover" />
    </div>
  ) : (
    <div className={cn('flex items-center justify-center rounded-full bg-ink font-heading text-gold-200', dim)}>
      {t.customerName ? t.customerName.charAt(0) : 'C'}
    </div>
  );
}
