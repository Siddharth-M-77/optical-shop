'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { X, SlidersHorizontal, RotateCcw, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * The API returns facets as { value, count } (brands also carry a `label`).
 * Older payloads were plain strings — normalise both shapes.
 */
const normalise = (arr = []) =>
  arr
    .map((o) => (typeof o === 'string' ? { value: o, label: o } : { ...o, label: o.label || o.value }))
    .filter((o) => o.value);

const prettify = (s = '') => String(s).replace(/-/g, ' ');

const FILTER_KEYS = ['brand', 'gender', 'frameShape', 'frameMaterial', 'frameType', 'minPrice', 'maxPrice'];

function Group({ title, children }) {
  return (
    <div className="border-b border-neutral-200/70 py-5 first:pt-0 last:border-0">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">{title}</p>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-all',
        active
          ? 'border-ink bg-ink text-white'
          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
      )}
    >
      {children}
      {count != null && <span className={cn('text-[10px]', active ? 'text-white/60' : 'text-neutral-400')}>{count}</span>}
    </button>
  );
}

export default function ProductFilters({ filterOptions = {} }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const updateFilter = (key, value) => {
    const current = new URLSearchParams(searchParams.toString());
    if (value) current.set(key, value);
    else current.delete(key);
    current.delete('page');
    const qs = current.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearAll = () => {
    const current = new URLSearchParams(searchParams.toString());
    FILTER_KEYS.forEach((k) => current.delete(k));
    current.delete('page');
    const qs = current.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const activeCount = FILTER_KEYS.filter((k) => searchParams.has(k)).length;

  const brands = normalise(filterOptions.brands);
  const genders = normalise(filterOptions.genders);
  const shapes = normalise(filterOptions.frameShapes);
  const materials = normalise(filterOptions.frameMaterials);
  const types = normalise(filterOptions.frameTypes);
  const price = filterOptions.price;

  const chipGroup = (title, key, options) =>
    options.length > 0 && (
      <Group title={title}>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => {
            const active = searchParams.get(key) === o.value;
            return (
              <Chip key={o.value} active={active} count={o.count} onClick={() => updateFilter(key, active ? '' : o.value)}>
                {prettify(o.label)}
              </Chip>
            );
          })}
        </div>
      </Group>
    );

  const content = (
    <div>
      {chipGroup('Gender', 'gender', genders)}

      {brands.length > 0 && (
        <Group title="Brand">
          <div className="no-scrollbar -mx-2 max-h-56 space-y-0.5 overflow-y-auto">
            {brands.map((b) => {
              const active = searchParams.get('brand') === b.value;
              return (
                <button
                  key={b.value}
                  type="button"
                  onClick={() => updateFilter('brand', active ? '' : b.value)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-xl px-2 py-2 text-left text-sm transition-colors',
                    active ? 'font-semibold text-ink' : 'text-neutral-600 hover:bg-neutral-100'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'flex h-4 w-4 items-center justify-center rounded-[5px] border transition-colors',
                        active ? 'border-ink bg-ink text-white' : 'border-neutral-300 bg-white'
                      )}
                    >
                      {active && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    {b.label}
                  </span>
                  {b.count != null && <span className="text-xs text-neutral-400">{b.count}</span>}
                </button>
              );
            })}
          </div>
        </Group>
      )}

      {chipGroup('Frame shape', 'frameShape', shapes)}
      {chipGroup('Frame type', 'frameType', types)}
      {chipGroup('Material', 'frameMaterial', materials)}

      <Group title="Price (₹)">
        <div className="grid grid-cols-2 gap-2">
          <input
            key={`min-${searchParams.get('minPrice') || ''}`}
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={price?.min != null ? `Min ${price.min}` : 'Min'}
            defaultValue={searchParams.get('minPrice') || ''}
            onBlur={(e) => e.target.value !== (searchParams.get('minPrice') || '') && updateFilter('minPrice', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="input px-3 py-2.5 text-xs"
            aria-label="Minimum price"
          />
          <input
            key={`max-${searchParams.get('maxPrice') || ''}`}
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={price?.max != null ? `Max ${price.max}` : 'Max'}
            defaultValue={searchParams.get('maxPrice') || ''}
            onBlur={(e) => e.target.value !== (searchParams.get('maxPrice') || '') && updateFilter('maxPrice', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
            className="input px-3 py-2.5 text-xs"
            aria-label="Maximum price"
          />
        </div>
      </Group>
    </div>
  );

  const header = (
    <div className="mb-5 flex items-center justify-between">
      <h2 className="flex items-center gap-2 font-sans text-sm font-bold text-ink">
        <SlidersHorizontal className="h-4 w-4" /> Refine
        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-300 px-1.5 text-[10px] text-ink">
            {activeCount}
          </span>
        )}
      </h2>
      {activeCount > 0 && (
        <button onClick={clearAll} className="flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-ink">
          <RotateCcw className="h-3 w-3" /> Clear
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-24 hidden w-72 shrink-0 self-start rounded-3xl border border-neutral-200/70 bg-white p-6 shadow-soft lg:block">
        {header}
        {content}
      </aside>

      {/* Mobile trigger */}
      <div className="lg:hidden">
        <button onClick={() => setMobileOpen(true)} className="btn-outline w-full">
          <SlidersHorizontal className="h-4 w-4" />
          Filters {activeCount > 0 && `(${activeCount})`}
        </button>
      </div>

      {/* Mobile drawer */}
      <div className={cn('fixed inset-0 z-50 lg:hidden', mobileOpen ? 'pointer-events-auto' : 'pointer-events-none')}>
        <div
          onClick={() => setMobileOpen(false)}
          className={cn('absolute inset-0 bg-ink/40 backdrop-blur-sm transition-opacity duration-500', mobileOpen ? 'opacity-100' : 'opacity-0')}
        />
        <div
          className={cn(
            'absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-[2rem] bg-cream shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)]',
            mobileOpen ? 'translate-y-0' : 'translate-y-full'
          )}
        >
          <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-neutral-300" />
          <div className="flex items-center justify-between px-6 pt-4">
            <span className="font-heading text-xl">Filters</span>
            <button
              onClick={() => setMobileOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white"
              aria-label="Close filters"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-5">
            {header}
            {content}
          </div>
          <div className="border-t border-neutral-200/70 p-4">
            <button onClick={() => setMobileOpen(false)} className="btn-primary w-full">
              Show results
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
