import '@/styles/globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Fraunces, Manrope } from 'next/font/google';
import { getSettings } from '@/lib/api';
import { cmsEnabled, siteConfig } from '@/lib/site-config';
import { hexToRgbTriplet } from '@/lib/utils';

const fontHeading = Fraunces({ subsets: ['latin'], variable: '--font-heading', display: 'swap', axes: ['opsz'] });
const fontSans = Manrope({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

const gscToken = process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: siteConfig.name,
  formatDetection: { telephone: false },
  ...(gscToken && { verification: { google: gscToken } }),
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover', // lets the sticky bar use env(safe-area-inset-bottom)
  themeColor: '#0e1424',
};

/** Brand colours picked in the admin panel. Without the CMS, globals.css supplies the defaults. */
async function ThemeOverrides() {
  if (!cmsEnabled) return null;
  const { theme, favicon } = (await getSettings()) as {
    theme?: { primaryColor?: string; secondaryColor?: string; accentColor?: string };
    favicon?: { url?: string };
  };
  return (
    <>
      <style>{`:root{--color-primary:${hexToRgbTriplet(theme?.primaryColor, '15 76 129')};--color-secondary:${hexToRgbTriplet(theme?.secondaryColor, '245 158 11')};--color-accent:${hexToRgbTriplet(theme?.accentColor, '14 165 233')}}`}</style>
      {favicon?.url && <link rel="icon" href={favicon.url} sizes="any" />}
    </>
  );
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Website text is Hinglish: Hindi written in Latin script
    <html lang="hi-Latn" className={`${fontHeading.variable} ${fontSans.variable}`}>
      <head>
        <ThemeOverrides />
      </head>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
