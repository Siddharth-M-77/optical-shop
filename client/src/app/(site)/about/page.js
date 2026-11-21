import Link from 'next/link';
import Image from 'next/image';
import { getSettings, getSeoSettings, getStats } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import StorePhotos from '@/components/home/StorePhotos';
import { Award, ShieldCheck, HeartHandshake, Eye, Users, Calendar } from 'lucide-react';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `About Us | ${settings?.shopName || 'Optical Shop'}`,
    description: `Learn about ${settings?.shopName || 'our optical store'}, free computerised eye testing and branded eyewear in ${settings?.address?.city || 'India'}.`,
    canonicalPath: '/about',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function AboutPage() {
  const [settings] = await Promise.all([getSettings()]);
  const shopName = settings?.shopName || 'Optical Shop';
  const city = settings?.address?.city || 'the city';

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'About Us', url: '/about' }]} />
        </div>

        {/* Hero Banner */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
            Our Story & Commitment
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-neutral-900 mb-6 tracking-tight leading-tight">
            Dedicated to Clearer Vision & Better Quality of Life
          </h1>
          <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
            Welcome to {shopName}, {city}&rsquo;s trusted destination for precision eye testing, handcrafted spectacles, and international designer frames.
          </p>
        </div>

        {/* Store photos (Admin → Gallery → album "Store") */}
        <div className="-mx-4 mb-16 sm:-mx-6 lg:-mx-8">
          <StorePhotos settings={settings} title="Our store" className="py-0" />
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-3xl p-8 border border-neutral-200/80 shadow-sm flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
              <Eye className="w-7 h-7" />
            </div>
            <h2 className="font-bold text-lg text-neutral-900 mb-2">Clinical Precision</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Your eyes are checked on a computerised eye-testing machine, so your spectacle number is measured accurately before we make your lenses.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-neutral-200/80 shadow-sm flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h2 className="font-bold text-lg text-neutral-900 mb-2">100% Genuine Brands</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              We sell genuine branded frames and sunglasses, with the manufacturer's warranty where the brand provides one.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-neutral-200/80 shadow-sm flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6">
              <HeartHandshake className="w-7 h-7" />
            </div>
            <h2 className="font-bold text-lg text-neutral-900 mb-2">Care After Purchase</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Loose screw, bent frame or uncomfortable fit? Bring your spectacles back and we will clean and adjust them for you.
            </p>
          </div>
        </div>

        {/* Story Section */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-neutral-200 shadow-sm mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 mb-4">
                The Certified Optometry Difference
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-neutral-600 leading-relaxed">
                <p>
                  Founded with a singular mission to combine ophthalmological excellence with fashion-forward eyewear, {shopName} has served over 25,000 customers.
                </p>
                <p>
                  Whether you are seeking blue-light filtering computer lenses, featherweight titanium frames, or complex progressive lenses for presbyopia, we take your measurements carefully and help you choose the right lens.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/book-appointment"
                  className="bg-primary text-white font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl shadow hover:opacity-95 transition-all flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book Free Eye Checkup</span>
                </Link>
                <Link
                  href="/contact"
                  className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl transition-all"
                >
                  Visit Our Store
                </Link>
              </div>
            </div>

            <div className="bg-neutral-100 rounded-2xl p-8 text-neutral-800 flex flex-col justify-center">
              <h3 className="font-bold text-lg mb-4 text-primary">Key Highlights</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span>Computerised eye testing</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span>Wide range of prescription frames</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span>Sunglasses, computer glasses & contact lenses</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  <span>Single-vision, progressive & blue-cut lenses</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
