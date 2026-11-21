import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PageHeader({ title, subtitle, action, back }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back}
        <h1 className="font-heading text-3xl font-normal text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-neutral-500">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function Card({ title, description, children, className }) {
  return (
    <section className={cn('rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6', className)}>
      {title && (
        <div className="mb-5">
          <h2 className="font-sans text-sm font-bold text-ink">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-neutral-500">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function EmptyState({ title, text }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
        <Inbox className="h-5 w-5" />
      </span>
      <p className="mt-4 font-semibold text-ink">{title}</p>
      {text && <p className="mt-1 text-sm text-neutral-500">{text}</p>}
    </div>
  );
}

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  confirmed: 'bg-sky-50 text-sky-700 ring-sky-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-neutral-100 text-neutral-500 ring-neutral-200',
  new: 'bg-amber-50 text-amber-700 ring-amber-200',
  contacted: 'bg-sky-50 text-sky-700 ring-sky-200',
  converted: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  closed: 'bg-neutral-100 text-neutral-500 ring-neutral-200',
  published: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  draft: 'bg-neutral-100 text-neutral-500 ring-neutral-200',
};

export function StatusBadge({ status }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset',
        STATUS_STYLES[status] || 'bg-neutral-100 text-neutral-600 ring-neutral-200'
      )}
    >
      {status}
    </span>
  );
}
