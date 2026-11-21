import { getServices, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import AppointmentForm from '@/components/forms/AppointmentForm';
import { ShieldCheck, Clock, Award, CheckCircle2 } from 'lucide-react';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Book Free Eye Test & Consultation | ${settings?.shopName || 'Optical Shop'}`,
    description: `Book a free computerised eye test at ${settings?.shopName || 'our store'}. Zero wait time, personalized frame trial.`,
    canonicalPath: '/book-appointment',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function BookAppointmentPage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'Book Appointment', url: '/book-appointment' }]} />
        </div>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 mb-3 tracking-tight">
            Schedule Your Vision Checkup
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            Experience clinical-grade eye testing using computerized refractive instruments. Choose a convenient date and time for personalized eye care.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Form */}
          <div className="lg:col-span-7">
            <AppointmentForm services={services || []} />
          </div>

          {/* Right Column: Benefits & Trust factors */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200 shadow-sm">
              <h2 className="font-bold text-lg text-neutral-900 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                <span>What to Expect During Your Visit</span>
              </h2>

              <ul className="space-y-4 text-sm text-neutral-600">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-800 block">Computerized Auto-Refraction:</strong>
                    <span>Accurate digital mapping of your refractive error and eye power.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-800 block">Binocular & Color Vision Screening:</strong>
                    <span>Tests for eye coordination, depth perception, and contrast.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-800 block">Face Shape & Frame Styling Trial:</strong>
                    <span>Expert recommendation of frame shapes that complement your facial contour.</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-800 block">Custom Lens Prescription:</strong>
                    <span>Anti-glare, blue light blocking, or progressive lens recommendations.</span>
                  </div>
                </li>
              </ul>
            </div>

            {/* Store Information */}
            <div className="bg-primary/5 rounded-2xl p-6 border border-primary/20">
              <h3 className="font-bold text-sm text-primary mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>Visiting Hours</span>
              </h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Open Monday to Sunday from 10:00 AM to 09:00 PM. Same-day walk-in appointments are welcome, though prior booking gets VIP zero-wait priority.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
