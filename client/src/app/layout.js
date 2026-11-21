import '@/styles/globals.css';
import { Fraunces, Manrope } from 'next/font/google';
import { Toaster } from 'sonner';
import { getSettings, getSeoSettings } from '@/lib/api';
import { hexToRgbTriplet } from '@/lib/utils';
import { buildPageMetadata, buildVerification, SITE_URL } from '@/lib/seo';

const fontHeading = Fraunces({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
  axes: ['opsz', 'SOFT'],
});
const fontSans = Manrope({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  // No canonical/hreflang here: every page sets its own (inheriting "/" would mis-canonicalise them)
  const { alternates, ...defaults } = buildPageMetadata({ seoSettings: seo, siteSettings: settings });
  return {
    metadataBase: new URL(SITE_URL),
    ...defaults,
    openGraph: { ...defaults.openGraph, url: undefined },
    verification: buildVerification(seo),
  };
}

/**
 * Root shell shared by the public site and the admin panel:
 * fonts, brand colour variables, favicon and toasts. Site chrome (header/footer)
 * lives in app/(site)/layout.js; the admin has its own layout under app/admin.
 */
export default async function RootLayout({ children }) {
  const settings = await getSettings();

  const primaryRgb = hexToRgbTriplet(settings?.theme?.primaryColor, '15 76 129');
  const secondaryRgb = hexToRgbTriplet(settings?.theme?.secondaryColor, '245 158 11');
  const accentRgb = hexToRgbTriplet(settings?.theme?.accentColor, '14 165 233');

  return (
    <html lang="en" className={`${fontHeading.variable} ${fontSans.variable}`}>
      <head>
        <style>{`
          :root {
            --color-primary: ${primaryRgb};
            --color-secondary: ${secondaryRgb};
            --color-accent: ${accentRgb};
          }
        `}</style>
        {settings?.favicon?.url && <link rel="icon" href={settings.favicon.url} sizes="any" />}
      </head>
      <body className="flex min-h-screen flex-col">
        <Toaster position="top-right" richColors closeButton toastOptions={{ style: { borderRadius: 16 } }} />
        {children}
      </body>
    </html>
  );
}
