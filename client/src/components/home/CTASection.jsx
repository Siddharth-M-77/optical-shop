import Link from 'next/link';
import { ArrowRight, Glasses } from 'lucide-react';

export default function CTASection({ section, settings }) {
  const content = section?.content || {};

  return (
    <section className="pb-20 sm:pb-28">
      <div className="container mx-auto">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-20 text-center text-white sm:px-12 sm:py-24">
          <div className="bg-grain pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,.18),transparent_60%)]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/2 h-64 w-[44rem] -translate-x-1/2 rounded-full bg-ink/50 blur-3xl" />
          {/* Decorative lens rings */}
          <div className="pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -left-12 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full border border-white/10" />

          <div className="relative mx-auto max-w-3xl">
            <span className="mx-auto mb-8 flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-gold-200 ring-1 ring-white/20 backdrop-blur">
              <Glasses className="h-6 w-6" strokeWidth={1.5} />
            </span>
            <h2 className="text-balance font-heading text-4xl font-light leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              {section?.heading || 'Get Your Vision Tested by Certified Optometrists'}
            </h2>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              {content.text ||
                `Visit ${settings?.shopName || 'our store'} today for a free computerised eye check-up and a wide range of frames.`}
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link href={content.buttonLink || '/book-appointment'} className="btn-gold px-8 py-4">
                {content.buttonText || 'Book Appointment'} <ArrowRight className="h-4 w-4" />
              </Link>
              {content.secondaryButtonText && content.secondaryButtonLink && (
                <Link href={content.secondaryButtonLink} className="btn-glass px-8 py-4">
                  {content.secondaryButtonText}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
