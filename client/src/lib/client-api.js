/**
 * Client-side API helper for forms, tracking, and user interactions.
 * Sends requests through Next.js proxy rewrite `/api/v1` to keep cookies first-party.
 */
import { trackEvent } from './analytics';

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
 * Non-blocking tracking for WhatsApp or call clicks
 */
export function trackLeadClick(source, meta = {}) {
  // GA4 conversion events
  if (source === 'whatsapp-click') trackEvent('whatsapp_click', { product_id: meta.productId });
  if (source === 'call-click') trackEvent('call_click');
  try {
    fetch(`${BASE_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source, // 'whatsapp-click' | 'call-click'
        phone: meta.phone || '9999999999',
        name: meta.name || 'Anonymous Visitor',
        message: meta.message || `Clicked ${source}`,
        productRef: meta.productId || undefined,
      }),
      keepalive: true,
    }).catch(() => {});
  } catch (_) {}
}
