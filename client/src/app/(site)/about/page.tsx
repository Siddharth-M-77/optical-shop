import Link from 'next/link';
import ContactActions from '@/components/site/ContactActions';
import PageCta from '@/components/site/PageCta';
import PageIntro from '@/components/site/PageIntro';
import ShopPhoto from '@/components/site/ShopPhoto';
import { pageMetadata } from '@/lib/page-metadata';
import { photos } from '@/lib/photos';
import { services, siteConfig } from '@/lib/site-config';

export const metadata = pageMetadata({
  path: '/about',
  title: `Chasma Ghar in ${siteConfig.district} | ${siteConfig.name}`,
  description:
    `${siteConfig.district} zile ke Baghauli mein chashme ki dukaan. Yahan kya hota hai, kab khulti hai aur Khalilabad ya aas-paas se kaise pahunchein, padhein.`,
});

export default function AboutPage() {
  const { name, village, nearbyTown, district, hours, payments, parking } = siteConfig;
  return (
    <>
      <PageIntro crumb="About" path="/about" title={`${name}, a chasma ghar in ${district}`}>
        <p>
          {name} {village} ki ek chashme ki dukaan hai. Dukaan Banjariya Road par hai, {nearbyTown} sheher ke paas, {district} zile mein.
        </p>
      </PageIntro>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-4 text-lg leading-relaxed text-paper/90">
            <h2 data-reveal className="section-title">What we do here</h2>
            <p>
              Chashme se jude zyadatar kaam ek hi jagah ho jaate hain. Neeche har service ka link hai, jahan uske baare mein thoda detail
              mein likha hai.
            </p>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {services.map((s) => (
                <li key={s.key} className="flex flex-wrap items-center justify-between gap-x-6 py-2">
                  <span className="font-semibold text-paper">{s.title}</span>
                  <Link href={s.href} className="text-link inline-flex min-h-11 items-center text-base">
                    {s.linkText}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <ShopPhoto index={2} fallback={photos.interior} />
        </div>
      </section>

      <section className="border-t border-white/10 bg-coal-soft py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Before you visit</h2>
          <dl data-reveal-group className="mt-10 grid gap-8 text-lg md:grid-cols-3">
            <div>
              <dt className="font-semibold">Opening hours</dt>
              <dd className="mt-1 text-paper/90">
                {hours.label}. {hours.note}, Sunday ko bhi.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Payment</dt>
              <dd className="mt-1 text-paper/90">{payments.join(', ')}</dd>
            </div>
            <div>
              <dt className="font-semibold">Parking</dt>
              <dd className="mt-1 text-paper/90">{parking}</dd>
            </div>
          </dl>
          <Link href="/contact" className="text-link mt-8 inline-flex min-h-11 items-center">
            Pata, map aur raasta dekhein
          </Link>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Coming from elsewhere in {district}</h2>
          <div className="mt-6 max-w-3xl space-y-4 text-lg leading-relaxed text-paper/90">
            <p>
              Dukaan {village} mein hai, {nearbyTown} sheher ke andar nahi. Google Maps mein &ldquo;{name}&rdquo; likhein aur dekh lein ki
              pata Banjariya Road, {village} hi hai, kyunki zile mein milte-julte naam ki aur bhi dukaanein hain.
            </p>
            <p>
              Door se aa rahe hain to nikalne se pehle call kar lein. Eye test ka time, frame ya lens ki availability aur delivery
              aapke area tak hogi ya nahi, sab phone par poochh sakte hain.
            </p>
          </div>
          <ContactActions location="about_district" directions className="mt-8" />
        </div>
      </section>

      <PageCta title="Talk to the shop directly">
        Website par jo jaankari na mile, uske liye call ya WhatsApp karein.
      </PageCta>
    </>
  );
}
