import env from '../config/env.js';
import logger from '../utils/logger.js';

export const isWhatsAppConfigured = () =>
  Boolean(env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID && env.WHATSAPP_NOTIFY_TO);

/**
 * Sends a text message via the WhatsApp Cloud API (Meta Graph API).
 *
 * Note: Meta only delivers free-form text inside a 24h customer-service window.
 * For guaranteed delivery, create an approved template in Meta Business Manager
 * and call sendWhatsAppTemplate() instead.
 */
export const sendWhatsAppText = async (body, to = env.WHATSAPP_NOTIFY_TO) => {
  if (!isWhatsAppConfigured()) return { skipped: true };
  const url = `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { preview_url: false, body: body.slice(0, 4000) } }),
    signal: AbortSignal.timeout(10000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || `WhatsApp API HTTP ${res.status}`);
  logger.info(`WhatsApp notification sent to ${to}`);
  return json;
};

/** Sends an approved template message with positional body parameters. */
export const sendWhatsAppTemplate = async (templateName, params = [], languageCode = 'en', to = env.WHATSAPP_NOTIFY_TO) => {
  if (!isWhatsAppConfigured()) return { skipped: true };
  const url = `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'template',
      template: {
        name: templateName,
        language: { code: languageCode },
        components: [{ type: 'body', parameters: params.map((text) => ({ type: 'text', text: String(text) })) }],
      },
    }),
    signal: AbortSignal.timeout(10000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.error?.message || `WhatsApp API HTTP ${res.status}`);
  return json;
};
