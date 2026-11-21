import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ProductCard from '@/components/catalog/ProductCard';
import ProductFilters from '@/components/catalog/ProductFilters';
import ProductSort from '@/components/catalog/ProductSort';
import { cn } from '@/lib/utils';

/** Compact page list: 1 … 4 5 6 … 12 */
function pageList(current, total) {
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push('…' + p);
    out.push(p);
  });
  return out;
}

/**
 * Shared catalogue layout for /products and category pages.
 */
export default function CatalogView({
  basePath,
  params = {},
  title,
  description,
  image,
  eyebrow = 'The collection',
  breadcrumbs = [],
  productsData,
  filtersData,
  settings,
  subcategories = [],
}) {
  const items = productsData?.items || [];
  const pagination = productsData?.pagination || { page: 1, totalPages: 1, total: 0 };
  const currentPage = Number(params.page) || 1;
  const totalPages = pagination.totalPages || 1;

  const makePageUrl = (page) => {
    const q = new URLSearchParams(params);
    if (page > 1) q.set('page', page);
    else q.delete('page');
    const qs = q.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div>
      {/* Header band */}
      <section className="relative overflow-hidden border-b border-neutral-200/70 bg-white">
        {image?.url && (
          <div className="absolute inset-y-0 right-0 hidden w-1/2 md:block">
            <Image src={image.url} alt="" fill sizes="50vw" className="object-cover" priority />
            <div className="absolute inset-0 bg-gradient-to-r from-white via-white/70 to-transparent" />
          </div>
        )}
        <div className="container relative mx-auto py-10 sm:py-16">
          <Breadcrumbs items={breadcrumbs} />
          <div className="mt-8 max-w-2xl">
            <p className="eyebrow mb-4">{eyebrow}</p>
            <h1 className="text-balance font-heading text-4xl font-light capitalize leading-[1.05] text-ink sm:text-6xl">
              {title}
            </h1>
            {description && <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-500">{description}</p>}
          </div>

          {subcategories.length > 0 && (
            <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto">
              {subcategories.map((sub) => (
                <Link
                  key={sub._id || sub.slug}
                  href={`/${sub.slug}`}
                  className="shrink-0 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-all hover:border-ink hover:text-ink"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="container mx-auto py-10 sm:py-14">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
          <Suspense fallback={<div className="hidden w-72 shrink-0 lg:block" />}>
            <ProductFilters filterOptions={filtersData || {}} />
          </Suspense>

          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-8 flex items-center justify-between gap-4">
              <p className="text-sm text-neutral-500">
                <span className="font-semibold text-ink">{pagination.total}</span>{' '}
                {pagination.total === 1 ? 'style' : 'styles'}
                {totalPages > 1 && (
                  <span className="hidden sm:inline">
                    {' '}
                    · page {currentPage} of {totalPages}
                  </span>
                )}
              </p>
              <Suspense fallback={null}>
                <ProductSort />
              </Suspense>
            </div>

            {items.length === 0 ? (
              <div className="card flex flex-col items-center px-6 py-20 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream text-neutral-400">
                  <SearchX className="h-6 w-6" />
                </span>
                <h2 className="mt-6 font-heading text-2xl text-ink">Nothing matches — yet</h2>
                <p className="mt-2 max-w-sm text-sm text-neutral-500">
                  Try removing a filter or two. Our store also carries many styles not listed online.
                </p>
                <Link href={basePath} className="btn-primary mt-8">
                  Clear filters
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3">
                {items.map((product) => (
                  <ProductCard key={product._id || product.slug} product={product} settings={settings} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav className="mt-16 flex items-center justify-center gap-2" aria-label="Pagination">
                {currentPage > 1 && (
                  <Link
                    href={makePageUrl(currentPage - 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-ink transition-colors hover:border-ink"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Link>
                )}
                {pageList(currentPage, totalPages).map((pg) =>
                  typeof pg === 'string' ? (
                    <span key={pg} className="px-1 text-neutral-400">
                      …
                    </span>
                  ) : (
                    <Link
                      key={pg}
                      href={makePageUrl(pg)}
                      aria-current={pg === currentPage ? 'page' : undefined}
                      className={cn(
                        'flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold transition-all',
                        pg === currentPage ? 'bg-ink text-white' : 'text-neutral-600 hover:bg-white hover:text-ink'
                      )}
                    >
                      {pg}
                    </Link>
                  )
                )}
                {currentPage < totalPages && (
                  <Link
                    href={makePageUrl(currentPage + 1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-ink transition-colors hover:border-ink"
                    aria-label="Next page"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
