import Link from 'next/link';
import PageCta from '@/components/site/PageCta';
import PageIntro from '@/components/site/PageIntro';
import PhotoFigure from '@/components/site/PhotoFigure';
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
  { title: 'Screw dheela ya gir gaya', text: 'Dandi hilti hai ya lens dheela lagta hai. Screw mil jaaye to use sambhal kar saath laayein.' },
  { title: 'Nose pad ghis gaya', text: 'Chashma naak par phisalta hai ya nishaan banata hai. Aksar nose pad dekhne se baat samajh aa jaati hai.' },
  { title: 'Frame tedha ho gaya', text: 'Ek taraf upar, ek taraf neeche baithta hai. Ghar par mod kar seedha na karein, frame toot sakta hai.' },
  { title: 'Dandi ya hinge toot gaya', text: 'Toote hue sabhi hisse saath laayein. Theek hoga ya nahi, yeh frame ke material aur tootne ki jagah par depend karta hai.' },
  { title: 'Lens nikal gaya', text: 'Lens ko naram kapde mein lapet kar rakhein. Glue na lagaayein, usse lens par daag pad sakta hai.' },
  { title: 'Lens par scratch', text: 'Scratch aam taur par saaf nahi hota. Aise mein naya lens lagwane ke baare mein poochhein.' },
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
          <h2 className="section-title">Aam dikkatein</h2>
          <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {problems.map((p) => (
              <div key={p.title} className="border-t-2 border-gold-300 pt-4">
                <h3 className="text-xl font-medium">{p.title}</h3>
                <p className="mt-2 leading-relaxed text-neutral-700">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-200/70 bg-white py-14 sm:py-20">
        <div className="container mx-auto grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="section-title">Repair ke liye kaise poochhein</h2>
            <ol className="mt-6 list-decimal space-y-3 pl-6 text-lg leading-relaxed text-neutral-700 marker:font-semibold marker:text-gold-700">
              <li>Do photo lein: ek poore chashme ki, ek tooti jagah ki paas se.</li>
              <li>WhatsApp par bhejein aur likhein ki kya hua.</li>
              <li>Charge aur time poochh lein, phir chashma dukaan par laayein.</li>
            </ol>
            <p className="mt-6 leading-relaxed text-neutral-700">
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
          <PhotoFigure photo={photos.repairCounter} sizes="(min-width: 1280px) 584px, (min-width: 1024px) 46vw, 94vw" />
        </div>
      </section>

      <PageCta title="Photo bhejein, repair ke baare mein poochhein">
        WhatsApp kholte hi message likha milega. Bas chashme ki photo jod dein. Call karke bhi poochh sakte hain.
      </PageCta>
    </>
  );
}
