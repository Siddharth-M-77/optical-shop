'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import 'locomotive-scroll/dist/locomotive-scroll.css';
import { prefersReducedMotion, whenIdle } from './when-idle';

/**
 * Smooth scrolling (Locomotive Scroll) and scroll animations (GSAP ScrollTrigger) for the public pages.
 *
 * Pages stay plain server-rendered HTML and opt in with attributes:
 *   data-reveal          element rises in when it enters the screen
 *   data-reveal-group    its children rise in one after another
 *   data-words           its child spans light up word by word
 *   data-marquee="-1|1"  row slides sideways with the scroll
 *   data-scatter         photos arrive at the top, bottom and middle while the section stays on screen
 *   data-fly             photo flies in from the left, below or the right and settles
 *   data-stack           cards shrink back as the next one covers them
 *   data-lens            a lens passes over blurred letters
 *   data-hero            text leaves while the 3D glasses fly past
 *   data-scroll-speed    parallax, handled by Locomotive Scroll
 * Everything is readable without this script, and it does nothing for visitors who prefer reduced motion.
 */
export default function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const cancel = whenIdle(async () => {
      const [{ gsap }, { ScrollTrigger }, { default: LocomotiveScroll }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('locomotive-scroll'),
      ]);
      if (!gone) stop = start(gsap, ScrollTrigger, LocomotiveScroll);
    });
    return () => {
      gone = true;
      cancel();
      stop?.();
    };
  }, [pathname]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]">
      <div data-progress className="h-full origin-left scale-x-0 bg-gradient-to-r from-neon-yellow to-neon-pink" />
    </div>
  );
}

type Gsap = typeof import('gsap').gsap;
type Trigger = typeof import('gsap/ScrollTrigger').ScrollTrigger;
type Locomotive = typeof import('locomotive-scroll').default;

const HEADER = 72;
/** Where photos land, in % of the screen, and the side they come from. Neighbours never share a spot. */
const SPOTS = [
  { x: 21, y: 38, from: 'top' },
  { x: 79, y: 68, from: 'bottom' },
  { x: 50, y: 53, from: 'middle' },
  { x: 21, y: 68, from: 'bottom' },
  { x: 79, y: 38, from: 'top' },
  { x: 50, y: 53, from: 'middle' },
] as const;
const all = (selector: string, root: ParentNode = document) => Array.from(root.querySelectorAll<HTMLElement>(selector));
const belowFold = (el: Element) => el.getBoundingClientRect().top > window.innerHeight * 0.9;

