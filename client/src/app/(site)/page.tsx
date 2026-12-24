import Link from 'next/link';
import { Noto_Sans_Devanagari } from 'next/font/google';
import { ArrowRight, Clock, CreditCard, Eye, Glasses, Layers, MapPin, ParkingCircle, Truck, Wrench } from 'lucide-react';
import JsonLd from '@/components/common/JsonLd';
import SectionHeader from '@/components/common/SectionHeader';
import ContactActions from '@/components/site/ContactActions';
import PageCta from '@/components/site/PageCta';
import PhotoFigure from '@/components/site/PhotoFigure';
import PhotoSlider from '@/components/site/PhotoSlider';
import ShopMap from '@/components/site/ShopMap';
import { pageMetadata } from '@/lib/page-metadata';
import { photos } from '@/lib/photos';
import { getShopPhotos } from '@/lib/shop-photos';
import { opticianSchema } from '@/lib/shop-schema';
import { services, siteConfig, type ServiceKey } from '@/lib/site-config';

// Only the home page shows Devanagari text, so only it loads this font
const hindi = Noto_Sans_Devanagari({ subsets: ['devanagari'], weight: '600', variable: '--font-hindi', display: 'swap', preload: false });

export const metadata = pageMetadata({
  path: '/',
  title: `${siteConfig.name} | Optical Shop in Baghauli, Khalilabad`,
  description:
    'Baghauli, Khalilabad ke paas chashme ki dukaan: eye test, naye frames, lenses, chashma repair aur delivery. Har din 10:00 se 21:00. Call ya WhatsApp karein.',
});

const serviceIcons: Record<ServiceKey, typeof Eye> = {
  'eye-test': Eye,
  frames: Glasses,
  lenses: Layers,
  repair: Wrench,
  delivery: Truck,
};

export default async function HomePage() {
  const { name, nameHi, village, nearbyTown, district, address, hours, payments, parking } = siteConfig;

  // Photos from the admin gallery, shown in a slider at the top. Until there are any, placeholders are used.
  const uploaded = await getShopPhotos();
  const placeholders = [photos.interior, photos.frameDisplay, photos.lensFitting, photos.repairCounter];

  return (
    <div className={hindi.variable}>
      <JsonLd data={opticianSchema()} />

      <section className="bg-ink text-white">
        <div className="container mx-auto grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
          <div>
            <p lang="hi" className="font-hindi text-2xl font-semibold text-gold-200 sm:text-3xl">
              {nameHi}
            </p>
            <h1 className="mt-4 text-balance font-heading text-4xl font-light leading-[1.1] text-white sm:text-5xl lg:text-6xl">
              Optical Shop in Baghauli, near Khalilabad
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
              Eye test, naye frames, lenses aur chashma repair, sab ek hi dukaan par. Aane se pehle call karein ya WhatsApp par
              apna sawaal bhej dein.
            </p>
            <ContactActions location="hero" dark directions className="mt-8" />
            <p className="mt-6 flex items-center gap-2 text-white/80">
              <Clock className="h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />
              {hours.label}
            </p>
          </div>
          {uploaded.length > 0 ? (
            <PhotoSlider photos={uploaded} sizes="(min-width: 1280px) 584px, (min-width: 1024px) 46vw, 94vw" />
          ) : (
            <PhotoFigure photo={photos.storefront} sizes="(min-width: 1280px) 584px, (min-width: 1024px) 46vw, 94vw" priority caption={false} />
          )}
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto grid gap-6 lg:grid-cols-2 lg:gap-16">
          <h2 className="section-title text-balance">Baghauli mein aapke chashme ki dukaan</h2>
          <div className="space-y-4 text-lg leading-relaxed text-neutral-700">
            <p>
              {name} {village} mein Banjariya Road par hai. {nearbyTown} aur {district} zile ke aas-paas ke gaon se aane wale log yahan
              naya chashma banwane, lens badalwane ya purana chashma theek karwane aa sakte hain.
            </p>
            <p>
              Frame aur lens ka daam aapki zaroorat ke hisaab se alag hota hai, isliye website par price nahi likha hai. Sahi price ke
              liye call ya WhatsApp karein. Dukaan ke baare mein aur jaanne ke liye{' '}
              <Link href="/about" className="text-link">
                hamara About page
              </Link>{' '}
              dekhein.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-200/70 bg-white py-14 sm:py-20">
        <div className="container mx-auto">
          <SectionHeader title="Dukaan par kya-kya hota hai" subtitle={siteConfig.priceNote} />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => {
              const Icon = serviceIcons[s.key];
              return (
                <li key={s.key} className="card flex flex-col bg-cream p-6">
                  <Icon className="h-7 w-7 text-primary" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="mt-4 text-2xl font-medium">{s.title}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-neutral-700">{s.text}</p>
                  <Link href={s.href} className="text-link mt-3 inline-flex min-h-11 items-center gap-2 self-start">
                    {s.linkText}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {uploaded.length === 0 && (
        <section className="py-14 sm:py-20">
          <div className="container mx-auto">
            <SectionHeader title="Dukaan ki photos" />
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
              {placeholders.map((photo) => (
                <PhotoFigure key={photo.src.src} photo={photo} sizes="(min-width: 1280px) 292px, (min-width: 1024px) 23vw, 46vw" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-neutral-200/70 bg-white py-14 sm:py-20">
        <div className="container mx-auto grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="section-title">Time aur pata</h2>
            <dl className="mt-8 space-y-6 text-lg">
              {[
                { icon: Clock, term: 'Khulne ka time', value: `${hours.label}. ${hours.note}.` },
                { icon: MapPin, term: 'Pata', value: address.full },
                { icon: CreditCard, term: 'Payment', value: payments.join(', ') },
                { icon: ParkingCircle, term: 'Parking', value: parking },
              ].map(({ icon: Icon, term, value }) => (
                <div key={term} className="grid grid-cols-[auto_1fr] gap-x-4">
                  <Icon className="row-span-2 mt-1 h-6 w-6 text-gold-700" strokeWidth={1.75} aria-hidden="true" />
                  <dt className="font-semibold">{term}</dt>
                  <dd className="text-neutral-700">{value}</dd>
                </div>
              ))}
            </dl>
            <Link href="/contact" className="text-link mt-6 inline-flex min-h-11 items-center">
              Contact page par poori jaankari
            </Link>
          </div>
          <ShopMap location="home_map" />
        </div>
      </section>

      <PageCta title="Chashme se juda koi sawaal hai?">
        Frame, lens, eye test ya repair, jo bhi poochhna ho, dukaan ke time par call karein ya WhatsApp par message chhod dein.
      </PageCta>
    </div>
  );
}
