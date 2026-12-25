'use client';

import { useEffect, useRef, useState } from 'react';
import { Glasses } from 'lucide-react';
import { cn } from '@/lib/utils';
import { prefersReducedMotion, whenIdle } from './when-idle';

/** Decorative 3D glasses. A plain icon holds the place until three.js is ready, or if WebGL is missing. */
export default function GlassesCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let unmount: (() => void) | undefined;
    let gone = false;
    const cancel = whenIdle(async () => {
      try {
        const { mountGlasses } = await import('./glasses-scene');
        const section = ref.current?.closest<HTMLElement>('[data-hero]');
        if (gone || !ref.current || !section) return;
        unmount = mountGlasses(ref.current, section, prefersReducedMotion());
        setReady(true);
      } catch {
        // No WebGL: the icon stays
      }
    });
    return () => {
      gone = true;
      cancel();
      unmount?.();
    };
  }, []);

  return (
    <>
      <Glasses
        aria-hidden="true"
        strokeWidth={0.8}
        className={cn(
          'absolute left-1/2 top-[140px] h-44 w-44 -translate-x-1/2 -translate-y-1/2 text-gold-300/50 transition-opacity duration-700 lg:left-3/4 lg:top-1/2 lg:h-80 lg:w-80',
          ready && 'opacity-0'
        )}
      />
      <canvas ref={ref} aria-hidden="true" className={cn('pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700', !ready && 'opacity-0')} />
    </>
  );
}
