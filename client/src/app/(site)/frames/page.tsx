import Link from 'next/link';
import { Baby, Bike, BookOpen, Circle, Egg, Heart, RectangleVertical, Sprout, Square } from 'lucide-react';
import IconBadge from '@/components/site/IconBadge';
import PageCta from '@/components/site/PageCta';
import PageIntro from '@/components/site/PageIntro';
import ShopPhoto from '@/components/site/ShopPhoto';
import { pageMetadata } from '@/lib/page-metadata';
import { photos } from '@/lib/photos';
import { siteConfig } from '@/lib/site-config';

export const metadata = pageMetadata({
  path: '/frames',
  title: `Frame Kaise Chunein | ${siteConfig.name}, Baghauli`,
  description:
    'Face shape, roz ke kaam aur comfort ke hisaab se sahi frame chunne ki aasaan guide. Frames aur price ke liye Baghauli ki dukaan par call ya WhatsApp karein.',
});

const faceShapes = [
  { icon: Circle, shape: 'Gol chehra', hint: 'Lambai aur chaudai lagbhag barabar', frame: 'Rectangle ya square frame chehre ko thoda lamba dikhata hai.' },
  { icon: Square, shape: 'Chaukor chehra', hint: 'Chauda maatha aur saaf jawline', frame: 'Round ya oval frame seedhi lines ko halka karta hai.' },
  { icon: Egg, shape: 'Oval chehra', hint: 'Lambai zyada, jawline gol', frame: 'Zyadatar shapes chalte hain. Bas frame chehre se zyada chauda na ho.' },
  { icon: Heart, shape: 'Heart shape', hint: 'Chauda maatha, patli thodi', frame: 'Halka frame, patle rim ya neeche se chauda shape try karein.' },
  { icon: RectangleVertical, shape: 'Lamba chehra', hint: 'Lambai chaudai se kaafi zyada', frame: 'Thoda gehra (upar se neeche bada) frame balance banata hai.' },
];

const uses = [
  { icon: BookOpen, title: 'Padhai aur office', text: 'Halka frame lein jo ghanton tak naak par bhaari na lage. Lens ki height itni ho ki kitaab aur screen dono aaram se dikhein.' },
  { icon: Sprout, title: 'Khet, dukaan ya bahar ka kaam', text: 'Mazboot full-rim frame lens ko charon taraf se pakadta hai. Pasine mein phisalne se bachne ke liye nose pad ki grip dekhein.' },
  { icon: Bike, title: 'Bike ya scooter', text: 'Patli, seedhi temple (kaan wali dandi) helmet ke andar kam dabti hai. Helmet saath laakar try karna sabse achha hai.' },
  { icon: Baby, title: 'Bachchon ke liye', text: 'Halka aur lacheela frame chunein, size chehre ke hisaab se ho. Bada frame yeh sochkar na lein ki baad mein fit ho jaayega.' },
];

export default function FramesPage() {
  return (
    <>
      <PageIntro crumb="Frames" path="/frames" title="Apne chehre aur kaam ke hisaab se frame chunein">
        <p>
          Achha frame woh hai jo chehre par theek baithe, roz ke kaam mein pareshan na kare aur aapko pasand aaye. Neeche ki baatein
          shuruaat ke liye hain. Aakhri faisla pehen kar dekhne ke baad hi karein.
        </p>
      </PageIntro>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Face shape ke hisaab se</h2>
          <p className="section-sub max-w-2xl">
            Baal peeche karke sheeshe mein dekhein ki chehre ka sabse chauda hissa kaun sa hai. Yeh sirf style ke sujhaav hain, niyam
            nahi.
          </p>
          <dl data-reveal-group className="mt-10 divide-y divide-white/10 border-y border-white/10">
            {faceShapes.map((f) => (
              <div key={f.shape} className="grid gap-1 py-5 md:grid-cols-[1fr_2fr] md:gap-8">
                <dt className="grid grid-cols-[auto_1fr] items-center gap-x-4">
                  <span className="row-span-2">
                    <IconBadge icon={f.icon} />
                  </span>
                  <span className="block text-xl font-semibold">{f.shape}</span>
                  <span className="text-paper/90">{f.hint}</span>
                </dt>
                <dd className="text-lg leading-relaxed text-paper/90">{f.frame}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-y border-white/10 bg-coal-soft py-14 sm:py-20">
        <div className="container mx-auto">
          <h2 data-reveal className="section-title">Roz ke kaam ke hisaab se</h2>
          <div data-reveal-group className="mt-10 grid gap-4 md:grid-cols-2">
            {uses.map((u) => (
              <div key={u.title} className="card p-6">
                <IconBadge icon={u.icon} />
                <h3 className="mt-4 text-2xl font-bold">{u.title}</h3>
                <p className="mt-2 leading-relaxed text-paper/90">{u.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container mx-auto grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 data-reveal className="section-title">Pehen kar yeh 5 cheezein check karein</h2>
            <ol data-reveal-group className="mt-6 list-decimal space-y-3 pl-6 text-lg leading-relaxed text-paper/90 marker:font-semibold marker:text-gold-300">
              <li>Sir neeche karein. Frame phisalna nahi chahiye.</li>
              <li>Naak par dono nose pad barabar baithein, ek taraf zor na pade.</li>
              <li>Kaan ke peeche dandi chubhe nahi.</li>
              <li>Aankhein lens ke lagbhag beech mein dikhein.</li>
              <li>Hansne par frame gaalon se upar na uthe.</li>
            </ol>
            <p className="mt-6 leading-relaxed text-paper/90">
              Number zyada hai to frame ka size lens ki motai par asar daalta hai. Isliye frame ke saath{' '}
              <Link href="/lenses" className="text-link">
                lens ke types
              </Link>{' '}
              bhi dekh lein. Purana frame pasand hai? Pehle{' '}
              <Link href="/repair" className="text-link">
                repair ke baare mein poochhein
              </Link>
              .
            </p>
          </div>
          <ShopPhoto index={6} fallback={photos.frameDisplay} />
        </div>
      </section>

      <PageCta title="Kaun se frames available hain, dukaan se poochhein">
        {`Apni pasand ka shape ya kisi frame ki photo WhatsApp par bhejein. ${siteConfig.priceNote}.`}
      </PageCta>
    </>
  );
}
