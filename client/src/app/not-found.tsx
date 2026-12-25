import type { Metadata } from 'next';
import SiteChrome from '@/components/layout/SiteChrome';
import NotFoundContent from '@/components/site/NotFoundContent';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `Page nahi mila (404) | ${siteConfig.name}`,
  description: 'Yeh page maujood nahi hai. Home ya Contact page par jaayein.',
};

export default function NotFound() {
  return (
    <SiteChrome dark>
      <NotFoundContent />
    </SiteChrome>
  );
}
