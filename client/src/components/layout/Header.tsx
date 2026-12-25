'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Phone, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { cmsEnabled, navigation, siteConfig } from '@/lib/site-config';
import TrackedLink from '@/components/common/TrackedLink';
import Logo from './Logo';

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
      <header className="sticky top-0 z-40 border-b border-white/10 bg-coal text-paper">
        <div className="container mx-auto flex h-[72px] items-center justify-between gap-3">
          <Link href="/" className="flex min-h-11 items-center">
            <Logo dark priority className="xl:w-[270px]" />
          </Link>

          <nav className="hidden items-center lg:flex" aria-label="Main menu">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center px-3 font-semibold underline-offset-8 transition-colors hover:text-neon-yellow',
                  isActive(item.href) ? 'text-paper underline decoration-neon-yellow decoration-2' : 'text-paper/90'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <TrackedLink kind="call" location="header" className="btn-gold hidden whitespace-nowrap px-5 md:inline-flex">
              <Phone className="h-4 w-4" aria-hidden="true" />
              {siteConfig.phone.display}
            </TrackedLink>
            <button
              type="button"
              onClick={() => menuRef.current?.showModal()}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-paper lg:hidden"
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
        data-lenis-prevent
        onClick={(e) => e.target === e.currentTarget && closeMenu()}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-coal p-0 text-paper shadow-2xl backdrop:bg-black/70 open:animate-fade-in"
      >
        <div className="flex min-h-full flex-col">
          <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-4">
            <Logo dark />
            <button
              type="button"
              onClick={closeMenu}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10"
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
                  'flex min-h-12 items-center border-b border-white/10 text-lg font-medium',
                  isActive(item.href) && 'text-neon-yellow underline underline-offset-4'
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-white/10 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            <TrackedLink kind="call" location="mobile_menu" className="btn-gold w-full text-base">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {siteConfig.phone.display}
            </TrackedLink>
          </div>
        </div>
      </dialog>
    </>
  );
}
