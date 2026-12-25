import type { ReactNode } from 'react';
import Intro from '@/components/motion/Intro';
import SiteChrome from '@/components/layout/SiteChrome';

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Intro />
      <SiteChrome dark>{children}</SiteChrome>
    </>
  );
}
