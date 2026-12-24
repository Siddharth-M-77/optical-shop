import type { ReactNode } from 'react';
import Analytics from '@/components/common/Analytics';
import FloatingContact from './FloatingContact';
import Footer from './Footer';
import Header from './Header';

/** Header, footer, sticky contact bar and analytics around every public page. */
export default function SiteChrome({ children, banner, lang }: { children: ReactNode; banner?: ReactNode; lang?: string }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-5 focus:py-3 focus:text-white"
      >
        Seedhe content par jaayein
      </a>
      {banner}
      <Header />
      <main id="main" tabIndex={-1} lang={lang} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <FloatingContact />
      <Analytics />
    </>
  );
}
