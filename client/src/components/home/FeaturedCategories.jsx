import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import SectionHeader from '@/components/common/SectionHeader';
import { cn } from '@/lib/utils';

export default function FeaturedCategories({ section }) {
  const items = section?.items || [];
  if (items.length === 0) return null;

  return (
    <section className="py-20 sm:py-28">
      <div className="container mx-auto">
        <SectionHeader
          eyebrow="Collections"
          title={section?.heading || 'Shop by Category'}
          subtitle={section?.subheading}
          link="/products"
          linkText="Browse all eyewear"
        />

        {/* Bento grid: first tile is the hero tile */}
        <div className="grid auto-rows-[220px] grid-cols-2 gap-3 sm:auto-rows-[260px] sm:gap-4 lg:grid-cols-4">
          {items.map((cat, i) => (
            <Link
              key={cat._id || cat.slug}
              href={`/${cat.slug}`}
              className={cn(
                'group relative overflow-hidden rounded-3xl bg-neutral-200',
                i === 0 && 'col-span-2 row-span-2'
              )}
            >
              {cat.image?.url ? (
                <Image
                  src={cat.image.url}
                  alt={cat.image.alt || cat.name}
                  fill
                  sizes={i === 0 ? '(max-width: 1024px) 100vw, 50vw' : '(max-width: 1024px) 50vw, 25vw'}
                  className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-neutral-200 to-neutral-300" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent transition-opacity duration-500 group-hover:from-ink/90" />

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-7">
                <div className="text-white">
                  <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-200">
                    {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 className={cn('font-heading font-normal text-white', i === 0 ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl')}>
                    {cat.name}
                  </h3>
                  {cat.shortDescription && (
                    <p
                      className={cn(
                        'mt-2 max-w-xs text-xs leading-relaxed text-white/70 sm:text-sm',
                        i === 0 ? 'line-clamp-2' : 'hidden'
                      )}
                    >
                      {cat.shortDescription}
                    </p>
                  )}
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-all duration-500 group-hover:rotate-45 group-hover:bg-gold-300 group-hover:text-ink">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
