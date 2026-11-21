import { getHomepage, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import SectionRenderer from '@/components/home/SectionRenderer';
import StorePhotos from '@/components/home/StorePhotos';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    canonicalPath: '/',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function HomePage() {
  const [homepageData, settings] = await Promise.all([
    getHomepage(),
    getSettings(),
  ]);

  return (
    <div>
      <SectionRenderer
        sections={homepageData?.sections || []}
        settings={settings}
        inject={{ before: 'testimonials', node: <StorePhotos settings={settings} /> }}
      />
    </div>
  );
}
