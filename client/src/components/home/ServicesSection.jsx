import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Eye, Calendar } from 'lucide-react';
import SectionHeader from '@/components/common/SectionHeader';

export default function ServicesSection({ section }) {
  const items = section?.items || [];
  if (items.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-ink py-20 text-white sm:py-28">
      <div className="bg-grain pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-primary/40 blur-[140px]" />
      <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-gold-500/15 blur-[120px]" />

      <div className="container relative mx-auto">
        <SectionHeader
          dark
          eyebrow="Clinical eye care"
          title={section?.heading || 'Clinical Eye Care & Store Services'}
          subtitle={section?.subheading}
          link="/services"
          linkText="All services"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((svc, i) => (
            <Link
              key={svc._id || svc.slug}
              href={`/services/${svc.slug}`}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[.04] p-2 transition-all duration-500 hover:-translate-y-1 hover:border-gold-300/40 hover:bg-white/[.07]"
            >
              {svc.image?.url ? (
                <div className="relative aspect-[16/10] overflow-hidden rounded-[1.25rem]">
                  <Image
                    src={svc.image.url}
                    alt={svc.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-[1200ms] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
                  {svc.priceLabel && (
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-ink backdrop-blur">
                      {svc.priceLabel}
                    </span>
                  )}
                </div>
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center rounded-[1.25rem] bg-white/5">
                  <Eye className="h-10 w-10 text-gold-300" strokeWidth={1.25} />
                </div>
              )}

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-heading text-xl font-normal text-white sm:text-2xl">{svc.title}</h3>
                  <span className="font-heading text-sm text-white/30">{String(i + 1).padStart(2, '0')}</span>
                </div>
                {svc.shortDescription && (
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/60">{svc.shortDescription}</p>
                )}
                <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-gold-200">
                  Learn more
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl border border-white/10 bg-white/[.04] p-6 sm:flex-row sm:p-8">
          <div>
            <p className="font-heading text-2xl text-white">Your eyes deserve a proper check-up.</p>
            <p className="mt-1 text-sm text-white/60">Free computerised eye test · Walk in or book online</p>
          </div>
          <Link href="/book-appointment" className="btn-gold shrink-0">
            <Calendar className="h-4 w-4" /> Book Free Eye Test
          </Link>
        </div>
      </div>
    </section>
  );
}
