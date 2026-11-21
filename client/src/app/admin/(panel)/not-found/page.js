'use client';

import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ArrowRight, CornerDownRight, Loader2, Trash2, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { cn, formatDate } from '@/lib/utils';
import { EmptyState, PageHeader } from '@/components/admin/ui';

function Row({ row, onDone, onRemove }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    if (!to.trim()) return;
    setBusy(true);
    try {
      await api.post(`/admin/not-found/${row._id}/redirect`, { toPath: to.trim() });
      toast.success(`Redirect created: ${row.path} → ${to.trim()}`);
      onDone(row._id);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="px-4 py-3 sm:px-5">
      <div className="flex items-center gap-3">
        <span className="flex h-9 min-w-[3rem] items-center justify-center rounded-lg bg-red-50 px-2 text-sm font-bold text-red-600" title="Hits">
          {row.hits}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-sm text-ink">{row.path}</p>
          <p className="truncate text-xs text-neutral-400">
            Last seen {formatDate(row.lastSeen)}
            {row.lastReferrer && ` · from ${row.lastReferrer}`}
          </p>
        </div>
        {row.hasRedirect || row.resolved ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> Redirected
          </span>
        ) : (
          <button onClick={() => setOpen((o) => !o)} className="btn-primary px-3 py-1.5 text-xs">
            <CornerDownRight className="h-3.5 w-3.5" /> Create redirect
          </button>
        )}
        <button onClick={() => onRemove(row)} className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600" title="Dismiss">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {open && (
        <div className="ml-[60px] mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <span className="hidden font-mono text-xs text-neutral-400 sm:block">{row.path}</span>
          <ArrowRight className="hidden h-4 w-4 text-neutral-400 sm:block" />
          <input
            autoFocus
            value={to}
            onChange={(e) => setTo(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && create()}
            placeholder="/eyeglasses  or  /products/ray-ban-aviator"
            className="flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm focus:border-ink focus:outline-none"
          />
          <button disabled={busy || !to.trim()} onClick={create} className="btn-primary px-4 py-2 text-xs">
            {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Save 301'}
          </button>
        </div>
      )}
    </li>
  );
}

export default function NotFoundLogPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showResolved, setShowResolved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await api.get('/admin/not-found', { resolved: showResolved ? 'all' : 'false', limit: 100 });
      setItems(d?.items || []);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [showResolved]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = async (row) => {
    try {
      await api.del(`/admin/not-found/${row._id}`);
      setItems((xs) => xs.filter((x) => x._id !== row._id));
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <div>
      <PageHeader
        title="404 log"
        subtitle="Broken URLs visitors (and Google) tried to open. Redirect the important ones to the right page."
        action={
          <button onClick={() => setShowResolved((v) => !v)} className={cn('btn-outline px-4 py-2.5', showResolved && 'border-ink')}>
            {showResolved ? 'Hide redirected' : 'Show redirected'}
          </button>
        }
      />
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        {loading ? (
          <div className="flex justify-center py-20 text-neutral-400">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : !items.length ? (
          <EmptyState title="No broken links" text="When someone opens a page that doesn't exist, it will be listed here." />
        ) : (
          <ul className="divide-y divide-neutral-100">
            {items.map((row) => (
              <Row
                key={row._id}
                row={row}
                onRemove={remove}
                onDone={(id) => setItems((xs) => (showResolved ? xs.map((x) => (x._id === id ? { ...x, resolved: true } : x)) : xs.filter((x) => x._id !== id)))}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
