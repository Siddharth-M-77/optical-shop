'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  LayoutDashboard, Glasses, FolderTree, Award, Stethoscope, CalendarCheck, MessageSquare, Tag, Quote, HelpCircle,
  Images, Newspaper, Settings, KeyRound, LogOut, Menu, X, ExternalLink, Loader2, FileText, MapPinned, SearchX, LineChart,
} from 'lucide-react';
import { auth } from '@/lib/admin-api';
import { cn } from '@/lib/utils';

const AdminContext = createContext({ user: null });
export const useAdmin = () => useContext(AdminContext);

const NAV = [
  { group: 'Overview', items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true }] },
  {
    group: 'Leads',
    items: [
      { href: '/admin/appointments', label: 'Appointments', icon: CalendarCheck },
      { href: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
    ],
  },
  {
    group: 'Catalogue',
    items: [
      { href: '/admin/products', label: 'Products', icon: Glasses },
      { href: '/admin/categories', label: 'Categories', icon: FolderTree },
      { href: '/admin/brands', label: 'Brands', icon: Award },
      { href: '/admin/services', label: 'Services', icon: Stethoscope },
    ],
  },
  {
    group: 'Content',
    items: [
      { href: '/admin/offers', label: 'Offers', icon: Tag },
      { href: '/admin/testimonials', label: 'Testimonials', icon: Quote },
      { href: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
      { href: '/admin/gallery', label: 'Gallery', icon: Images },
      { href: '/admin/blogs', label: 'Blog', icon: Newspaper },
      { href: '/admin/pages', label: 'Pages', icon: FileText },
    ],
  },
  {
    group: 'SEO',
    items: [
      { href: '/admin/areas', label: 'Area pages', icon: MapPinned },
      { href: '/admin/not-found', label: '404 log', icon: SearchX },
      { href: '/admin/seo', label: 'SEO & analytics', icon: LineChart, superadmin: true },
    ],
  },
  {
    group: 'Settings',
    items: [
      { href: '/admin/settings', label: 'Shop settings', icon: Settings, superadmin: true },
      { href: '/admin/account', label: 'My account', icon: KeyRound },
    ],
  },
];

function Sidebar({ user, shopName, onNavigate, onLogout }) {
  const pathname = usePathname();
  const isActive = (item) => (item.exact ? pathname === item.href : pathname?.startsWith(item.href));

  return (
    <div className="flex h-full flex-col bg-ink text-white/70">
      <div className="flex h-16 items-center gap-3 border-b border-white/10 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-gold-300 ring-1 ring-gold-400/40">
          <Glasses className="h-4 w-4" />
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate font-heading text-[15px] text-white">{shopName}</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300/80">Admin</p>
        </div>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">{g.group}</p>
            {g.items
              .filter((i) => !i.superadmin || user?.role === 'superadmin')
              .map((item) => {
                const Icon = item.icon;
                const active = isActive(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                      active ? 'bg-white text-ink' : 'hover:bg-white/5 hover:text-white'
                    )}
                  >
                    <Icon className={cn('h-4 w-4', active ? 'text-ink' : 'text-white/50')} />
                    {item.label}
                  </Link>
                );
              })}
          </div>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-4 w-4 text-white/50" /> View website
        </a>
        <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-white/5 hover:text-white">
          <LogOut className="h-4 w-4 text-white/50" /> Log out
        </button>
        <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-300 text-xs font-bold text-ink">
            {(user?.name || 'A').charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-white/45">{user?.email}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminShell({ children, shopName = 'Admin' }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    auth
      .me()
      .then((d) => setUser(d?.user))
      .catch(() => router.replace(`/admin/login?next=${encodeURIComponent(pathname || '/admin')}`))
      .finally(() => setChecking(false));
    // only on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const logout = async () => {
    try {
      await auth.logout();
    } catch {
      /* ignore */
    }
    toast.success('Logged out');
    router.replace('/admin/login');
  };

  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 text-neutral-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <AdminContext.Provider value={{ user, setUser }}>
      <div className="min-h-screen bg-neutral-50">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
          <Sidebar user={user} shopName={shopName} onLogout={logout} />
        </aside>

        {/* Mobile top bar + drawer */}
        <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 lg:hidden">
          <span className="font-heading text-lg text-ink">{shopName}</span>
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 text-ink hover:bg-neutral-100" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
        <div className={cn('fixed inset-0 z-50 lg:hidden', open ? 'pointer-events-auto' : 'pointer-events-none')}>
          <div onClick={() => setOpen(false)} className={cn('absolute inset-0 bg-black/40 transition-opacity', open ? 'opacity-100' : 'opacity-0')} />
          <div className={cn('absolute inset-y-0 left-0 w-72 transition-transform duration-300', open ? 'translate-x-0' : '-translate-x-full')}>
            <Sidebar user={user} shopName={shopName} onNavigate={() => setOpen(false)} onLogout={logout} />
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 rounded-lg p-1.5 text-white/70 hover:bg-white/10" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <main className="lg:pl-64">
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-10">{children}</div>
        </main>
      </div>
    </AdminContext.Provider>
  );
}
