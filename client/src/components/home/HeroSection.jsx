'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight, BadgeCheck, ShieldCheck, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

function TrustStrip({ settings }) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/70">
      <span className="flex items-center gap-2">
        <BadgeCheck className="h-4 w-4 text-gold-300" />
        Free computerised eye test
      </span>
      <span className="flex items-center gap-2">
        <ShieldCheck className="h-4 w-4 text-gold-300" /> Genuine branded frames
      </span>
      <span className="flex items-center gap-2">
        <Eye className="h-4 w-4 text-gold-300" /> Visit our store
        {settings?.address?.area ? ` · ${settings.address.area}` : ''}
      </span>
    </div>
  );
}

export default function HeroSection({ section, settings }) {
  const content = section?.content || {};
  const slides = content.slides || [];
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const interval = (content.interval || 6) * 1000;
  const autoplay = content.autoplay && slides.length > 1;

  const go = useCallback((dir) => setCurrent((p) => (p + dir + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (!autoplay || paused) return;
    const timer = setTimeout(() => go(1), interval);
    return () => clearTimeout(timer);
  }, [autoplay, paused, interval, current, go]);

  if (slides.length === 0) {
    return (
      <section className="relative overflow-hidden bg-ink py-28 text-white lg:py-40">
        <div className="bg-grain absolute inset-0" />
        <div className="absolute -right-40 top-0 h-[30rem] w-[30rem] rounded-full bg-primary/40 blur-[140px]" />
        <div className="container relative mx-auto max-w-4xl">
          <p className="eyebrow mb-6 text-gold-300 before:bg-gold-300">Opticians & Eyewear Studio</p>
          <h1 className="text-balance font-heading text-5xl font-light leading-[1.02] sm:text-7xl">
            Clear vision, <em className="text-gold-200">beautifully</em> framed in {settings?.address?.city || 'your city'}.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/70">
            Computerised eye examinations, branded frames and precision lenses — all under one roof.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/book-appointment" className="btn-gold">
              Book Free Eye Test <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/products" className="btn-glass">
              Explore Collection
            </Link>
          </div>
          <TrustStrip settings={settings} />
        </div>
      </section>
    );
  }

  return (
    <section
      className="relative overflow-hidden bg-ink"
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[min(88vh,760px)] min-h-[560px] w-full">
        {slides.map((slide, index) => {
          const isActive = index === current;
          const Heading = index === 0 ? 'h1' : 'h2';
          return (
            <div
              key={slide._id || index}
              className={cn(
                'absolute inset-0 transition-opacity duration-[1200ms] ease-in-out',
                isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
              )}
              aria-hidden={!isActive}
            >
              {slide.image?.url && (
                <div className={cn('absolute inset-0', isActive && 'animate-ken-burns')} key={isActive ? `on-${current}` : 'off'}>
                  <Image
                    src={slide.image.url}
                    alt={slide.image.alt || slide.heading || 'Eyewear'}
                    fill
                    sizes="100vw"
                    className="object-cover object-center"
                    priority={index === 0}
                  />
                </div>
              )}

              {/* Layered overlays for legibility + depth */}
              <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/75 to-ink/10" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
              <div className="bg-grain absolute inset-0 opacity-70" />

              <div className="container relative mx-auto flex h-full items-center">
                <div className="max-w-2xl pb-16 text-white">
                  {isActive && (
                    <>
                      <p className="eyebrow mb-6 animate-fade-up text-gold-300 before:bg-gold-300">
                        {settings?.shopName || 'Opticians'} · {String(index + 1).padStart(2, '0')}
                      </p>
                      <Heading
                        className="text-balance animate-fade-up font-heading text-[2.6rem] font-light leading-[1.04] text-white [animation-delay:120ms] sm:text-6xl lg:text-7xl"
                      >
                        {slide.heading}
                      </Heading>
                      {slide.subheading && (
                        <p className="mt-6 max-w-lg animate-fade-up text-base leading-relaxed text-white/75 [animation-delay:240ms] sm:text-lg">
                          {slide.subheading}
                        </p>
                      )}
                      <div className="mt-10 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:360ms]">
                        {slide.ctaText && slide.ctaLink && (
                          <Link href={slide.ctaLink} className="btn-gold px-7 py-3.5">
                            {slide.ctaText} <ArrowRight className="h-4 w-4" />
                          </Link>
                        )}
                        {slide.secondaryCtaText && slide.secondaryCtaLink && (
                          <Link href={slide.secondaryCtaLink} className="btn-glass px-7 py-3.5">
                            {slide.secondaryCtaText}
                          </Link>
                        )}
                      </div>
                      <div className="animate-fade-up [animation-delay:480ms]">
                        <TrustStrip settings={settings} />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-20">
          <div className="container mx-auto flex items-end justify-between gap-6 pb-8">
            {/* Progress indicators */}
            <div className="flex flex-1 gap-3 sm:max-w-md">
              {slides.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className="group flex-1 py-3 text-left"
                >
                  <span className="relative block h-[2px] overflow-hidden rounded-full bg-white/20">
                    <span
                      key={i === current ? `p-${current}-${paused}` : 'idle'}
                      className={cn(
                        'absolute inset-0 origin-left bg-gold-300',
                        i < current && 'scale-x-100',
                        i > current && 'scale-x-0',
                        i === current && (autoplay && !paused ? 'animate-progress' : 'scale-x-100')
                      )}
                      style={i === current && autoplay && !paused ? { animationDuration: `${interval}ms` } : undefined}
                    />
                  </span>
                  <span className="mt-2 hidden truncate text-[11px] font-medium text-white/50 transition-colors group-hover:text-white sm:block">
                    {s.heading}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => go(-1)}
                aria-label="Previous slide"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white backdrop-blur transition-all hover:bg-white hover:text-ink"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => go(1)}
                aria-label="Next slide"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white backdrop-blur transition-all hover:bg-white hover:text-ink"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
