import Link from 'next/link';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { getAreas, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: 'Areas we serve',
    description: `Neighbourhoods served by ${settings?.shopName || 'our optical store'} — free eye tests and branded eyewear near you.`,
    canonicalPath: '/areas',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function AreasIndex() {
  const [areas, settings] = await Promise.all([getAreas(), getSettings()]);
  const sorted = [...areas].sort((a, b) => (a.distanceFromShop ?? 99) - (b.distanceFromShop ?? 99));
  return (
    <div className="container mx-auto py-10 sm:py-16">
      <Breadcrumbs items={[{ name: 'Areas we serve', url: '/areas' }]} />
      <div className="mt-8 max-w-2xl">
        <p className="eyebrow mb-4">Near you</p>
        <h1 className="font-heading text-4xl font-light text-ink sm:text-6xl">Areas we serve</h1>
        <p className="mt-4 text-neutral-500">
          Customers visit {settings?.shopName || 'us'} from these neighbourhoods. Pick yours for directions and local details.
        </p>
      </div>
      {sorted.length === 0 ? (
        <p className="mt-12 text-neutral-500">Area pages are coming soon.</p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map((a) => (
            <Link key={a.slug} href={`/areas/${a.slug}`} className="card card-hover group flex items-center justify-between p-6">
              <span>
                <span className="block font-heading text-xl text-ink">{a.name}</span>
                {a.distanceFromShop != null && (
                  <span className="mt-1 flex items-center gap-1.5 text-sm text-neutral-500">
                    <MapPin className="h-3.5 w-3.5" /> {a.distanceFromShop} km{a.travelTime ? ` · ${a.travelTime}` : ''}
                  </span>
                )}
              </span>
              <ArrowUpRight className="h-5 w-5 text-neutral-400 transition group-hover:text-ink" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
