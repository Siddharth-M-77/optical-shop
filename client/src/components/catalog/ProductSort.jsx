'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

const OPTIONS = [
  { value: 'newest', label: 'Newest arrivals' },
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name-asc', label: 'Name: A – Z' },
];

export default function ProductSort() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleSortChange = (e) => {
    const current = new URLSearchParams(searchParams.toString());
    const val = e.target.value;
    if (val && val !== 'newest') current.set('sort', val);
    else current.delete('sort');
    current.delete('page');
    const qs = current.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  return (
    <label className="relative flex items-center gap-3 text-sm">
      <span className="hidden whitespace-nowrap text-neutral-500 sm:inline">Sort by</span>
      <span className="relative">
        <select
          value={searchParams.get('sort') || 'newest'}
          onChange={handleSortChange}
          className="cursor-pointer appearance-none rounded-full border border-neutral-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-ink shadow-soft focus:border-ink focus:outline-none"
        >
          {OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
      </span>
    </label>
  );
}
