/**
 * Client-side API helper for forms, tracking, and user interactions.
 * Sends requests through Next.js proxy rewrite `/api/v1` to keep cookies first-party.
 */
import { trackEvent } from './analytics';
import { cmsEnabled } from './site-config';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export async function submitAppointment(data) {
  const res = await fetch(`${BASE_URL}/appointments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Failed to book appointment');
  }
  return json;
}

export async function submitEnquiry(data) {
  const res = await fetch(`${BASE_URL}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'Failed to submit enquiry');
  }
  return json;
}

/**
 * Non-blocking tracking for WhatsApp and call clicks: a GA4 event, plus a lead entry in
 * the admin panel when the CMS backend is enabled.
 * @param {'whatsapp-click' | 'call-click'} source
 * @param {{ location?: string, phone?: string, name?: string, message?: string, productId?: string }} [meta]
 */
export function trackLeadClick(source, meta = {}) {
  trackEvent(source === 'call-click' ? 'call_click' : 'whatsapp_click', {
    button_location: meta.location || 'catalog',
    ...(meta.productId && { product_id: meta.productId }),
  });
  if (!cmsEnabled) return;
  try {
    fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source,
        phone: meta.phone || '9999999999', // the API requires a phone; clicks are anonymous
        name: meta.name || 'Anonymous Visitor',
        message: meta.message || `Clicked ${source}`,
        productRef: meta.productId || undefined,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* tracking must never block the click */
  }
}
