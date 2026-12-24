import Link from 'next/link';
import Image from 'next/image';
import { getBrands, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Designer Optical Brands & Eyewear | ${settings?.shopName || 'Optical Shop'}`,
    description: `Shop original prescription frames and sunglasses from world-class brands like Ray-Ban, Oakley, Vogue, Titan, and Carrera in ${settings?.address?.city || 'store'}.`,
    canonicalPath: '/brands',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function BrandsPage() {
  const [brands, settings] = await Promise.all([getBrands(), getSettings()]);
  const list = brands || [];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'Brands', url: '/brands' }]} />
        </div>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 mb-3 tracking-tight">
            Original Designer Eyewear Brands
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            We are authorized retailers for premier global eyewear and lens brands. Every frame comes with brand authenticity certificates and manufacturer warranty.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {list.map((brand) => (
            <Link
              key={brand._id || brand.slug}
              href={`/brands/${brand.slug}`}
              className="bg-white rounded-2xl p-6 border border-neutral-200/80 hover:border-primary hover:shadow-lg transition-all flex flex-col items-center justify-center text-center group h-40"
            >
              {brand.logo?.url ? (
                <div className="relative h-14 w-32 grayscale group-hover:grayscale-0 transition-all opacity-80 group-hover:opacity-100 mb-2">
                  <Image
                    src={brand.logo.url}
                    alt={brand.name}
                    fill
                    sizes="128px"
                    className="object-contain"
                  />
                </div>
              ) : (
                <span className="font-heading font-bold text-base text-neutral-800 group-hover:text-primary transition-colors">
                  {brand.name}
                </span>
              )}
              <span className="text-[11px] font-semibold text-neutral-400 group-hover:text-primary transition-colors mt-1">
                View Collection &rarr;
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
