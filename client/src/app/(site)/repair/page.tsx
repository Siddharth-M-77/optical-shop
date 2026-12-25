import Link from 'next/link';
import { Bolt, CircleDashed, Eraser, Grip, Rotate3d, Unlink } from 'lucide-react';
import IconBadge from '@/components/site/IconBadge';
import PageCta from '@/components/site/PageCta';
import PageIntro from '@/components/site/PageIntro';
import ShopPhoto from '@/components/site/ShopPhoto';
import { pageMetadata } from '@/lib/page-metadata';
import { photos } from '@/lib/photos';
import { siteConfig } from '@/lib/site-config';

export const metadata = pageMetadata({
  path: '/repair',
  title: `Chashma Repair in Baghauli | ${siteConfig.name}`,
  description:
    'Screw dheela, nose pad ghisa, frame tedha ya dandi tooti? Chashme ki aam dikkatein samjhein aur WhatsApp par photo bhejkar repair ke baare mein poochhein.',
});

const problems = [
  { icon: Bolt, title: 'Screw dheela ya gir gaya', text: 'Dandi hilti hai ya lens dheela lagta hai. Screw mil jaaye to use sambhal kar saath laayein.' },
  { icon: Grip, title: 'Nose pad ghis gaya', text: 'Chashma naak par phisalta hai ya nishaan banata hai. Aksar nose pad dekhne se baat samajh aa jaati hai.' },
  { icon: Rotate3d, title: 'Frame tedha ho gaya', text: 'Ek taraf upar, ek taraf neeche baithta hai. Ghar par mod kar seedha na karein, frame toot sakta hai.' },
  { icon: Unlink, title: 'Dandi ya hinge toot gaya', text: 'Toote hue sabhi hisse saath laayein. Theek hoga ya nahi, yeh frame ke material aur tootne ki jagah par depend karta hai.' },
  { icon: CircleDashed, title: 'Lens nikal gaya', text: 'Lens ko naram kapde mein lapet kar rakhein. Glue na lagaayein, usse lens par daag pad sakta hai.' },
  { icon: Eraser, title: 'Lens par scratch', text: 'Scratch aam taur par saaf nahi hota. Aise mein naya lens lagwane ke baare mein poochhein.' },
];

export default function RepairPage() {
  return (
    <>
      <PageIntro crumb="Repair" path="/repair" title="Chashma toota ya dheela? Pehle dikha lein">
        <p>
          Har baar naya chashma lena zaroori nahi hota. Dikkat ki photo bhejein ya chashma dukaan par le aayein, dekh kar hi bataya ja sakta
          hai ki repair ho sakta hai ya nahi.
        </p>
      </PageIntro>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Aam dikkatein</h2>
          <div data-reveal-group className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {problems.map((p) => (
              <div key={p.title} className="card p-6">
                <IconBadge icon={p.icon} />
                <h3 className="mt-4 text-xl font-bold">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-paper/90">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-coal-soft py-14 sm:py-20">
        <div className="container mx-auto grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 data-reveal className="section-title">Repair ke liye kaise poochhein</h2>
            <ol data-reveal-group className="mt-6 list-decimal space-y-3 pl-6 text-lg leading-relaxed text-paper/90 marker:font-semibold marker:text-gold-300">
              <li>Do photo lein: ek poore chashme ki, ek tooti jagah ki paas se.</li>
              <li>WhatsApp par bhejein aur likhein ki kya hua.</li>
              <li>Charge aur time poochh lein, phir chashma dukaan par laayein.</li>
            </ol>
            <p className="mt-6 leading-relaxed text-paper/90">
              Charge aur time chashma dekhne ke baad hi pata chalta hai. Repair na ho paaye to{' '}
              <Link href="/frames" className="text-link">
                naya frame chunne ki guide
              </Link>{' '}
              kaam aayegi. Dukaan ka raasta{' '}
              <Link href="/contact" className="text-link">
                Contact page
              </Link>{' '}
              par hai.
            </p>
          </div>
          <ShopPhoto index={5} fallback={photos.repairCounter} />
        </div>
      </section>

      <PageCta title="Photo bhejein, repair ke baare mein poochhein">
        WhatsApp kholte hi message likha milega. Bas chashme ki photo jod dein. Call karke bhi poochh sakte hain.
      </PageCta>
    </>
  );
}
