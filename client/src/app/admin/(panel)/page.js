'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { CalendarCheck, Clock, MessageSquare, Glasses, Plus, ArrowRight, Images, Settings, Loader2, Phone } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { formatDate } from '@/lib/utils';
import { useAdmin } from '@/components/admin/AdminShell';
import { Card, EmptyState, PageHeader, StatusBadge } from '@/components/admin/ui';

function Stat({ icon: Icon, label, value, href, tone }) {
  return (
    <Link href={href} className="group rounded-2xl border border-neutral-200 bg-white p-5 transition hover:border-neutral-300 hover:shadow-soft">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-4 font-heading text-3xl text-ink">{value ?? '—'}</p>
      <p className="mt-0.5 flex items-center justify-between text-xs font-medium text-neutral-500">
        {label}
        <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
      </p>
    </Link>
  );
}

export default function DashboardPage() {
  const { user } = useAdmin();
  const [data, setData] = useState(null);

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then(setData)
      .catch((e) => toast.error(e.message));
  }, []);

  const c = data?.counts || {};
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      <PageHeader
        title={`${greet}, ${user?.name?.split(' ')[0] || 'there'}`}
        subtitle="Here's what's happening at your store."
        action={
          <Link href="/admin/products/new" className="btn-primary px-5 py-2.5">
            <Plus className="h-4 w-4" /> Add product
          </Link>
        }
      />

      {!data ? (
        <div className="flex justify-center py-24 text-neutral-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat icon={CalendarCheck} label="Appointments today" value={c.appointmentsToday} href="/admin/appointments" tone="bg-sky-50 text-sky-600" />
            <Stat icon={Clock} label="Pending appointments" value={c.pendingAppointments} href="/admin/appointments?status=pending" tone="bg-amber-50 text-amber-600" />
            <Stat icon={MessageSquare} label="New enquiries" value={c.newEnquiries} href="/admin/enquiries?status=new" tone="bg-violet-50 text-violet-600" />
            <Stat icon={Glasses} label={`Products (${c.activeProducts ?? 0} live)`} value={c.totalProducts} href="/admin/products" tone="bg-emerald-50 text-emerald-600" />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card title="Latest appointments">
              {data.recentAppointments?.length ? (
                <ul className="-mx-2 divide-y divide-neutral-100">
                  {data.recentAppointments.map((a) => (
                    <li key={a._id} className="flex items-center justify-between gap-3 px-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{a.name}</p>
                        <p className="truncate text-xs text-neutral-500">
                          {a.serviceName || 'Eye test'} · {formatDate(a.preferredDate)} {a.preferredTime && `· ${a.preferredTime}`}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        {a.phone && (
                          <a href={`tel:${a.phone}`} className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-ink" title={a.phone}>
                            <Phone className="h-4 w-4" />
                          </a>
                        )}
                        <StatusBadge status={a.status} />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="No appointments yet" text="Bookings from the website will appear here." />
              )}
              <Link href="/admin/appointments" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline">
                All appointments <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>

            <Card title="Latest enquiries">
              {data.recentEnquiries?.length ? (
                <ul className="-mx-2 divide-y divide-neutral-100">
                  {data.recentEnquiries.map((q) => (
                    <li key={q._id} className="flex items-center justify-between gap-3 px-2 py-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{q.name}</p>
                        <p className="truncate text-xs text-neutral-500">{q.productName || q.message || q.source}</p>
                      </div>
                      <StatusBadge status={q.status} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title="No enquiries yet" text="Contact-form and product enquiries will appear here." />
              )}
              <Link href="/admin/enquiries" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-ink hover:underline">
                All enquiries <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { href: '/admin/gallery/new', icon: Images, title: 'Add store photos', text: 'Show customers your shop' },
              { href: '/admin/offers', icon: Plus, title: 'Run an offer', text: 'Discounts shown on the homepage' },
              { href: '/admin/settings', icon: Settings, title: 'Shop details', text: 'Phone, address, timings, logo' },
            ].map(({ href, icon: Icon, title, text }) => (
              <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-300">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold-50 text-gold-600">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{title}</span>
                  <span className="block text-xs text-neutral-500">{text}</span>
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-xs text-neutral-400">Last updated {formatDate(new Date())}</p>
        </>
      )}
    </div>
  );
}
