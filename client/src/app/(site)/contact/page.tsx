import type { ReactNode } from 'react';
import dynamic from 'next/dynamic';
import { Clock, CreditCard, MapPin, ParkingCircle, Phone, type LucideIcon } from 'lucide-react';
import TrackedLink from '@/components/common/TrackedLink';
import ContactActions from '@/components/site/ContactActions';
import PageIntro from '@/components/site/PageIntro';
import ShopMap from '@/components/site/ShopMap';
import { pageMetadata } from '@/lib/page-metadata';
import { siteConfig } from '@/lib/site-config';

// The enquiry form posts to the CMS backend, so it only appears when the CMS is enabled.
// The variable is compared inline so the bundler can drop the form's code when it is off.
const EnquiryForm = process.env.NEXT_PUBLIC_ENABLE_CMS === 'true' ? dynamic(() => import('@/components/forms/EnquirySection')) : null;

export const metadata = pageMetadata({
  path: '/contact',
  title: `Address, Directions from ${siteConfig.nearbyTown} | ${siteConfig.name}`,
  description:
    `${siteConfig.nearbyTown} se chashme ki dukaan ka raasta: Banjariya Road, Baghauli, ${siteConfig.district}. Phone ${siteConfig.phone.display}. ${siteConfig.hours.label}.`,
});

function Row({ icon: Icon, term, children }: { icon: LucideIcon; term: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-4 py-5">
      <Icon className="row-span-2 mt-1 h-6 w-6 text-gold-300" strokeWidth={1.75} aria-hidden="true" />
      <dt className="font-semibold">{term}</dt>
      <dd className="text-paper/90">{children}</dd>
    </div>
  );
}

export default function ContactPage() {
  const { name, village, nearbyTown, district, address, phone, hours, payments, parking } = siteConfig;
  return (
    <>
      <PageIntro crumb="Contact" path="/contact" title="Address, phone and directions">
        <p>
          Dukaan {district} zile ke {village} mein hai, {nearbyTown} sheher mein nahi. Pehli baar aa rahe hain to neeche ke button se Google Maps par raasta
          khol lein.
        </p>
        <ContactActions location="contact_intro" directions className="pt-4" />
      </PageIntro>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 data-reveal className="section-title">{name}</h2>
            <dl data-reveal-group className="mt-6 divide-y divide-white/10 border-y border-white/10 text-lg">
              <Row icon={MapPin} term="Address">
                {address.full}
              </Row>
              <Row icon={Phone} term="Phone">
                <TrackedLink kind="call" location="contact_details" className="text-link inline-flex min-h-11 items-center">
                  {phone.display}
                </TrackedLink>
              </Row>
              <Row icon={Clock} term="Opening hours">
                {hours.label}. {hours.note}.
              </Row>
              <Row icon={CreditCard} term="Payment">
                {payments.join(', ')}
              </Row>
              <Row icon={ParkingCircle} term="Parking">
                {parking}
              </Row>
            </dl>
          </div>
          <div>
            <h2 data-reveal className="section-title mb-6">Find us on the map</h2>
            <ShopMap location="contact_map" />
          </div>
        </div>
      </section>
      <section className="border-t border-white/10 bg-coal-soft py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Coming from {nearbyTown}</h2>
          <div className="mt-6 max-w-3xl space-y-4 text-lg leading-relaxed text-paper/90">
            <p>
              {nearbyTown} mein chashme ki dukaan dhoondh rahe hain to {village} ki hamari dukaan bhi dekh sakte hain: eye test, naye
              frames, lenses aur chashma repair yahan ho jaate hain. {hours.label} khuli rehti hai.
            </p>
            <p>Neeche ka link {nearbyTown} se dukaan tak ka raasta, doori aur abhi lagne wala time Google Maps mein dikhata hai.</p>
          </div>
          <TrackedLink
            kind="direction"
            location="contact_from_town"
            href={`${siteConfig.maps.directions}&origin=${encodeURIComponent(`${nearbyTown}, Uttar Pradesh`)}`}
            className="btn-gold mt-8 text-base"
          >
            <MapPin className="h-5 w-5" aria-hidden="true" />
            {nearbyTown} se raasta dekhein
          </TrackedLink>
        </div>
      </section>
      {EnquiryForm && <EnquiryForm />}
    </>
  );
}
