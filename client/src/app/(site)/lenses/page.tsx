import Link from 'next/link';
import { Blend, CircleDot, Feather, MonitorSmartphone, ShieldCheck, Sparkles, SquareSplitVertical, Sun, SunMoon } from 'lucide-react';
import IconBadge from '@/components/site/IconBadge';
import PageCta from '@/components/site/PageCta';
import PageIntro from '@/components/site/PageIntro';
import ShopPhoto from '@/components/site/ShopPhoto';
import { pageMetadata } from '@/lib/page-metadata';
import { photos } from '@/lib/photos';
import { siteConfig } from '@/lib/site-config';

export const metadata = pageMetadata({
  path: '/lenses',
  title: `Chashme ke Lens ke Types | ${siteConfig.name}, Baghauli`,
  description:
    'Single vision, bifocal, progressive, anti-glare, blue-cut aur photochromic lens ka matlab aasaan Hinglish mein. Availability call par poochhein.',
});

const powerTypes = [
  { icon: CircleDot, name: 'Single vision', what: 'Poore lens mein ek hi number hota hai.', who: 'Jinhe sirf door ka ya sirf paas ka chashma chahiye.' },
  { icon: SquareSplitVertical, name: 'Bifocal', what: 'Upar door ka number, neeche paas ka. Beech mein line dikhti hai.', who: 'Jinhe door aur paas dono ka number hai aur ek hi chashma rakhna hai.' },
  { icon: Blend, name: 'Progressive', what: 'Door, beech aur paas ka number bina line ke dheere-dheere badalta hai.', who: 'Jinhe line nahi chahiye. Shuru mein aadat padne mein kuch din lag sakte hain.' },
];

const features = [
  { icon: Sparkles, name: 'Anti-glare coating', text: 'Lens par padne wali light ki chamak kam karti hai. Saamne wale ko aapki aankhein zyada saaf dikhti hain.' },
  { icon: MonitorSmartphone, name: 'Blue-cut', text: 'Screen se aane wali blue light ka kuch hissa filter karta hai. Lens par halka rang dikh sakta hai. Yeh kisi bimaari ka ilaaj nahi hai.' },
  { icon: SunMoon, name: 'Photochromic', text: 'Dhoop mein gehra aur andar aane par wapas halka ho jaata hai. Car ke andar kam gehra ho sakta hai.' },
  { icon: Sun, name: 'Tinted ya polarised', text: 'Dhoop ke chashme ke liye. Polarised lens sadak aur paani se aane wali chamak kam karta hai.' },
  { icon: Feather, name: 'High-index (patla lens)', text: 'Zyada number mein normal lens se patla banta hai, isliye chashma halka lagta hai.' },
  { icon: ShieldCheck, name: 'Polycarbonate', text: 'Halka aur jaldi na tootne wala material. Bachchon ya bahar ke kaam ke liye iske baare mein poochh sakte hain.' },
];

export default function LensesPage() {
  return (
    <>
      <PageIntro crumb="Lenses" path="/lenses" title="Chashme ke lens, aasaan bhasha mein">
        <p>
          Lens chunte waqt do sawaal hote hain: number kis tarah ka hai, aur upar se kaun si coating ya khoobi chahiye. Dono ko alag-alag
          samjhein to faisla aasaan ho jaata hai.
        </p>
        <p>
          <strong>Dhyan dein:</strong> yeh aam jaankari hai. Har lens dukaan mein ho, zaroori nahi. Aane se pehle call ya WhatsApp par
          availability poochh lein.
        </p>
      </PageIntro>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Number ke hisaab se teen types</h2>
          <div data-reveal-group className="mt-10 grid gap-4 md:grid-cols-3">
            {powerTypes.map((t) => (
              <div key={t.name} className="card p-6">
                <IconBadge icon={t.icon} />
                <h3 className="mt-4 text-2xl font-bold">{t.name}</h3>
                <p className="mt-3 leading-relaxed text-paper/90">{t.what}</p>
                <p className="mt-4 font-semibold">Kiske liye</p>
                <p className="leading-relaxed text-paper/90">{t.who}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-coal-soft py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Coating aur material</h2>
          <p className="section-sub max-w-2xl">Har coating sabko nahi chahiye. Apne kaam ke hisaab se jo zaroori lage, wahi lein.</p>
          <dl data-reveal-group className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {features.map((f) => (
              <div key={f.name} className="grid grid-cols-[auto_1fr] gap-x-4">
                <dt className="col-span-2 grid grid-cols-subgrid items-center text-xl font-semibold">
                  <IconBadge icon={f.icon} />
                  {f.name}
                </dt>
                <dd className="col-start-2 mt-1 leading-relaxed text-paper/90">{f.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <ShopPhoto index={4} fallback={photos.lensFitting} />
          <div>
            <h2 data-reveal className="section-title">Poochhne se pehle yeh taiyar rakhein</h2>
            <ul data-reveal-group className="mt-6 list-disc space-y-3 pl-6 text-lg leading-relaxed text-paper/90 marker:text-gold-300">
              <li>Chashme ka parcha (prescription), ya uski saaf photo.</li>
              <li>Chashma kis kaam ke liye hai: padhna, mobile, gaadi chalana ya poora din.</li>
              <li>Aapka frame. Wahi rakhna hai ya naya lena hai, yeh bhi bata dein.</li>
            </ul>
            <p className="mt-6 leading-relaxed text-paper/90">
              Parcha nahi hai? Pehle{' '}
              <Link href="/eye-test" className="text-link">
                eye test ki taiyari
              </Link>{' '}
              dekhein. Naya frame bhi lena hai to{' '}
              <Link href="/frames" className="text-link">
                frame chunne ki guide
              </Link>{' '}
              padhein.
            </p>
          </div>
        </div>
      </section>

      <PageCta title="Aapke number ke liye kaun sa lens milega?">
        {`Parche ki photo WhatsApp par bhejein aur poochh lein ki lens available hai ya nahi. ${siteConfig.priceNote}.`}
      </PageCta>
    </>
  );
}
