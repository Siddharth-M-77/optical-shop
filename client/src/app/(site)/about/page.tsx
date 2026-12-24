import Link from 'next/link';
import PageCta from '@/components/site/PageCta';
import PageIntro from '@/components/site/PageIntro';
import PhotoFigure from '@/components/site/PhotoFigure';
import { pageMetadata } from '@/lib/page-metadata';
import { photos } from '@/lib/photos';
import { services, siteConfig } from '@/lib/site-config';

export const metadata = pageMetadata({
  path: '/about',
  title: `Dukaan ke Baare Mein | ${siteConfig.name}, Baghauli`,
  description:
    `${siteConfig.name}, Banjariya Road, Baghauli ki chashme ki dukaan hai. Yahan kya milta hai, kab khulti hai aur kaise pahunchein, yahan padhein.`,
});

export default function AboutPage() {
  const { name, village, nearbyTown, district, hours, payments, parking } = siteConfig;
  return (
    <>
      <PageIntro crumb="About" path="/about" title={`${name} ke baare mein`}>
        <p>
          {name} {village} ki ek chashme ki dukaan hai. Dukaan Banjariya Road par hai, {nearbyTown} sheher ke paas, {district} zile mein.
        </p>
      </PageIntro>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-4 text-lg leading-relaxed text-neutral-700">
            <h2 className="section-title">Yahan kya hota hai</h2>
            <p>
              Chashme se jude zyadatar kaam ek hi jagah ho jaate hain. Neeche har service ka link hai, jahan uske baare mein thoda detail
              mein likha hai.
            </p>
            <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
              {services.map((s) => (
                <li key={s.key} className="flex flex-wrap items-center justify-between gap-x-6 py-2">
                  <span className="font-semibold text-ink">{s.title}</span>
                  <Link href={s.href} className="text-link inline-flex min-h-11 items-center text-base">
                    {s.linkText}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <PhotoFigure photo={photos.interior} sizes="(min-width: 1280px) 584px, (min-width: 1024px) 46vw, 94vw" />
        </div>
      </section>

      <section className="border-t border-neutral-200/70 bg-white py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 className="section-title">Aane se pehle jaan lein</h2>
          <dl className="mt-10 grid gap-8 text-lg md:grid-cols-3">
            <div>
              <dt className="font-semibold">Time</dt>
              <dd className="mt-1 text-neutral-700">
                {hours.label}. {hours.note}, Sunday ko bhi.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Payment</dt>
              <dd className="mt-1 text-neutral-700">{payments.join(', ')}</dd>
            </div>
            <div>
              <dt className="font-semibold">Parking</dt>
              <dd className="mt-1 text-neutral-700">{parking}</dd>
            </div>
          </dl>
          <Link href="/contact" className="text-link mt-8 inline-flex min-h-11 items-center">
            Pata, map aur raasta dekhein
          </Link>
        </div>
      </section>

      <PageCta title="Dukaan se seedhe baat karein">
        Website par jo jaankari na mile, uske liye call ya WhatsApp karein.
      </PageCta>
    </>
  );
}
