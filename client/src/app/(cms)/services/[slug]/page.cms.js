import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getServiceBySlug, getSettings, getSeoSettings } from '@/lib/api';
import { buildAlternates, buildPageMetadata } from '@/lib/seo';
import { hasHindi } from '@/lib/i18n';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import { Calendar, CheckCircle2, ArrowRight } from 'lucide-react';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [service, settings, seo] = await Promise.all([
    getServiceBySlug(slug),
    getSettings(),
    getSeoSettings(),
  ]);

  if (!service) return {};

  return buildPageMetadata({
    title: service.seo?.metaTitle || `${service.title} | ${settings?.shopName || 'Optical Shop'}`,
    description: service.seo?.metaDescription || service.shortDescription,
    image: service.image,
    canonicalPath: `/services/${service.slug}`,
    languages: hasHindi(service) ? buildAlternates(`/services/${service.slug}`, `/hi/services/${service.slug}`) : undefined,
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug),
    getSettings(),
  ]);

  if (!service) {
    notFound();
  }

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <Breadcrumbs
            items={[
              { name: 'Services', url: '/services' },
              { name: service.title, url: `/services/${service.slug}` },
            ]}
          />
        </div>

        <article className="bg-white rounded-3xl p-6 sm:p-12 border border-neutral-200 shadow-sm mb-12">
          {service.image?.url && (
            <div className="relative h-64 sm:h-96 w-full rounded-2xl overflow-hidden mb-8">
              <Image
                src={service.image.url}
                alt={service.title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
                priority
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-900">
              {service.title}
            </h1>
            {hasHindi(service) && (
              <Link href={`/hi/services/${service.slug}`} hrefLang="hi-IN" lang="hi" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
                हिंदी में पढ़ें →
              </Link>
            )}
            {service.priceLabel && (
              <span className="text-sm font-bold bg-primary/10 text-primary px-3 py-1.5 rounded-lg">
                {service.priceLabel}
              </span>
            )}
          </div>

          {service.shortDescription && (
            <p className="text-base sm:text-lg text-neutral-600 mb-8 font-medium leading-relaxed">
              {service.shortDescription}
            </p>
          )}

          <div
            className="prose prose-neutral max-w-none text-neutral-700 leading-relaxed text-sm sm:text-base border-t border-neutral-100 pt-6 mb-8"
            dangerouslySetInnerHTML={{ __html: service.content }}
          />

          <div className="bg-neutral-50 rounded-2xl p-6 border border-neutral-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-neutral-900 text-base">
                Ready to schedule this service?
              </h3>
              <p className="text-xs text-neutral-500">
                Book a slot with our optometrist in advance to skip the queue.
              </p>
            </div>
            <Link
              href="/book-appointment"
              className="inline-flex items-center gap-2 bg-primary text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow hover:opacity-95 transition-all shrink-0"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Appointment</span>
            </Link>
          </div>
        </article>
      </div>
    </div>
  );
}
