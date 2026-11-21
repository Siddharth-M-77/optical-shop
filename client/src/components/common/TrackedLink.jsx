'use client';

import { trackLeadClick } from '@/lib/client-api';
import { trackEvent } from '@/lib/analytics';

/**
 * <a> that reports a GA4 conversion on click. Usable from server components.
 *   kind="call" | "whatsapp" → also logged as a lead click in the admin
 *   kind="direction"         → GA4 direction_click
 */
export default function TrackedLink({ kind, children, ...props }) {
  const onClick = () => {
    if (kind === 'call') trackLeadClick('call-click', { message: 'Call link clicked' });
    else if (kind === 'whatsapp') trackLeadClick('whatsapp-click', { message: 'WhatsApp link clicked' });
    else if (kind === 'direction') trackEvent('direction_click');
  };
  return (
    <a {...props} onClick={onClick}>
      {children}
    </a>
  );
}
