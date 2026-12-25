import { MapPin } from 'lucide-react';
import TrackedLink from '@/components/common/TrackedLink';
import { siteConfig } from '@/lib/site-config';

/** Lazy-loaded map. The directions link stays visible in case the embed fails to load. */
export default function ShopMap({ location }: { location: string }) {
  return (
    <div data-reveal className="card overflow-hidden">
      <iframe
        src={siteConfig.maps.embed}
        title={`Google Map par ${siteConfig.name}, ${siteConfig.village}`}
        width={800}
        height={400}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="block h-72 w-full border-0 bg-neutral-200 sm:h-96"
      />
      <div className="p-5">
        <p>Map na khule to neeche ke link se Google Maps mein raasta dekhein.</p>
        <TrackedLink kind="direction" location={location} className="text-link mt-1 inline-flex min-h-11 items-center gap-2">
          <MapPin className="h-5 w-5" aria-hidden="true" />
          Google Maps par raasta kholein
        </TrackedLink>
      </div>
    </div>
  );
}
