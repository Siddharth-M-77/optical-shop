import Link from 'next/link';
import Image from 'next/image';

function BrandTile({ brand }) {
  return (
    <Link
      href={`/brands/${brand.slug}`}
      className="group mr-4 flex w-48 shrink-0 flex-col items-center gap-4 rounded-3xl border border-neutral-200/70 bg-white px-6 pb-5 pt-7 transition-all duration-500 hover:-translate-y-1 hover:border-neutral-300 hover:shadow-lift sm:w-56"
    >
      <div className="relative h-14 w-full">
        {brand.logo?.url ? (
          <Image
            src={brand.logo.url}
            alt={`${brand.name} logo`}
            fill
            sizes="224px"
            className="object-contain transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="flex h-full items-center justify-center font-heading text-2xl text-ink">{brand.name}</span>
        )}
      </div>
      <span className="w-full border-t border-neutral-100 pt-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500 transition-colors group-hover:text-ink">
        {brand.name}
      </span>
    </Link>
  );
}

export default function BrandsSection({ section }) {
  const items = section?.items || [];
  if (items.length === 0) return null;

  // Duplicate the list so the marquee loops seamlessly
  const loop = [...items, ...items];

  return (
    <section className="py-20 sm:py-24">
      <div className="container mx-auto mb-10 text-center">
        <p className="eyebrow mb-4 justify-center">Brands we stock</p>
        <h2 className="section-title">{section?.heading || '100% Genuine Designer Brands'}</h2>
        {section?.subheading && <p className="section-sub mx-auto max-w-xl">{section.subheading}</p>}
      </div>

      <div className="mask-fade-x group/marquee relative overflow-hidden">
        <div className="flex w-max animate-marquee py-3 group-hover/marquee:[animation-play-state:paused]">
          {loop.map((brand, i) => (
            <BrandTile key={`${brand._id || brand.slug}-${i}`} brand={brand} />
          ))}
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href="/brands" className="link-underline text-sm font-semibold text-ink">
          Explore all brands
        </Link>
      </div>
    </section>
  );
}
