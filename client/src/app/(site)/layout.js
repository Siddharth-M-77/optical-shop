import { getSettings, getCategories, getSeoSettings, getAreas, getGallery } from '@/lib/api';
import { generateLocalBusinessSchema } from '@/lib/jsonld';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import FloatingContact from '@/components/layout/FloatingContact';
import JsonLd from '@/components/common/JsonLd';
import Analytics from '@/components/common/Analytics';

/** Public website chrome: announcement bar, header, footer, floating contact, analytics, business schema. */
export default async function SiteLayout({ children }) {
  const [settings, categories, seo, areas, storePhotos] = await Promise.all([
    getSettings(),
    getCategories(),
    getSeoSettings(),
    getAreas(),
    getGallery('store'),
  ]);

  return (
    <>
      <JsonLd data={generateLocalBusinessSchema(settings, { areas, storePhotos })} />
      <Analytics measurementId={seo?.googleAnalyticsId} />
      <AnnouncementBar settings={settings} />
      <Header settings={settings} categories={categories || []} />
      <main className="flex-1 pb-20 sm:pb-0">{children}</main>
      <Footer settings={settings} categories={categories || []} areas={areas} />
      <FloatingContact settings={settings} />
    </>
  );
}
