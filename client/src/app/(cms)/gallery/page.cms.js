import Image from 'next/image';
import { getGallery, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Store & Eyewear Gallery | ${settings?.shopName || 'Optical Shop'}`,
    description: `Take a visual tour of ${settings?.shopName || 'our store'}, our optical testing lab, luxury frame displays, and customer consultations.`,
    canonicalPath: '/gallery',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function GalleryPage() {
  const [items, settings] = await Promise.all([getGallery(), getSettings()]);
  const galleryList = items || [];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'Gallery', url: '/gallery' }]} />
        </div>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
            Inside Look
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 mb-3 tracking-tight">
            Our Store & Eyewear Gallery
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            Explore our optical boutique, state-of-the-art vision testing suite, and customer experiences.
          </p>
        </div>

        {galleryList.length === 0 ? (
          <div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center max-w-md mx-auto">
            <h3 className="font-bold text-lg text-neutral-800 mb-2">No photos uploaded yet</h3>
            <p className="text-sm text-neutral-500">
              Photos of our showroom and latest frame launches will be updated here soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {galleryList.map((item, idx) => (
              <div
                key={item._id || idx}
                className="group relative h-64 sm:h-72 rounded-2xl overflow-hidden bg-neutral-100 shadow-sm hover:shadow-md transition-all border border-neutral-200/60"
              >
                {item.image?.url && (
                  <Image
                    src={item.image.url}
                    alt={item.alt || item.caption || 'Store photo'}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 text-white">
                  {item.caption && (
                    <p className="text-xs font-medium leading-snug drop-shadow-sm">
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
