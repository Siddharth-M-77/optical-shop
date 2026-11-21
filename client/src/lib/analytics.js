'use client';

/**
 * GA4 event helper. Events used as conversions (mark them as "Key events" in GA4 →
 * Admin → Events): whatsapp_click, call_click, appointment_submit, direction_click.
 * Safe to call when GA isn't configured — it simply does nothing.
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
