import { MapPin, Phone } from 'lucide-react';
import TrackedLink from '@/components/common/TrackedLink';
import WhatsAppIcon from '@/components/common/WhatsAppIcon';
import { cn } from '@/lib/utils';

type Props = { location: string; dark?: boolean; directions?: boolean; className?: string };

/** Call + WhatsApp buttons, optionally with directions. */
export default function ContactActions({ location, dark = false, directions = false, className }: Props) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:flex-wrap', className)}>
      <TrackedLink kind="call" location={location} className={cn(dark ? 'btn-gold' : 'btn-primary', 'text-base')}>
        <Phone className="h-5 w-5" aria-hidden="true" />
        Call karein
      </TrackedLink>
      <TrackedLink kind="whatsapp" location={location} className="btn-whatsapp text-base">
        <WhatsAppIcon className="h-5 w-5" />
        WhatsApp karein
      </TrackedLink>
      {directions && (
        <TrackedLink kind="direction" location={location} className={cn(dark ? 'btn-glass' : 'btn-outline', 'text-base')}>
          <MapPin className="h-5 w-5" aria-hidden="true" />
          Raasta dekhein
        </TrackedLink>
      )}
    </div>
  );
}
