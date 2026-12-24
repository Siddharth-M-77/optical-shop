import { getFaqs, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import FAQSection from '@/components/home/FAQSection';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Frequently Asked Questions | ${settings?.shopName || 'Optical Shop'}`,
    description: `Answers to common questions regarding prescription lenses, eye exams, frame warranties, progressive glasses, and sunglasses at ${settings?.shopName || 'our optical shop'}.`,
    canonicalPath: '/faq',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function FAQPage() {
  const [faqs] = await Promise.all([getFaqs()]);
  const faqItems = faqs || [];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'FAQ', url: '/faq' }]} />
        </div>

        <FAQSection
          section={{
            heading: 'Eyewear & Eye Testing FAQs',
            subheading: 'Everything you need to know about our optometrist consultations, lens options, and store policies.',
            items: faqItems,
          }}
        />
      </div>
    </div>
  );
}
