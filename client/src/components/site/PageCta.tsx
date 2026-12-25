import type { ReactNode } from 'react';
import ContactActions from './ContactActions';
import { siteConfig } from '@/lib/site-config';

/** Closing Call / WhatsApp block. */
export default function PageCta({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="py-14 sm:py-20">
      <div className="container mx-auto">
        <div data-reveal className="glow-bg rounded-[2rem] border border-gold-300/30 bg-coal-card px-6 py-12 text-paper sm:px-12 sm:py-16">
          <h2 className="max-w-2xl text-balance text-3xl font-bold leading-tight sm:text-5xl">{title}</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-paper/90">{children}</p>
          <ContactActions location="page_cta" dark className="mt-8" />
          <p className="mt-6 text-paper/90">
            {siteConfig.phone.display}, {siteConfig.hours.label.toLowerCase()}
          </p>
        </div>
      </div>
    </section>
  );
}
