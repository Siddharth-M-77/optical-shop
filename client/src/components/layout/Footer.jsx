import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Phone, Mail, Clock, Glasses, MessageCircle, ArrowUpRight, Star } from 'lucide-react';
import { cleanPhoneNumber, buildWhatsAppLink, summariseOpeningHours } from '@/lib/utils';
import TrackedLink from '@/components/common/TrackedLink';

const QUICK_LINKS = [
  { href: '/book-appointment', label: 'Book a Free Eye Test' },
  { href: '/about', label: 'Our Story' },
  { href: '/services', label: 'Eye Care Services' },
  { href: '/brands', label: 'Designer Brands' },
  { href: '/blog', label: 'Vision Journal' },
  { href: '/faq', label: 'FAQs' },
  { href: '/testimonials', label: 'Reviews' },
  { href: '/gallery', label: 'Store Gallery' },
];

function SocialIcon({ href, label, children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/70 transition-all hover:border-gold-300 hover:bg-gold-300 hover:text-ink"
    >
      {children}
    </a>
  );
}

const svgProps = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true };

export default function Footer({ settings, categories = [], areas = [] }) {
  const shopName = settings?.shopName || 'Optical Shop';
  const addr = settings?.address;
  const phone = settings?.phone;
  const whatsapp = settings?.whatsapp;
  const email = settings?.email;
  const social = settings?.social || {};
  const rootCategories = categories.filter((c) => !c.parent).slice(0, 6);

  const addressLine = addr
    ? [addr.streetAddress, addr.area, addr.city, addr.state].filter(Boolean).join(', ') +
      (addr.postalCode ? ` – ${addr.postalCode}` : '')
    : '';

  return (
    <footer className="relative mt-auto overflow-hidden bg-ink text-white/70">
      <div className="bg-grain pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-primary/25 blur-[120px]" />

      <div className="container relative mx-auto">
        {/* Top CTA band */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-14 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="eyebrow mb-4 text-gold-300 before:bg-gold-300">Visit the studio</p>
            <h2 className="font-heading text-3xl font-light leading-tight text-white sm:text-5xl">
              See the world in <em className="font-normal text-gold-200">finer detail.</em>
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/book-appointment" className="btn-gold">
              Book Free Eye Test <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link href="/contact" className="btn-glass">
              Get Directions
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-12 py-14 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="space-y-6 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              {settings?.favicon?.url ? (
                <span className="relative h-11 w-11 overflow-hidden rounded-full ring-1 ring-gold-400/40">
                  <Image src={settings.favicon.url} alt="" fill sizes="44px" className="object-cover" />
                </span>
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-gold-300 ring-1 ring-gold-400/40">
                  <Glasses className="h-5 w-5" strokeWidth={1.75} />
                </span>
              )}
              <span className="font-heading text-2xl text-white">{shopName}</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-white/55">
              {settings?.tagline ||
                'Precision eye examinations and a curated collection of designer eyewear, fitted by people who care about how you see.'}
            </p>

            <div className="flex items-center gap-2">
              {social.instagram && (
                <SocialIcon href={social.instagram} label="Instagram">
                  <svg {...svgProps} fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                </SocialIcon>
              )}
              {social.facebook && (
                <SocialIcon href={social.facebook} label="Facebook">
                  <svg {...svgProps}>
                    <path d="M14 9h3V5h-3c-2.8 0-4 1.7-4 4v2H7v4h3v8h4v-8h3l1-4h-4V9.5c0-.3.2-.5.5-.5Z" />
                  </svg>
                </SocialIcon>
              )}
              {social.youtube && (
                <SocialIcon href={social.youtube} label="YouTube">
                  <svg {...svgProps}>
                    <path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 5 12 5 12 5s-7 0-8.9.4A3 3 0 0 0 1 7.5 31 31 0 0 0 .6 12 31 31 0 0 0 1 16.5a3 3 0 0 0 2.1 2.1C5 19 12 19 12 19s7 0 8.9-.4a3 3 0 0 0 2.1-2.1c.3-1.5.4-3 .4-4.5s-.1-3-.4-4.5ZM9.8 15V9l5.2 3-5.2 3Z" />
                  </svg>
                </SocialIcon>
              )}
              {settings?.gbpReviewLink && (
                <SocialIcon href={settings.gbpReviewLink} label="Review us on Google">
                  <Star className="h-4 w-4" />
                </SocialIcon>
              )}
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-2">
            <h3 className="mb-5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
              Collections
            </h3>
            <ul className="space-y-3 text-sm">
              {rootCategories.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/${cat.slug}`} className="link-underline transition-colors hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/products" className="link-underline text-gold-300 transition-colors hover:text-gold-200">
                  Shop all
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick links */}
          {areas.length > 0 && (
            <div className="lg:col-span-12 lg:order-last">
              <h3 className="mb-4 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-white">Areas we serve</h3>
              <ul className="flex flex-wrap gap-2 text-sm">
                {areas.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/areas/${a.slug}`}
                      className="inline-block rounded-full border border-white/10 px-3.5 py-1.5 transition-colors hover:border-gold-300 hover:text-white"
                    >
                      Optician near {a.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="lg:col-span-2">
            <h3 className="mb-5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
              Explore
            </h3>
            <ul className="space-y-3 text-sm">
              {QUICK_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="link-underline transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4 text-sm lg:col-span-4">
            <h3 className="mb-5 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-white">
              The Store
            </h3>
            {addressLine &&
              (settings?.googleMapLink ? (
                <TrackedLink
                  kind="direction"
                  href={settings.googleMapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 leading-relaxed transition-colors hover:text-white"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                  {addressLine}
                </TrackedLink>
              ) : (
                <p className="flex items-start gap-3 leading-relaxed">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                  {addressLine}
                </p>
              ))}
            {phone && (
              <TrackedLink kind="call" href={`tel:${cleanPhoneNumber(phone)}`} className="flex items-center gap-3 transition-colors hover:text-white">
                <Phone className="h-4 w-4 shrink-0 text-gold-300" />
                {phone}
              </TrackedLink>
            )}
            {whatsapp && (
              <TrackedLink
                kind="whatsapp"
                href={buildWhatsAppLink(whatsapp, settings?.whatsappDefaultMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 transition-colors hover:text-white"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-gold-300" />
                Chat on WhatsApp
              </TrackedLink>
            )}
            {email && (
              <a href={`mailto:${email}`} className="flex items-center gap-3 transition-colors hover:text-white">
                <Mail className="h-4 w-4 shrink-0 text-gold-300" />
                {email}
              </a>
            )}
            {settings?.openingHours?.length > 0 && (
              <div className="mt-2 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[.03] p-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-300" />
                <dl className="w-full space-y-1">
                  {summariseOpeningHours(settings.openingHours).map((g) => (
                    <div key={g.label} className="flex justify-between gap-4">
                      <dt className="font-semibold text-white">{g.label}</dt>
                      <dd className="text-white/55">{g.hours}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-8 text-xs text-white/40 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {shopName}. All rights reserved. {settings?.footerText || ''}
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="transition-colors hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms
            </Link>
            <Link href="/admin/login" className="transition-colors hover:text-white">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
