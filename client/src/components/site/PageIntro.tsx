import type { ReactNode } from 'react';
import Breadcrumbs from '@/components/common/Breadcrumbs';

type Props = { crumb: string; path: string; title: string; children: ReactNode };

/** Top of every inner page: breadcrumbs, the page's only H1 and a short lead. */
export default function PageIntro({ crumb, path, title, children }: Props) {
  return (
    <section className="border-b border-neutral-200/70 bg-white">
      <div className="container mx-auto pb-12 pt-4 sm:pb-16">
        <Breadcrumbs items={[{ name: crumb, url: path }]} />
        <h1 className="mt-6 max-w-3xl text-balance font-heading text-4xl font-light leading-tight sm:text-5xl">{title}</h1>
        <div className="mt-5 max-w-2xl space-y-4 text-lg leading-relaxed text-neutral-700">{children}</div>
      </div>
    </section>
  );
}
