import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Clock, Navigation, Landmark, ArrowRight, Calendar } from 'lucide-react';
import { getAreaBySlug, getSettings, getSeoSettings } from '@/lib/api';
import { buildAlternates, buildPageMetadata } from '@/lib/seo';
import { hasHindi } from '@/lib/i18n';
import { cleanPhoneNumber } from '@/lib/utils';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import StorePhotos from '@/components/home/StorePhotos';
import TrackedLink from '@/components/common/TrackedLink';

const plain = (html = '') => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [area, settings, seo] = await Promise.all([getAreaBySlug(slug), getSettings(), getSeoSettings()]);
  if (!area) return {};
  const dist = area.distanceFromShop != null ? ` – ${area.distanceFromShop} km away` : '';
  return buildPageMetadata({
    title: area.seo?.metaTitle || `Optician near ${area.name}${dist}`,
    description: area.seo?.metaDescription || plain(area.uniqueContent).slice(0, 158),
    image: area.image,
    canonicalPath: `/areas/${area.slug}`,
    noindex: area.seo?.noindex,
    languages: hasHindi(area) ? buildAlternates(`/areas/${area.slug}`, `/hi/areas/${area.slug}`) : undefined,
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function AreaPage({ params }) {
  const { slug } = await params;
  const [area, settings] = await Promise.all([getAreaBySlug(slug), getSettings()]);
  if (!area) notFound();

  const shop = settings?.shopName || 'our store';
  const shopArea = [settings?.address?.area, settings?.address?.city].filter(Boolean).join(', ');

  return (
    <div>
      <section className="relative overflow-hidden border-b border-neutral-200/70 bg-white">
        {area.image?.url && (
          <div className="absolute inset-y-0 right-0 hidden w-1/2 md:block">
            <Image src={area.image.url} alt={area.image.alt || area.name} fill sizes="50vw" className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent" />
          </div>
        )}
        <div className="container relative mx-auto py-10 sm:py-16">
          <Breadcrumbs items={[{ name: 'Areas we serve', url: '/areas' }, { name: area.name, url: `/areas/${area.slug}` }]} />
          <div className="mt-8 max-w-2xl">
            <p className="eyebrow mb-4">Serving {area.name}</p>
            <h1 className="text-balance font-heading text-4xl font-light leading-[1.05] text-ink sm:text-6xl">
              Your optician near {area.name}
            </h1>
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              {area.distanceFromShop != null && (
                <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2">
                  <Navigation className="h-4 w-4 text-gold-500" /> {area.distanceFromShop} km from our store
                </span>
              )}
              {area.travelTime && (
                <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2">
                  <Clock className="h-4 w-4 text-gold-500" /> {area.travelTime}
                </span>
              )}
              {shopArea && (
                <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2">
                  <MapPin className="h-4 w-4 text-gold-500" /> Store in {shopArea}
                </span>
              )}
            </div>
            {hasHindi(area) && (
              <Link href={`/hi/areas/${area.slug}`} hrefLang="hi-IN" className="mt-6 inline-block text-sm font-semibold text-primary hover:underline">
                हिंदी में पढ़ें →
              </Link>
            )}
          </div>
        </div>
      </section>

      <div className="container mx-auto grid grid-cols-1 gap-12 py-14 lg:grid-cols-12">
        <article
          className="prose prose-neutral max-w-none lg:col-span-8 prose-headings:font-heading prose-headings:font-normal prose-a:text-primary"
          dangerouslySetInnerHTML={{ __html: area.uniqueContent || '' }}
        />
        <aside className="space-y-4 lg:col-span-4">
          {area.nearbyLandmarks?.length > 0 && (
            <div className="card p-6">
              <h2 className="flex items-center gap-2 font-sans text-sm font-bold text-ink">
                <Landmark className="h-4 w-4 text-gold-500" /> Landmarks near {area.name}
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-neutral-600">
                {area.nearbyLandmarks.map((l) => (
                  <li key={l} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-gold-400" />
                    {l}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="rounded-3xl bg-ink p-6 text-white">
            <p className="font-heading text-xl">Visit {shop}</p>
            <p className="mt-1 text-sm text-white/60">Free computerised eye test · Branded frames</p>
            <div className="mt-5 flex flex-col gap-2">
              <Link href="/book-appointment" className="btn-gold">
                <Calendar className="h-4 w-4" /> Book free eye test
              </Link>
              {settings?.googleMapLink && (
                <TrackedLink kind="direction" href={settings.googleMapLink} target="_blank" rel="noopener noreferrer" className="btn-glass">
                  <Navigation className="h-4 w-4" /> Directions from {area.name}
                </TrackedLink>
              )}
              {settings?.phone && (
                <TrackedLink kind="call" href={`tel:+${cleanPhoneNumber(settings.phone)}`} className="btn-glass">
                  Call {settings.phone}
                </TrackedLink>
              )}
            </div>
          </div>
        </aside>
      </div>

      <StorePhotos settings={settings} title="Our store" className="border-t border-neutral-200/70 bg-white" />

      {area.others?.length > 0 && (
        <section className="container mx-auto py-14">
          <h2 className="font-heading text-2xl text-ink">Other areas we serve</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            {area.others.map((o) => (
              <Link
                key={o.slug}
                href={`/areas/${o.slug}`}
                className="group inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition hover:border-ink hover:text-ink"
              >
                {o.name}
                {o.distanceFromShop != null && <span className="text-xs text-neutral-400">{o.distanceFromShop} km</span>}
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
