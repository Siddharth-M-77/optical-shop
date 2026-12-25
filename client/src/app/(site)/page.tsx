import Image from 'next/image';
import Link from 'next/link';
import { Noto_Sans_Devanagari } from 'next/font/google';
import { ArrowRight, Clock, CreditCard, Eye, Glasses, Layers, MapPin, ParkingCircle, Truck, Wrench } from 'lucide-react';
import sign from '@images/logo-dark.svg';
import JsonLd from '@/components/common/JsonLd';
import SectionHeader from '@/components/common/SectionHeader';
import GlassesCanvas from '@/components/motion/GlassesCanvas';
import Words from '@/components/motion/Words';
import ContactActions from '@/components/site/ContactActions';
import IconBadge from '@/components/site/IconBadge';
import LensDemo from '@/components/site/LensDemo';
import PageCta from '@/components/site/PageCta';
import PhotoFigure from '@/components/site/PhotoFigure';
import PhotoWall from '@/components/site/PhotoWall';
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

/** More than this would make the scroll scene endless. The rest go to a photo wall further down. */
const SCATTER_PHOTOS = 12;

export default async function HomePage() {
  const { name, nameHi, village, nearbyTown, district, address, hours, payments, parking } = siteConfig;

  // Photos from the admin gallery, shown as a scroll-driven gallery. Until there are any, placeholders are used.
  const uploaded = await getShopPhotos();
  const placeholders = [photos.interior, photos.frameDisplay, photos.lensFitting, photos.repairCounter];

  const [hindiFirst, ...hindiRest] = nameHi.split(' '); // two colours, like the board

  return (
    <div className={hindi.variable}>
      <JsonLd data={opticianSchema()} />

      <section data-hero className="relative">
        <div data-hero-stage className="glow-bg bg-grain sticky top-[72px] min-h-[calc(100svh-72px)] overflow-hidden">
          <GlassesCanvas />
          <div className="container relative mx-auto flex min-h-[calc(100svh-72px)] items-center pb-24 pt-[270px] lg:py-16">
            <div data-hero-text className="lg:w-1/2 lg:pr-6">
              <p lang="hi" className="font-hindi text-3xl font-semibold sm:text-4xl">
                <span className="neon-yellow">{hindiFirst}</span> <span className="neon-pink">{hindiRest.join(' ')}</span>
              </p>
              <h1 className="mt-4 overflow-hidden pb-2 text-4xl font-extrabold leading-[1.08] sm:text-5xl xl:text-6xl">
                <span className="block animate-line-up text-balance">Optical Shop in Baghauli, near Khalilabad</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-paper/90">
                Eye test, naye frames, lenses aur chashma repair, sab ek hi dukaan par. Aane se pehle call karein ya WhatsApp par
                apna sawaal bhej dein.
              </p>
              <ContactActions location="hero" dark directions className="mt-8" />
              <p className="mt-6 flex items-center gap-2 text-paper/90">
                <Clock className="h-5 w-5 shrink-0 text-gold-300" aria-hidden="true" />
                {hours.label}
              </p>
            </div>
          </div>
          {/* The name board, seen after flying through the lens. Centred on the visible part of the stage. */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[calc(100svh-72px)] items-center justify-center" aria-hidden="true">
            <Image data-hero-sign src={sign} alt="" className="invisible h-auto w-[86vw] max-w-4xl drop-shadow-[0_0_40px_rgba(255,120,60,.55)]" />
          </div>
        </div>
      </section>

      {uploaded.length > 0 && <PhotoWall scatter title="Take a look inside our shop" photos={uploaded.slice(0, SCATTER_PHOTOS)} />}

      <div aria-hidden="true" className="select-none overflow-hidden border-y border-white/10 bg-coal-soft py-6">
        {[-1, 1].map((direction) => (
          <div key={direction} data-marquee={direction} className="flex w-max items-center">
            {[0, 1, 2].flatMap(() => (direction < 0 ? services : services.toReversed())).map((s, i) => {
              const Icon = serviceIcons[s.key];
              return (
                <span key={i} className={`flex items-center gap-6 whitespace-nowrap pr-6 text-5xl font-extrabold tracking-tight sm:text-7xl ${direction < 0 ? 'text-paper' : 'text-gold-300'}`}>
                  {s.title}
                  <Icon className="h-10 w-10 text-neon-pink sm:h-14 sm:w-14" strokeWidth={1.5} />
                </span>
              );
            })}
          </div>
        ))}
      </div>

      <section className="py-20 sm:py-32">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title text-balance">
            Your local optical shop in Baghauli
          </h2>
          <Words className="mt-8 max-w-5xl text-2xl font-semibold leading-snug sm:text-4xl sm:leading-snug">
            {`${name} ${village} mein Banjariya Road par hai. ${nearbyTown} aur ${district} zile ke aas-paas ke gaon se aane wale log yahan naya chashma banwane, lens badalwane ya purana chashma theek karwane aa sakte hain.`}
          </Words>
          <p data-reveal className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/90">
            Frame aur lens ka daam aapki zaroorat ke hisaab se alag hota hai, isliye website par price nahi likha hai. Sahi price ke
            liye call ya WhatsApp karein. Dukaan ke baare mein aur jaanne ke liye{' '}
            <Link href="/about" className="text-link">
              hamara About page
            </Link>{' '}
            dekhein.
          </p>
        </div>
      </section>

      <section className="border-t border-white/10 bg-coal-soft py-14 sm:py-20">
        <div className="container mx-auto">
          <SectionHeader dark title="What we do at the shop" subtitle={siteConfig.priceNote} />
          <ul data-stack className="space-y-6">
            {services.map((s, i) => {
              const Icon = serviceIcons[s.key];
              return (
                <li key={s.key} className="sticky" style={{ top: `${92 + i * 14}px` }}>
                  <div className="card glow-bg relative origin-top overflow-hidden p-7 sm:p-12">
                    <Icon className="absolute -bottom-10 -right-8 h-52 w-52 text-gold-300/10 sm:h-80 sm:w-80" strokeWidth={1} aria-hidden="true" />
                    <div className="relative flex min-h-[15rem] flex-col sm:min-h-[17rem]">
                      <IconBadge icon={Icon} />
                      <h3 className="mt-auto pt-6 text-3xl font-extrabold sm:text-5xl">{s.title}</h3>
                      <p className="mt-3 max-w-xl text-lg leading-relaxed text-paper/90">{s.text}</p>
                      <Link href={s.href} className="text-link mt-3 inline-flex min-h-11 items-center gap-2 self-start">
                        {s.linkText}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <LensDemo />

      {uploaded.length > SCATTER_PHOTOS && <PhotoWall title="More photos of the shop" photos={uploaded.slice(SCATTER_PHOTOS)} />}

      {uploaded.length === 0 && (
        <section className="py-14 sm:py-20">
          <div className="container mx-auto">
            <SectionHeader dark title="Photos of the shop" />
            <div className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
              {placeholders.map((photo) => (
                <PhotoFigure key={photo.src.src} photo={photo} sizes="(min-width: 1280px) 292px, (min-width: 1024px) 23vw, 46vw" />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-14 sm:py-24">
        <div className="container mx-auto grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 data-reveal className="section-title">Hours and address</h2>
            <dl data-reveal-group className="mt-8 space-y-6 text-lg">
              {[
                { icon: Clock, term: 'Opening hours', value: `${hours.label}. ${hours.note}.` },
                { icon: MapPin, term: 'Address', value: address.full },
                { icon: CreditCard, term: 'Payment', value: payments.join(', ') },
                { icon: ParkingCircle, term: 'Parking', value: parking },
              ].map(({ icon: Icon, term, value }) => (
                <div key={term} className="grid grid-cols-[auto_1fr] gap-x-4">
                  <Icon className="row-span-2 mt-1 h-6 w-6 text-gold-300" strokeWidth={1.75} aria-hidden="true" />
                  <dt className="font-semibold">{term}</dt>
                  <dd className="text-paper/90">{value}</dd>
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

      <PageCta title="Have a question about your glasses?">
        Frame, lens, eye test ya repair, jo bhi poochhna ho, dukaan ke time par call karein ya WhatsApp par message chhod dein.
      </PageCta>
    </div>
  );
}
