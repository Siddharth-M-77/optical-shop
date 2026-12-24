'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Glasses, Menu, Phone, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cmsEnabled, navigation, siteConfig } from '@/lib/site-config';
import TrackedLink from '@/components/common/TrackedLink';

const items = cmsEnabled ? [...navigation, { href: '/products', label: 'Products' }] : navigation;

export default function Header() {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDialogElement>(null);
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const closeMenu = () => menuRef.current?.close();

  // Close the menu after navigation (also covers the browser back button)
  useEffect(() => {
    menuRef.current?.close();
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-neutral-200/60 bg-cream">
        <div className="container mx-auto flex h-[72px] items-center justify-between gap-3">
          <Link href="/" className="flex min-h-11 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-gold-300 ring-1 ring-gold-400/40">
              <Glasses className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <span className="leading-tight">
              <span className="block font-heading text-base font-medium tracking-tight text-ink min-[390px]:text-lg sm:text-xl">{siteConfig.name}</span>
              <span className="block text-xs font-semibold text-gold-700">
                {siteConfig.category}, {siteConfig.village}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center lg:flex" aria-label="Main menu">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center px-3 font-semibold underline-offset-8 hover:text-ink',
                  isActive(item.href) ? 'text-ink underline decoration-gold-500 decoration-2' : 'text-neutral-600'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <TrackedLink kind="call" location="header" className="btn-primary hidden whitespace-nowrap px-5 md:inline-flex">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {siteConfig.phone.display}
            </TrackedLink>
            <button
              type="button"
              onClick={() => menuRef.current?.showModal()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white text-ink lg:hidden"
              aria-label="Menu kholein"
              aria-haspopup="dialog"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Native modal dialog: focus trap, Escape key and focus return come from the browser */}
      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClick={(e) => e.target === e.currentTarget && closeMenu()}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-cream p-0 text-ink shadow-2xl backdrop:bg-ink/50 open:animate-fade-in"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-[72px] items-center justify-between border-b border-neutral-200 px-4">
            <span className="font-heading text-lg">{siteConfig.name}</span>
            <button
              type="button"
              onClick={closeMenu}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-neutral-300 bg-white"
              aria-label="Menu band karein"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile menu" className="flex-1 px-4 py-4">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'flex min-h-12 items-center border-b border-neutral-200 text-lg font-medium',
                  isActive(item.href) && 'text-primary underline underline-offset-4'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-neutral-200 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <TrackedLink kind="call" location="mobile_menu" className="btn-primary w-full text-base">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {siteConfig.phone.display}
            </TrackedLink>
          </div>
        </div>
      </dialog>
    </>
  );
}
