import Link from 'next/link';
import JsonLd from './JsonLd';
import { generateBreadcrumbSchema } from '@/lib/jsonld';

export default function Breadcrumbs({ items = [], homeLabel = 'Home' }) {
  if (!items || items.length === 0) return null;

  const allItems = [{ name: homeLabel, url: '/' }, ...items];
  const schema = generateBreadcrumbSchema(allItems);

  return (
    <>
      <JsonLd data={schema} />
      <nav aria-label="Breadcrumb" className="text-xs text-neutral-500">
        <ol className="flex flex-wrap items-center gap-2">
          {allItems.map((item, index) => {
            const isLast = index === allItems.length - 1;
            return (
              <li key={item.url + index} className="flex items-center gap-2">
                {isLast ? (
                  <span className="line-clamp-1 max-w-[220px] font-medium capitalize text-ink sm:max-w-xs" aria-current="page">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.url} className="line-clamp-1 max-w-[160px] capitalize transition-colors hover:text-ink">
                    {item.name}
                  </Link>
                )}
                {!isLast && <span className="text-neutral-300">/</span>}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
