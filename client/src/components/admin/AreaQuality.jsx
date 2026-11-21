'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '@/lib/admin-api';
import { cn } from '@/lib/utils';

/** Live content-quality check for area pages (word count + similarity to other areas). */
export default function AreaQuality({ form, id }) {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const t = setTimeout(async () => {
      setBusy(true);
      try {
        setResult(await api.post('/admin/areas/analyse', { name: form.name || '', uniqueContent: form.uniqueContent || '', excludeId: id }));
      } catch {
        /* non-blocking */
      } finally {
        setBusy(false);
      }
    }, 700);
    return () => clearTimeout(t);
  }, [form.name, form.uniqueContent, id]);

  if (!result) return null;
  const ok = !result.warnings?.length;
  const pct = Math.round((result.mostSimilar?.score || 0) * 100);

  return (
    <div className={cn('sticky top-2 z-20 mb-4 rounded-2xl border p-4 shadow-soft', ok ? 'border-emerald-200 bg-emerald-50' : 'border-amber-300 bg-amber-50')}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span className="flex items-center gap-2 font-semibold">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 text-amber-600" />}
          Content quality
        </span>
        <span className={result.tooShort ? 'text-red-600' : 'text-emerald-700'}>
          <b>{result.wordCount}</b> / 300 words
        </span>
        <span className={result.tooSimilar ? 'text-red-600' : 'text-emerald-700'}>
          <b>{pct}%</b> similar{result.mostSimilar?.name ? ` to “${result.mostSimilar.name}”` : ''} (max 50%)
        </span>
      </div>
      {!ok && (
        <ul className="mt-2 list-disc space-y-0.5 pl-6 text-xs text-amber-800">
          {result.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
