import { Toaster } from 'sonner';
import { getSettings } from '@/lib/api';
import AnnouncementBar from '@/components/layout/AnnouncementBar';
import SiteChrome from '@/components/layout/SiteChrome';

/**
 * Pages driven by the Express/MongoDB backend. The .cms.js files are only built when
 * NEXT_PUBLIC_ENABLE_CMS=true (see pageExtensions in next.config.mjs), because the sample content (brands, prices, reviews)
 * must be replaced with real data before it is public.
 */
export default async function CmsLayout({ children }) {
  const settings = await getSettings();
  return (
    <SiteChrome lang="en" banner={<AnnouncementBar settings={settings} />}>
      <Toaster position="top-right" richColors closeButton toastOptions={{ style: { borderRadius: 16 } }} />
      {children}
    </SiteChrome>
  );
}
