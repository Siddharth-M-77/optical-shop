'use client';

/**
 * GA4 event helper. Safe to call when GA is missing or blocked: it does nothing and
 * never prevents the browser from following the link.
 *
 * Events: call_click, whatsapp_click, direction_click, appointment_submit.
 * @param {string} name
 * @param {Record<string, unknown>} [params]
 */
export function trackEvent(name, params = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, { page_path: window.location.pathname, ...params });
    }
  } catch {
    /* never break the UI for analytics */
  }
}
