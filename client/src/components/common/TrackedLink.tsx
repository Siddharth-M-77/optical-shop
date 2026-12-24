'use client';

import type { ComponentProps } from 'react';
import { usePathname } from 'next/navigation';
import { trackLeadClick } from '@/lib/client-api';
import { trackEvent } from '@/lib/analytics';
import { siteConfig, whatsappLink } from '@/lib/site-config';

type Props = Omit<ComponentProps<'a'>, 'onClick'> & {
  kind: 'call' | 'whatsapp' | 'direction';
  /** Where the button sits on the page; sent to GA4 as button_location. */
  location?: string;
};

/**
 * Call, WhatsApp or directions link with GA4 tracking. It is a plain <a>: the browser follows
 * the link whether or not analytics is available. Without an explicit href it uses the shop's
 * details, and WhatsApp gets the prefilled message of the current page.
 */
export default function TrackedLink({ kind, location = 'content', href, children, ...props }: Props) {
  const pathname = usePathname();
  const target = kind === 'call' ? undefined : '_blank';

  const defaults = {
    call: siteConfig.phone.href,
    whatsapp: whatsappLink(pathname),
    direction: siteConfig.maps.directions,
  };

  const onClick = () => {
    if (kind === 'direction') trackEvent('direction_click', { button_location: location });
    else trackLeadClick(kind === 'call' ? 'call-click' : 'whatsapp-click', { location });
  };

  return (
    <a target={target} rel={target && 'noopener noreferrer'} {...props} href={href ?? defaults[kind]} onClick={onClick}>
      {children}
    </a>
  );
}
