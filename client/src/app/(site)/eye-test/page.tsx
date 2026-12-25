import Link from 'next/link';
import { CircleQuestionMark, Eye, FileText, Glasses } from 'lucide-react';
import IconBadge from '@/components/site/IconBadge';
import PageCta from '@/components/site/PageCta';
import PageIntro from '@/components/site/PageIntro';
import ContactActions from '@/components/site/ContactActions';
import { pageMetadata } from '@/lib/page-metadata';
import { siteConfig } from '@/lib/site-config';

export const metadata = pageMetadata({
  path: '/eye-test',
  title: `Eye Test in Baghauli | ${siteConfig.name}`,
  description:
    'Baghauli mein chashme ke number ke liye eye test: kya saath laana hai, kaun si baatein batani hain aur time ke liye dukaan se kaise poochhna hai.',
});

const bring = [
  { icon: Glasses, title: 'Purana chashma', text: 'Jo abhi pehente hain, aur padhne wala alag hai to woh bhi.' },
  { icon: FileText, title: 'Purana parcha', text: 'Pichhle test ka number likha ho to saath laayein. Phone mein photo bhi chalegi.' },
  { icon: Eye, title: 'Contact lens ki jaankari', text: 'Pehente hain to dibba laayein, aur phone par poochh lein ki test se pehle lens utaarna hai ya nahi.' },
  { icon: CircleQuestionMark, title: 'Apne sawaal', text: 'Kab dikkat hoti hai, likh lein: padhte waqt, raat mein, mobile par ya gaadi chalate waqt.' },
];

export default function EyeTestPage() {
  return (
    <>
      <PageIntro crumb="Eye Test" path="/eye-test" title="Eye test ke liye aane se pehle">
        <p>
          {siteConfig.name} mein chashme ke number ke liye eye test hota hai. Thodi taiyari karke aayenge to apni zaroorat samjhana aasaan
          hoga.
        </p>
      </PageIntro>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Kya saath laayein</h2>
          <dl data-reveal-group className="mt-10 grid gap-4 sm:grid-cols-2">
            {bring.map((b) => (
              <div key={b.title} className="card p-6">
                <dt className="space-y-4 text-2xl font-bold">
                  <IconBadge icon={b.icon} />
                  <span className="block">{b.title}</span>
                </dt>
                <dd className="mt-2 leading-relaxed text-paper/90">{b.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-y border-white/10 bg-coal-soft py-14 sm:py-20">
        <div className="container mx-auto grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 data-reveal className="section-title">Time kaise poochhein</h2>
            <ol data-reveal-group className="mt-6 list-decimal space-y-3 pl-6 text-lg leading-relaxed text-paper/90 marker:font-semibold marker:text-gold-300">
              <li>Call karein ya WhatsApp par likhein ki eye test karwana hai.</li>
              <li>Batayein kiske liye hai: aap, bachcha ya ghar ke koi bade.</li>
              <li>Poochh lein ki kis time aana sahi rahega aur charge kya hai.</li>
            </ol>
            <ContactActions location="eye_test_steps" className="mt-8" />
          </div>
          <div>
            <h2 data-reveal className="section-title">Yeh baat zaroor yaad rakhein</h2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-paper/90">
              <p>
                Dukaan ka eye test chashme ka number jaanne ke liye hai. Yeh doctor ki jaanch ki jagah nahi leta.
              </p>
              <p>
                Aankh mein dard, chot, laali ho ya achanak kam dikhne lage, to dukaan ka intezaar na karein. Seedhe aankhon ke doctor ya
                hospital jaayein.
              </p>
              <p>
                Number pata hai? Phir{' '}
                <Link href="/lenses" className="text-link">
                  lens ke types samjhein
                </Link>{' '}
                aur{' '}
                <Link href="/frames" className="text-link">
                  apne liye frame chunein
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <PageCta title="Aane se pehle ek baar poochh lein">
        {`Dukaan ${siteConfig.village} mein Banjariya Road par hai. Call ya WhatsApp par time confirm karke aayein.`}
      </PageCta>
    </>
  );
}
