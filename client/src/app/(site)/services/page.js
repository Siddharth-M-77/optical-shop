import Link from 'next/link';
import Image from 'next/image';
import { getServices, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import { ArrowRight, CheckCircle2, Calendar } from 'lucide-react';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Eye Testing & Clinical Optical Services | ${settings?.shopName || 'Optical Shop'}`,
    description: `Explore complete eye care services including computerized eye testing, progressive lens fitting, contact lens trial, and frame repair in ${settings?.address?.city || 'store'}.`,
    canonicalPath: '/services',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function ServicesPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  const list = services || [];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'Services', url: '/services' }]} />
        </div>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 mb-3 tracking-tight">
            Comprehensive Optical & Eye Care Services
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            From precision digital eye examinations to bespoke lens fitting and repair, our team guarantee superior vision clarity.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {list.map((svc) => (
            <div
              key={svc._id || svc.slug}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-lg transition-all border border-neutral-200 flex flex-col justify-between"
            >
              <div>
                {svc.image?.url ? (
                  <div className="relative h-48 w-full rounded-2xl overflow-hidden mb-6">
                    <Image
                      src={svc.image.url}
                      alt={svc.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                )}

                <h2 className="text-xl font-bold text-neutral-900 mb-3">{svc.title}</h2>
                {svc.shortDescription && (
                  <p className="text-sm text-neutral-600 leading-relaxed mb-6">
                    {svc.shortDescription}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between mt-auto">
                {svc.priceLabel && (
                  <span className="text-xs font-bold bg-neutral-100 text-neutral-800 px-3 py-1 rounded-lg">
                    {svc.priceLabel}
                  </span>
                )}
                <Link
                  href={`/services/${svc.slug}`}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline ml-auto"
                >
                  <span>Read details</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* CTA banner */}
        <div className="mt-16 bg-primary text-white rounded-3xl p-8 sm:p-12 text-center max-w-3xl mx-auto shadow-lg">
          <h2 className="text-2xl sm:text-3xl font-extrabold mb-3">
            Ready to test your vision?
          </h2>
          <p className="text-sm sm:text-base text-white/90 mb-6 max-w-xl mx-auto">
            Book an appointment online or walk into our optical store for a complimentary checkup.
          </p>
          <Link
            href="/book-appointment"
            className="inline-flex items-center gap-2 bg-secondary text-neutral-900 font-bold px-7 py-3.5 rounded-xl shadow-md hover:scale-105 transition-all text-sm sm:text-base"
          >
            <Calendar className="w-4 h-4" />
            <span>Book Free Appointment</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
