'use client';

import { useEffect } from 'react';

/** Reports the missing URL so it shows up in Admin → 404 log (with a "Create redirect" button). */
export default function NotFoundTracker() {
  useEffect(() => {
    try {
      const body = JSON.stringify({
        path: window.location.pathname + window.location.search,
        referrer: document.referrer ? document.referrer.slice(0, 500) : '',
      });
      const url = `${process.env.NEXT_PUBLIC_API_URL || '/api/v1'}/404`;
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
    } catch {
      /* never break the 404 page */
    }
  }, []);
  return null;
}
