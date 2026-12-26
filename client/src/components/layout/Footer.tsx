import Link from 'next/link';
import { Clock, MapPin, Phone } from 'lucide-react';
import TrackedLink from '@/components/common/TrackedLink';
import WhatsAppIcon from '@/components/common/WhatsAppIcon';
import Logo from './Logo';
import { cmsEnabled, navigation, siteConfig } from '@/lib/site-config';

const cmsLinks = [
  { href: '/products', label: 'Products' },
  { href: '/blog', label: 'Blog' },
  { href: '/privacy-policy', label: 'Privacy' },
  { href: '/admin/login', label: 'Admin' },
];

const heading = 'mb-3 font-sans text-base font-semibold text-white';
const row = 'flex min-h-11 items-center gap-3 underline-offset-4 hover:text-white hover:underline';
const icon = 'h-5 w-5 shrink-0 text-gold-300';

export default function Footer() {
  const links = cmsEnabled ? [...navigation, ...cmsLinks] : navigation;

  return (
    // Bottom padding clears the sticky bar (phones) and the floating button (larger screens)
    <footer className="mt-auto border-t border-white/10 bg-coal glow-bg pb-[calc(5rem+env(safe-area-inset-bottom))] text-paper/90 md:pb-24">
      <div className="container mx-auto grid gap-10 pt-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Logo dark className="w-[270px]" />
          <address className="mt-4 not-italic">
            <p className="flex items-start gap-3 py-2 leading-relaxed">
              <MapPin className={`mt-0.5 ${icon}`} aria-hidden="true" />
              <span>
                {siteConfig.address.full}
                <br />
                Zila {siteConfig.district}, {siteConfig.nearbyTown} ke paas
              </span>
            </p>
            <TrackedLink kind="call" location="footer" className={row}>
              <Phone className={icon} aria-hidden="true" />
              {siteConfig.phone.display}
            </TrackedLink>
            <TrackedLink kind="whatsapp" location="footer" className={row}>
              <WhatsAppIcon className={icon} />
              WhatsApp par message karein
            </TrackedLink>
          </address>
        </div>

        <nav aria-label="Footer menu" className="lg:col-span-4">
          <h2 className={heading}>Pages</h2>
          <ul className="grid grid-cols-2 gap-x-6">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={row}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-3">
          <h2 className={heading}>Opening hours</h2>
          <p className="flex items-start gap-3 py-2">
            <Clock className={`mt-0.5 ${icon}`} aria-hidden="true" />
            <span>
              {siteConfig.hours.label}
              <br />
              {siteConfig.hours.note}
            </span>
          </p>
          <TrackedLink kind="direction" location="footer" className={row}>
            <MapPin className={icon} aria-hidden="true" />
            Raasta dekhein
          </TrackedLink>
        </div>
      </div>
    </footer>
  );
}
