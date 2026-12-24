'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import { Plus, Search, Pencil, Trash2, ExternalLink, ChevronLeft, ChevronRight, Star, ImageOff, Loader2 } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { cn, formatPrice, formatDate } from '@/lib/utils';
import { getIn } from './fields';
import GalleryUpload from './GalleryUpload';
import { PageHeader, EmptyState, StatusBadge } from './ui';

function Cell({ col, row }) {
  const v = getIn(row, col.key);
  let content = v ?? '—';
  if (col.format === 'price') content = v != null ? formatPrice(v) : '—';
  if (col.format === 'date') content = v ? formatDate(v) : '—';
  if (col.format === 'badge') content = v ? <StatusBadge status={v} /> : '—';
  if (col.format === 'words')
    content = <span className={cn('font-semibold', (v || 0) < 300 ? 'text-red-600' : 'text-emerald-600')}>{v ?? 0}{(v || 0) < 300 && ' ⚠'}</span>;
  if (col.format === 'similarity')
    content = <span className={cn('font-semibold', (v || 0) > 0.5 ? 'text-red-600' : 'text-emerald-600')}>{Math.round((v || 0) * 100)}%{(v || 0) > 0.5 && ' ⚠'}</span>;
  if (col.format === 'stars')
    content = (
      <span className="flex">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={cn('h-3.5 w-3.5', i < (v || 0) ? 'fill-amber-400 text-amber-400' : 'text-neutral-300')} />
        ))}
      </span>
    );
  const sub = col.sub?.(row);
  return (
    <div className="min-w-0">
      <div className={cn('truncate', col.primary ? 'font-semibold text-ink' : 'text-neutral-600', typeof content === 'string' && 'first-letter:uppercase')}>
        {content}
      </div>
      {sub && <div className="truncate text-xs text-neutral-400">{sub}</div>}
    </div>
  );
}

export default function ResourceList({ rkey, config }) {
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20, search: query };
      if (filter) params[filter.key] = filter.value;
      const data = await api.get(config.endpoint, params);
      setRows(data?.items || []);
      setPagination(data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, page, query, filter]);

  useEffect(() => {
    load();
  }, [load]);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const toggleActive = async (row) => {
    setBusyId(row._id);
    try {
      await api.patch(`${config.endpoint}/${row._id}/toggle`);
      setRows((rs) => rs.map((r) => (r._id === row._id ? { ...r, isActive: !r.isActive } : r)));
      toast.success(row.isActive ? 'Hidden from website' : 'Now visible on website');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (row) => {
    const title = getIn(row, config.titleKey) || config.singular;
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setBusyId(row._id);
    try {
      await api.del(`${config.endpoint}/${row._id}`);
      toast.success(`${config.singular} deleted`);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title={config.label}
        subtitle={`${pagination.total} ${pagination.total === 1 ? config.singular.toLowerCase() : config.label.toLowerCase()}`}
        action={
          <div className="flex flex-wrap gap-2">
            {config.multiUpload && <GalleryUpload config={config} onDone={load} />}
            <Link href={`/admin/${rkey}/new`} className="btn-primary px-5 py-2.5">
              <Plus className="h-4 w-4" /> Add {config.singular.toLowerCase()}
            </Link>
          </div>
        }
      />

      {config.intro && <p className="mb-4 rounded-xl border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-gold-700">{config.intro}</p>}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={config.searchHint || `Search ${config.label.toLowerCase()}…`}
            className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-ink focus:outline-none focus:ring-4 focus:ring-ink/5"
          />
        </div>
        {config.filters?.map((f) => (
          <button
            key={f.key}
            onClick={() => {
              setPage(1);
              setFilter((cur) => (cur?.key === f.key ? null : f));
            }}
            className={cn(
              'rounded-xl border px-4 py-2.5 text-sm font-medium transition',
              filter?.key === f.key ? 'border-ink bg-ink text-white' : 'border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {loading && rows.length === 0 ? (
          <div className="flex items-center justify-center py-20 text-neutral-400">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            title={query ? 'No matches' : `No ${config.label.toLowerCase()} yet`}
            text={query ? 'Try a different search.' : `Add your first ${config.singular.toLowerCase()} to get started.`}
          />
        ) : (
          <ul className={cn('divide-y divide-neutral-100', loading && 'opacity-60')}>
            {rows.map((row) => {
              const img = config.imageKey ? getIn(row, config.imageKey) : null;
              const hasToggle = !config.noToggle && 'isActive' in row;
              return (
                <li key={row._id} className="flex items-center gap-4 px-4 py-3 transition hover:bg-neutral-50 sm:px-5">
                  {config.imageKey && (
                    <Link href={`/admin/${rkey}/${row._id}`} className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-neutral-100 ring-1 ring-neutral-200">
                      {img?.url ? (
                        <Image src={img.url} alt="" fill sizes="48px" className={config.imageFit === 'contain' ? 'object-contain p-1' : 'object-cover'} />
                      ) : (
                        <ImageOff className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-neutral-300" />
                      )}
                    </Link>
                  )}

                  <Link href={`/admin/${rkey}/${row._id}`} className="grid min-w-0 flex-1 grid-cols-1 items-center gap-x-6 gap-y-0.5 md:grid-cols-[2fr_repeat(3,1fr)]">
                    {config.columns.map((col, i) => (
                      <div key={col.key} className={cn(i > 0 && 'hidden md:block')}>
                        <Cell col={col} row={row} />
                      </div>
                    ))}
                  </Link>

                  <div className="flex shrink-0 items-center gap-1">
                    {hasToggle && (
                      <button
                        onClick={() => toggleActive(row)}
                        disabled={busyId === row._id}
                        title={row.isActive ? 'Visible — click to hide' : 'Hidden — click to show'}
                        className="mr-1 flex items-center"
                      >
                        <span className={cn('relative h-5 w-9 rounded-full transition-colors', row.isActive ? 'bg-emerald-500' : 'bg-neutral-300')}>
                          <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform', row.isActive ? 'translate-x-[18px]' : 'translate-x-0.5')} />
                        </span>
                      </button>
                    )}
                    {config.publicPath && row.slug && (
                      <a href={config.publicPath(row)} target="_blank" rel="noopener noreferrer" title="View on website" className="hidden rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-ink sm:block">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <Link href={`/admin/${rkey}/${row._id}`} title="Edit" className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-ink">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button onClick={() => remove(row)} disabled={busyId === row._id} title="Delete" className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-neutral-500">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
