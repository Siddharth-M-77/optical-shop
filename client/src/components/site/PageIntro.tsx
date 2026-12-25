import type { ReactNode } from 'react';
import Breadcrumbs from '@/components/common/Breadcrumbs';

type Props = { crumb: string; path: string; title: string; children: ReactNode };

/** Top of every inner page: breadcrumbs, the page's only H1 and a short lead. */
export default function PageIntro({ crumb, path, title, children }: Props) {
  return (
    <section className="glow-bg bg-grain border-b border-white/10">
      <div className="container mx-auto pb-14 pt-4 sm:pb-24">
        <Breadcrumbs items={[{ name: crumb, url: path }]} />
        <h1 className="mt-8 max-w-4xl overflow-hidden pb-2 text-4xl font-bold leading-[1.1] sm:text-6xl">
          <span className="block animate-line-up text-balance">{title}</span>
        </h1>
        <div className="mt-5 max-w-2xl space-y-4 text-lg leading-relaxed text-paper/90">{children}</div>
      </div>
    </section>
  );
}
