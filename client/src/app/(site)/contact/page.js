import { getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ContactForm from '@/components/forms/ContactForm';
import { cleanPhoneNumber, buildWhatsAppLink } from '@/lib/utils';
import TrackedLink from '@/components/common/TrackedLink';
import { MapPin, Phone, Mail, Clock, MessageCircle, Navigation } from 'lucide-react';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Contact Us & Store Location | ${settings?.shopName || 'Optical Shop'}`,
    description: `Find store address, directions, phone number, opening hours, and book an appointment with ${settings?.shopName || 'our optical shop'} in ${settings?.address?.city || 'India'}.`,
    canonicalPath: '/contact',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function ContactPage() {
  const [settings] = await Promise.all([getSettings()]);
  const addr = settings?.address;
  const phone = settings?.phone;
  const whatsapp = settings?.whatsapp;
  const email = settings?.email;
  const mapEmbed = settings?.googleMapEmbed;
  const mapLink = settings?.googleMapLink;

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'Contact Us', url: '/contact' }]} />
        </div>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 mb-3 tracking-tight">
            Visit Our Optical Store
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            Have questions about frame fittings, lens power, or want to schedule an eye checkup? Get in touch or visit us during store hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-12">
          {/* Left: NAP details & Hours */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200 shadow-sm space-y-6">
              <h2 className="font-bold text-xl text-neutral-900 border-b border-neutral-100 pb-4">
                Store Location & Contact
              </h2>

              {addr && (
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-neutral-900 mb-1">
                      Store Address
                    </strong>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {addr.streetAddress && `${addr.streetAddress}, `}
                      {addr.area && `${addr.area}, `}
                      <br />
                      {addr.city && `${addr.city}, `}
                      {addr.state && `${addr.state} `}
                      {addr.postalCode && `- ${addr.postalCode}`}
                    </p>
                    {mapLink && (
                      <TrackedLink kind="direction"
                        href={mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline mt-2"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Get Driving Directions</span>
                      </TrackedLink>
                    )}
                  </div>
                </div>
              )}

              {phone && (
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-neutral-900 mb-0.5">
                      Phone Number
                    </strong>
                    <TrackedLink kind="call"
                      href={`tel:${cleanPhoneNumber(phone)}`}
                      className="text-sm text-neutral-700 hover:text-primary transition-colors font-medium"
                    >
                      {phone}
                    </TrackedLink>
                  </div>
                </div>
              )}

              {whatsapp && (
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-neutral-900 mb-0.5">
                      WhatsApp Quick Support
                    </strong>
                    <TrackedLink kind="whatsapp"
                      href={buildWhatsAppLink(whatsapp, settings?.whatsappDefaultMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-green-600 hover:underline font-medium"
                    >
                      Chat with Store Optician
                    </TrackedLink>
                  </div>
                </div>
              )}

              {email && (
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-neutral-900 mb-0.5">
                      Email Address
                    </strong>
                    <a
                      href={`mailto:${email}`}
                      className="text-sm text-neutral-700 hover:text-primary transition-colors"
                    >
                      {email}
                    </a>
                  </div>
                </div>
              )}

              {/* Hours */}
              <div className="pt-4 border-t border-neutral-100">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-4 h-4 text-secondary" />
                  <strong className="text-sm font-bold text-neutral-900">
                    Weekly Store Hours
                  </strong>
                </div>
                <div className="space-y-1.5 text-xs text-neutral-600">
                  {settings?.openingHours?.map((h) => (
                    <div key={h.day} className="flex justify-between py-0.5">
                      <span className="font-medium text-neutral-700">{h.day}</span>
                      <span>{h.isOpen ? `${h.open} - ${h.close}` : 'Closed'}</span>
                    </div>
                  ))}
                  {(!settings?.openingHours || settings.openingHours.length === 0) && (
                    <div className="flex justify-between">
                      <span>Monday &ndash; Sunday</span>
                      <span>10:00 AM &ndash; 09:00 PM</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Message Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200 shadow-sm">
              <h2 className="font-bold text-xl text-neutral-900 mb-2">Send us an Enquiry</h2>
              <p className="text-xs text-neutral-500 mb-6">
                Looking for a specific frame brand, power inquiry or warranty question? Drop a message.
              </p>
              <ContactForm source="contact-form" />
            </div>
          </div>
        </div>

        {/* Google Map Embed (Lazy Loaded) */}
        {mapEmbed && (
          <div className="bg-white rounded-3xl overflow-hidden border border-neutral-200 shadow-sm">
            <div className="p-4 sm:p-6 border-b border-neutral-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                <h3 className="font-bold text-base text-neutral-900">Interactive Store Map</h3>
              </div>
              {mapLink && (
                <TrackedLink kind="direction"
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                >
                  <span>Open in Google Maps</span>
                  <Navigation className="w-3.5 h-3.5" />
                </TrackedLink>
              )}
            </div>
            <div className="relative h-80 sm:h-96 w-full bg-neutral-100">
              <iframe
                src={mapEmbed}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Optical Shop Store Location on Google Maps"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
