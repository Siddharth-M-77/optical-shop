import { getTestimonials, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import GoogleReviewCTA from '@/components/home/GoogleReviewCTA';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Customer Reviews & Testimonials | ${settings?.shopName || 'Optical Shop'}`,
    description: `Read genuine feedback and experiences from our customers on their eyewear purchases and eye testing at ${settings?.shopName || 'our store'}.`,
    canonicalPath: '/testimonials',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function TestimonialsPage() {
  const [testimonials, settings] = await Promise.all([
    getTestimonials(),
    getSettings(),
  ]);

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'Testimonials', url: '/testimonials' }]} />
        </div>

        <TestimonialsSection
          section={{
            heading: 'What Our Customers Say',
            subheading: 'Verified reviews from local customers who trust us with their vision and family eye care.',
            items: testimonials || [],
          }}
        />

        <div className="mt-12">
          <GoogleReviewCTA section={{ heading: 'Share Your Experience' }} settings={settings} />
        </div>
      </div>
    </div>
  );
}
