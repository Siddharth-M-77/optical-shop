'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, Calendar, ChevronDown, Glasses, ArrowUpRight } from 'lucide-react';
import { cleanPhoneNumber, cn } from '@/lib/utils';
import { trackLeadClick } from '@/lib/client-api';

const NAV = [
  { href: '/services', label: 'Eye Care' },
  { href: '/brands', label: 'Brands' },
  { href: '/about', label: 'About' },
  { href: '/blog', label: 'Journal' },
  { href: '/contact', label: 'Visit Us' },
];

const FALLBACK_CATEGORIES = [
  { slug: 'eyeglasses', name: 'Eyeglasses' },
  { slug: 'sunglasses', name: 'Sunglasses' },
  { slug: 'contact-lenses', name: 'Contact Lenses' },
];

export default function Header({ settings, categories = [] }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const shopName = settings?.shopName || 'Optical Shop';
  const phone = settings?.phone;
  const logoUrl = settings?.logo?.url;
  const rootCategories = categories.filter((c) => !c.parent);
  const navCategories = rootCategories.length ? rootCategories : FALLBACK_CATEGORIES;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  // Lock body scroll while the drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname?.startsWith(href));

  return (
    <>
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-500',
        scrolled
          ? 'bg-cream/80 backdrop-blur-xl shadow-[0_1px_0_rgba(14,20,36,.06),0_10px_30px_-20px_rgba(14,20,36,.25)]'
          : 'bg-cream border-b border-neutral-200/60'
      )}
    >
      <div
        className={cn(
          'container mx-auto flex items-center justify-between transition-all duration-500',
          scrolled ? 'h-16' : 'h-[72px] sm:h-20'
        )}
      >
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-3" aria-label={`${shopName} home`}>
          {logoUrl ? (
            <div className="relative h-10 w-52 sm:h-12 sm:w-64">
              <Image
                src={logoUrl}
                alt={settings?.logo?.alt || shopName}
                fill
                sizes="(max-width: 640px) 208px, 256px"
                className="object-contain object-left"
                priority
              />
            </div>
          ) : (
            <>
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-ink text-gold-300 ring-1 ring-gold-400/40 transition-transform duration-500 group-hover:rotate-[-8deg]">
                <Glasses className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span className="leading-none">
                <span className="block font-heading text-lg font-medium tracking-tight text-ink sm:text-xl">
                  {shopName}
                </span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-600">
                  Opticians · Est. Eyecare
                </span>
              </span>
            </>
          )}
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 text-[13px] font-semibold text-neutral-600 lg:flex" aria-label="Main">
          <div
            className="relative"
            onMouseEnter={() => setDropdownOpen(true)}
            onMouseLeave={() => setDropdownOpen(false)}
          >
            <button
              onClick={() => setDropdownOpen((v) => !v)}
              className={cn(
                'flex items-center gap-1 rounded-full px-4 py-2 transition-colors hover:text-ink',
                (isActive('/products') || dropdownOpen) && 'text-ink'
              )}
              aria-expanded={dropdownOpen}
              aria-haspopup="true"
            >
              Eyewear
              <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-300', dropdownOpen && 'rotate-180')} />
            </button>

            <div
              className={cn(
                'absolute left-1/2 top-full w-[440px] -translate-x-1/2 pt-3 transition-all duration-300',
                dropdownOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-1 opacity-0'
              )}
            >
              <div className="overflow-hidden rounded-3xl border border-neutral-200/70 bg-white p-2 shadow-lift">
                <div className="grid grid-cols-2 gap-1">
                  {navCategories.map((cat) => (
                    <Link
                      key={cat._id || cat.slug}
                      href={`/${cat.slug}`}
                      className="group/item flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-neutral-700 transition-colors hover:bg-cream hover:text-ink"
                    >
                      {cat.name}
                      <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all group-hover/item:translate-x-0 group-hover/item:opacity-100" />
                    </Link>
                  ))}
                </div>
                <Link
                  href="/products"
                  className="mt-1 flex items-center justify-between rounded-2xl bg-ink px-5 py-4 text-white transition-colors hover:bg-primary"
                >
                  <span>
                    <span className="block font-heading text-base">The full collection</span>
                    <span className="text-xs font-normal text-white/60">Frames, sunglasses & lenses</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-gold-300" />
                </Link>
              </div>
            </div>
          </div>

          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative rounded-full px-4 py-2 transition-colors hover:text-ink',
                isActive(item.href) && 'text-ink'
              )}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute inset-x-4 -bottom-0.5 h-px bg-gold-400" aria-hidden="true" />
              )}
            </Link>
          ))}
        </nav>

        {/* Action CTAs */}
        <div className="hidden items-center gap-2 sm:flex">
          {phone && (
            <a
              href={`tel:${cleanPhoneNumber(phone)}`}
              onClick={() => trackLeadClick('call-click', { phone, message: 'Header call link clicked' })}
              className="hidden items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-neutral-600 transition-colors hover:text-ink xl:flex"
            >
              <Phone className="h-4 w-4 text-gold-500" />
              {phone}
            </a>
          )}
          <Link href="/book-appointment" className="btn-primary px-5 py-2.5 text-[13px]">
            <Calendar className="h-4 w-4" />
            Book Eye Test
          </Link>
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link href="/book-appointment" className="btn-primary px-4 py-2 text-xs sm:hidden">
            Book Test
          </Link>
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-ink"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>

      {/* Mobile drawer (outside header: backdrop-filter would trap fixed children) */}
      <div
        className={cn(
          'fixed inset-0 z-50 lg:hidden',
          mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'
        )}
        aria-hidden={!mobileMenuOpen}
      >
        <div
          onClick={() => setMobileMenuOpen(false)}
          className={cn(
            'absolute inset-0 bg-ink/40 backdrop-blur-sm transition-opacity duration-500',
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          )}
        />
        <div
          className={cn(
            'absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-cream shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]',
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          )}
        >
          <div className="flex h-[72px] items-center justify-between border-b border-neutral-200/70 px-6">
            <span className="font-heading text-lg">{shopName}</span>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-6 py-6" aria-label="Mobile">
            <p className="eyebrow mb-3">Shop</p>
            <Link href="/products" className="block py-2 font-heading text-2xl text-ink">
              All Eyewear
            </Link>
            <div className="mb-6 mt-1 grid grid-cols-2 gap-2">
              {navCategories.map((cat) => (
                <Link
                  key={cat._id || cat.slug}
                  href={`/${cat.slug}`}
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-medium text-neutral-700"
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <p className="eyebrow mb-2">Explore</p>
            {[...NAV, { href: '/faq', label: 'FAQs' }, { href: '/testimonials', label: 'Reviews' }, { href: '/gallery', label: 'Gallery' }].map(
              (item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center justify-between border-b border-neutral-200/70 py-3.5 text-base font-medium',
                    isActive(item.href) ? 'text-primary' : 'text-ink'
                  )}
                >
                  {item.label}
                  <ArrowUpRight className="h-4 w-4 text-neutral-400" />
                </Link>
              )
            )}
          </nav>

          <div className="space-y-2 border-t border-neutral-200/70 p-6">
            {phone && (
              <a href={`tel:${cleanPhoneNumber(phone)}`}
              onClick={() => trackLeadClick('call-click', { phone, message: 'Header call link clicked' })} className="btn-outline w-full">
                <Phone className="h-4 w-4" />
                Call {phone}
              </a>
            )}
            <Link href="/book-appointment" className="btn-primary w-full">
              <Calendar className="h-4 w-4" />
              Book Free Eye Test
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
