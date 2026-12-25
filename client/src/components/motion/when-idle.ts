/** Runs after the page has loaded and the browser is idle, so animation code never delays the content. */
export function whenIdle(callback: () => void) {
  let cancelled = false;
  const run = () => !cancelled && callback();
  const queue = () => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 1500 });
    else setTimeout(run, 200); // Safari
  };
  if (document.readyState === 'complete') queue();
  else window.addEventListener('load', queue, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener('load', queue);
  };
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
