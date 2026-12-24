import Link from 'next/link';
import JsonLd from './JsonLd';
import { generateBreadcrumbSchema } from '@/lib/jsonld';

type Crumb = { name: string; url: string };

export default function Breadcrumbs({ items = [], homeLabel = 'Home' }: { items?: Crumb[]; homeLabel?: string }) {
  if (items.length === 0) return null;
  const allItems = [{ name: homeLabel, url: '/' }, ...items];

  return (
    <>
      <JsonLd data={generateBreadcrumbSchema(allItems)} />
      <nav aria-label="Breadcrumb" className="text-sm text-neutral-600">
        <ol className="flex flex-wrap items-center gap-2">
          {allItems.map((item, index) => {
            const isLast = index === allItems.length - 1;
            return (
              <li key={item.url} className="flex items-center gap-2">
                {isLast ? (
                  <span className="line-clamp-1 max-w-[220px] font-medium text-ink sm:max-w-xs" aria-current="page">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.url} className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-ink hover:underline">
                    {item.name}
                  </Link>
                )}
                {!isLast && <span className="text-neutral-400" aria-hidden="true">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
