'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Search, Phone, MessageCircle, Mail, Trash2, Download, ChevronDown, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { buildWhatsAppLink, cn, formatDate } from '@/lib/utils';
import { EmptyState, PageHeader } from './ui';

const CONFIG = {
  appointments: {
    title: 'Appointments',
    endpoint: '/admin/appointments',
    statuses: ['pending', 'confirmed', 'completed', 'cancelled'],
    line: (r) => [r.serviceName || 'Eye test', r.preferredDate && formatDate(r.preferredDate), r.preferredTime].filter(Boolean).join(' · '),
  },
  enquiries: {
    title: 'Enquiries',
    endpoint: '/admin/enquiries',
    statuses: ['new', 'contacted', 'converted', 'closed'],
    sources: [
      { value: '', label: 'Forms & products' },
      { value: 'contact-form', label: 'Contact form' },
      { value: 'product-enquiry', label: 'Product enquiry' },
      { value: 'whatsapp-click', label: 'WhatsApp clicks' },
      { value: 'call-click', label: 'Call clicks' },
    ],
    line: (r) => [r.source?.replace(/-/g, ' '), r.productName || r.product?.name].filter(Boolean).join(' · '),
  },
};

function LeadRow({ row, cfg, onChange, onDelete }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(row.adminNotes || '');
  const [saving, setSaving] = useState(false);

  const update = async (patch) => {
    setSaving(true);
    try {
      const saved = await api.patch(`${cfg.endpoint}/${row._id}`, patch);
      onChange({ ...row, ...patch, ...(saved || {}) });
      toast.success('Updated');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <li className="px-4 py-3 sm:px-5">
      <div className="flex items-center gap-3">
        <button onClick={() => setOpen((o) => !o)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-sm font-bold text-neutral-600">
            {(row.name || '?').charAt(0).toUpperCase()}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold capitalize text-ink">{row.name || 'Anonymous'}</span>
            <span className="block truncate text-xs capitalize text-neutral-500">{cfg.line(row)}</span>
          </span>
        </button>
        <span className="hidden text-xs text-neutral-400 sm:block">{formatDate(row.createdAt)}</span>
        <select
          value={row.status}
          disabled={saving}
          onChange={(e) => update({ status: e.target.value })}
          className="cursor-pointer rounded-lg border border-neutral-200 bg-white py-1.5 pl-2 pr-7 text-xs font-medium capitalize focus:border-ink focus:outline-none"
          aria-label="Status"
        >
          {cfg.statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100" aria-label="Details">
          <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
        </button>
      </div>

      {open && (
        <div className="ml-[52px] mt-3 space-y-3 rounded-xl bg-neutral-50 p-4 text-sm">
          <div className="flex flex-wrap gap-2">
            {row.phone && (
              <>
                <a href={`tel:${row.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink">
                  <Phone className="h-3.5 w-3.5" /> {row.phone}
                </a>
                <a href={buildWhatsAppLink(row.phone, `Hi ${row.name || ''},`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:border-emerald-500">
                  <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                </a>
              </>
            )}
            {row.email && (
              <a href={`mailto:${row.email}`} className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-ink">
                <Mail className="h-3.5 w-3.5" /> {row.email}
              </a>
            )}
          </div>
          {row.message && <p className="whitespace-pre-line text-neutral-700">{row.message}</p>}
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-neutral-500">Private notes</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm focus:border-ink focus:outline-none"
              placeholder="e.g. Called, coming Saturday 5pm"
            />
          </label>
          <div className="flex items-center justify-between">
            <button onClick={() => onDelete(row)} className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline">
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
            <button
              disabled={saving || notes === (row.adminNotes || '')}
              onClick={() => update({ adminNotes: notes })}
              className="btn-primary px-4 py-1.5 text-xs"
            >
              Save notes
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function LeadsPage({ kind }) {
  const cfg = CONFIG[kind];
  const params = useSearchParams();
  const [status, setStatus] = useState(params.get('status') || '');
  const [source, setSource] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pagination: { page: 1, totalPages: 1, total: 0 }, statusCounts: {} });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = { page, limit: 25, status, search: query };
      if (kind === 'enquiries') q.source = source || 'contact-form,product-enquiry';
      const d = await api.get(cfg.endpoint, q);
      setData({ items: d?.items || [], pagination: d?.pagination || {}, statusCounts: d?.statusCounts || {} });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [cfg.endpoint, kind, page, status, source, query]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const remove = async (row) => {
    if (!window.confirm(`Delete this ${kind === 'appointments' ? 'appointment' : 'enquiry'}?`)) return;
    try {
      await api.del(`${cfg.endpoint}/${row._id}`);
      toast.success('Deleted');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  const total = Object.values(data.statusCounts).reduce((a, b) => a + b, 0);

  return (
    <div>
      <PageHeader
        title={cfg.title}
        subtitle={`${data.pagination.total ?? 0} shown`}
        action={
          <a href={`/api/v1${cfg.endpoint}/export`} className="btn-outline px-4 py-2.5">
            <Download className="h-4 w-4" /> Export CSV
          </a>
        }
      />

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {['', ...cfg.statuses].map((s) => (
          <button
            key={s || 'all'}
            onClick={() => {
              setPage(1);
              setStatus(s);
            }}
            className={cn(
              'shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold capitalize transition',
              status === s ? 'border-ink bg-ink text-white' : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
            )}
          >
            {s || 'All'} <span className="ml-1 opacity-60">{s ? data.statusCounts[s] || 0 : total}</span>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone or email…"
            className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/5"
          />
        </div>
        {cfg.sources && (
          <select
            value={source}
            onChange={(e) => {
              setPage(1);
              setSource(e.target.value);
            }}
            className="cursor-pointer rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm focus:border-ink focus:outline-none"
          >
            {cfg.sources.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {loading && !data.items.length ? (
          <div className="flex justify-center py-20 text-neutral-400">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : !data.items.length ? (
          <EmptyState title={`No ${cfg.title.toLowerCase()} found`} text="New ones from the website will show up here." />
        ) : (
          <ul className={cn('divide-y divide-neutral-100', loading && 'opacity-60')}>
            {data.items.map((row) => (
              <LeadRow
                key={row._id}
                row={row}
                cfg={cfg}
                onDelete={remove}
                onChange={(next) => setData((d) => ({ ...d, items: d.items.map((r) => (r._id === next._id ? next : r)) }))}
              />
            ))}
          </ul>
        )}
      </div>

      {data.pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-neutral-500">
          <span>
            Page {data.pagination.page} of {data.pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button disabled={page >= data.pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
