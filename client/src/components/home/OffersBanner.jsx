import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Tag } from 'lucide-react';
import SectionHeader from '@/components/common/SectionHeader';
import { cn } from '@/lib/utils';

export default function OffersBanner({ section }) {
  const items = section?.items || [];
  if (items.length === 0) return null;

  return (
    <section className="py-20 sm:py-24">
      <div className="container mx-auto">
        <SectionHeader eyebrow="Limited time" title={section?.heading || 'Current Offers'} subtitle={section?.subheading} />

        <div className={cn('grid grid-cols-1 gap-4', items.length > 1 && 'md:grid-cols-2', items.length > 2 && 'lg:grid-cols-3')}>
          {items.map((offer, i) => (
            <div
              key={offer._id || offer.title}
              className={cn(
                'group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-3xl p-7 sm:p-10',
                i % 2 === 0 ? 'bg-ink text-white' : 'bg-gold-100 text-ink'
              )}
            >
              {offer.image?.url && (
                <div className="absolute inset-0">
                  <Image
                    src={offer.image.url}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className={cn(
                      'object-cover transition-transform duration-[1500ms] group-hover:scale-105',
                      i % 2 === 0 ? 'opacity-35' : 'opacity-20 mix-blend-multiply'
                    )}
                  />
                  <div
                    className={cn(
                      'absolute inset-0 bg-gradient-to-r',
                      i % 2 === 0 ? 'from-ink via-ink/80 to-transparent' : 'from-gold-100 via-gold-100/80 to-transparent'
                    )}
                  />
                </div>
              )}

              <div className="relative max-w-md">
                <span
                  className={cn(
                    'mb-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em]',
                    i % 2 === 0 ? 'bg-gold-300 text-ink' : 'bg-ink text-gold-200'
                  )}
                >
                  <Tag className="h-3 w-3" /> Exclusive offer
                </span>
                <h3 className={cn('font-heading text-3xl font-light leading-tight sm:text-4xl', i % 2 === 0 ? 'text-white' : 'text-ink')}>
                  {offer.title}
                </h3>
                {(offer.subtitle || offer.description) && (
                  <p className={cn('mt-3 line-clamp-2 text-sm leading-relaxed', i % 2 === 0 ? 'text-white/70' : 'text-ink/70')}>
                    {offer.subtitle || offer.description}
                  </p>
                )}
              </div>

              <div className="relative mt-8 flex flex-wrap items-center gap-4">
                <Link href={offer.link || '/products'} className={i % 2 === 0 ? 'btn-gold' : 'btn-primary'}>
                  {offer.buttonText || 'Shop the offer'} <ArrowRight className="h-4 w-4" />
                </Link>
                {(offer.couponCode || offer.code) && (
                  <span
                    className={cn(
                      'rounded-full border border-dashed px-4 py-2 font-mono text-xs font-bold tracking-widest',
                      i % 2 === 0 ? 'border-white/30 text-white/85' : 'border-ink/30 text-ink'
                    )}
                  >
                    Code: {offer.couponCode || offer.code}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