function start(gsap: Gsap, ScrollTrigger: Trigger, LocomotiveScroll: Locomotive) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // phone address bar showing/hiding

  const loco = new LocomotiveScroll({ lenisOptions: { lerp: 0.09 }, scrollCallback: () => ScrollTrigger.update() });
  const undo: (() => void)[] = [];

  const context = gsap.context(() => {
    gsap.fromTo('[data-progress]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

    // Sections that get extra height come first, so later triggers measure the final page
    all('[data-hero]').forEach((section) => {
      if (window.scrollY > 40) return; // changing the height now would move what the visitor is reading
      const stage = section.querySelector<HTMLElement>('[data-hero-stage]')!;
      // A stage taller than the screen sticks once its bottom is visible
      const stickyTop = () => Math.min(HEADER, window.innerHeight - stage.offsetHeight);
      const size = () => {
        stage.style.top = `${stickyTop()}px`;
        section.style.height = `${stage.offsetHeight + window.innerHeight * 1.1}px`;
      };
      size();
      ScrollTrigger.addEventListener('refreshInit', size);
      undo.push(() => {
        ScrollTrigger.removeEventListener('refreshInit', size);
        section.style.height = stage.style.top = '';
      });
      gsap
        .timeline({ scrollTrigger: { trigger: section, start: () => `top ${stickyTop()}`, end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } })
        .to('[data-hero-text]', { autoAlpha: 0, y: -70, duration: 0.35, ease: 'power1.in' }, 0.02)
        .fromTo('[data-hero-sign]', { autoAlpha: 0, scale: 0.35 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power2.out' }, 0.4)
        .to({}, { duration: 0.1 });
    });

    all('[data-scatter]').forEach((section) => {
      const cards = all('li', section);
      const size = () => (section.style.height = `${window.innerHeight * (1.4 + cards.length * 0.5)}px`);
      section.dataset.on = '';
      size();
      ScrollTrigger.addEventListener('refreshInit', size);
      undo.push(() => {
        ScrollTrigger.removeEventListener('refreshInit', size);
        section.style.height = '';
        delete section.dataset.on;
      });

      // Load the photos shortly before they are needed: off-screen lazy images would pop in late
      ScrollTrigger.create({ trigger: section, start: 'top 200%', once: true, onEnter: () => all('img', section).forEach((img) => ((img as HTMLImageElement).loading = 'eager')) });

      const wide = window.innerWidth >= 768;
      const stay = wide ? 2.1 : 1.3; // photos on screen together: about three, or two on phones
      const staying = cards.length - (wide ? 3 : 2); // the last ones do not leave
      const timeline = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 55%', end: 'bottom bottom', scrub: 0.6, invalidateOnRefresh: true } });
      cards.forEach((card, i) => {
        const { x, y, from } = SPOTS[i % SPOTS.length];
        const tilt = (i % 2 ? 1 : -1) * 3;
        const away = from === 'top' ? -1 : from === 'bottom' ? 1 : 0;
        card.style.setProperty('--x', `${x}%`);
        card.style.setProperty('--y', `${y}%`);
        timeline.fromTo(
          card,
          { y: () => away * window.innerHeight * 0.85, scale: away ? 0.8 : 0.1, rotation: tilt * 7, autoAlpha: 0 },
          { y: 0, scale: 1, rotation: tilt, autoAlpha: 1, duration: 1, ease: 'power2.out' },
          i
        );
        if (i < staying) {
          timeline.to(card, { y: () => (away || -1) * window.innerHeight * -0.3, scale: 0.7, rotation: -tilt * 3, autoAlpha: 0, duration: 0.9, ease: 'power1.in' }, i + stay);
        }
      });
      // The title makes room once the second photo arrives
      timeline.to(section.querySelector('h2'), { autoAlpha: 0, scale: 0.85, duration: 0.7 }, 1.1);
      timeline.to({}, { duration: 0.6 });
    });

    all('[data-lens]').forEach((section) => {
      const chart = section.querySelector<HTMLElement>('[data-lens-chart]')!;
      section.style.height = '260vh';
      chart.dataset.on = '';
      undo.push(() => {
        section.style.height = '';
        delete chart.dataset.on;
      });
      gsap
        .timeline({ defaults: { ease: 'sine.inOut' }, scrollTrigger: { trigger: section, start: 'top 20%', end: 'bottom bottom', scrub: 0.6 } })
        .fromTo(chart, { '--lx': '50%', '--ly': '16%', '--lr': '22%' }, { '--lx': '60%', '--ly': '32%', duration: 1 })
        .to(chart, { '--lx': '40%', '--ly': '54%', duration: 1 })
        .to(chart, { '--lx': '60%', '--ly': '78%', duration: 1 })
        .to(chart, { '--lx': '50%', '--ly': '50%', '--lr': '56%', duration: 1.2 })
        .to({}, { duration: 0.3 });
    });

    all('[data-stack] > li').forEach((item, i, items) => {
      const next = items[i + 1];
      if (!next) return;
      gsap.to(item.firstElementChild, {
        scale: 0.92,
        ease: 'none',
        scrollTrigger: { trigger: next, start: 'top 85%', end: 'top 20%', scrub: true },
      });
    });

    all('[data-marquee]').forEach((row) => {
      // Slow enough to read: about a third of the screen width while the row crosses the whole screen
      const travel = () => -Math.min(window.innerWidth * 0.35, 420);
      const left = Number(row.dataset.marquee) < 0;
      gsap.fromTo(
        row,
        { x: () => (left ? 0 : travel()) },
        { x: () => (left ? travel() : 0), ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: 1, invalidateOnRefresh: true } }
      );
    });

    all('[data-words]').forEach((text) => {
      if (!belowFold(text)) return;
      gsap.from(text.children, { opacity: 0, y: 14, stagger: 0.1, scrollTrigger: { trigger: text, start: 'top 95%', end: 'top 65%', scrub: 0.2 } });
    });

    all('[data-fly]').filter(belowFold).forEach((item, i) => {
      const side = (i % 3) - 1; // left, below, right
      gsap.from(item.firstElementChild, {
        x: side * 160,
        y: side === 0 ? 200 : 110,
        rotation: side * 14,
        rotateX: -35,
        scale: 0.6,
        opacity: 0,
        transformPerspective: 1000,
        ease: 'power2.out',
        scrollTrigger: { trigger: item, start: 'top bottom', end: 'top 60%', scrub: 0.5 },
      });
    });

    // Only elements that are still off screen are hidden, so nothing visible ever flickers
    all('[data-reveal]').filter(belowFold).forEach((el) => {
      gsap.from(el, { autoAlpha: 0, y: 40, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 96%' } });
    });
    all('[data-reveal-group]').filter(belowFold).forEach((group) => {
      gsap.from(group.children, { autoAlpha: 0, y: 48, rotateX: -18, transformPerspective: 900, duration: 0.6, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: group, start: 'top 94%' } });
    });
  });

  ScrollTrigger.refresh();
  document.fonts?.ready.then(() => ScrollTrigger.refresh());

  return () => {
    context.revert();
    undo.forEach((fn) => fn());
    loco.destroy();
  };
}
