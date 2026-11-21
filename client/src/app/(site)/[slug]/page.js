import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getCategoryBySlug,
  getPageBySlug,
  getProducts,
  getProductFilters,
  getSettings,
  getSeoSettings,
} from '@/lib/api';
import { buildAlternates, buildPageMetadata, facetedSeo } from '@/lib/seo';
import { hasHindi } from '@/lib/i18n';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import CatalogView from '@/components/catalog/CatalogView';

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const qParams = (await searchParams) || {};
  const [category, cmsPage, settings, seo] = await Promise.all([
    getCategoryBySlug(slug),
    getPageBySlug(slug),
    getSettings(),
    getSeoSettings(),
  ]);

  if (category) {
    return buildPageMetadata({
      title: category.seo?.metaTitle || `${category.name} in ${settings?.address?.city || 'Store'}`,
      description: category.seo?.metaDescription || category.shortDescription || category.description,
      image: category.image,
      // Filters/sort → canonical to the category; ?page=N → self; 2+ filters → noindex,follow
      ...(() => {
        const f = facetedSeo(`/${category.slug}`, qParams);
        return { canonicalPath: f.canonicalPath, robots: category.seo?.noindex ? { index: false, follow: true } : f.robots };
      })(),
      languages: hasHindi(category) ? buildAlternates(`/${category.slug}`, `/hi/${category.slug}`) : undefined,
      seoSettings: seo,
      siteSettings: settings,
    });
  }

  if (cmsPage) {
    return buildPageMetadata({
      title: cmsPage.seo?.metaTitle || cmsPage.title,
      description: cmsPage.seo?.metaDescription || cmsPage.excerpt,
      image: cmsPage.seo?.ogImage,
      canonicalPath: `/${cmsPage.slug}`,
      languages: hasHindi(cmsPage) ? buildAlternates(`/${cmsPage.slug}`, `/hi/${cmsPage.slug}`) : undefined,
      noindex: cmsPage.seo?.noindex || false,
      seoSettings: seo,
      siteSettings: settings,
    });
  }

  return {};
}

export default async function DynamicSlugPage({ params, searchParams }) {
  const { slug } = await params;
  const qParams = await searchParams;

  const [category, cmsPage, settings] = await Promise.all([
    getCategoryBySlug(slug),
    getPageBySlug(slug),
    getSettings(),
  ]);

  // Case 1: Category page
  if (category) {
    const [productsData, filtersData] = await Promise.all([
      getProducts({ ...qParams, category: slug }),
      getProductFilters(slug),
    ]);

    const breadcrumbs = [
      { name: 'Products', url: '/products' },
      ...(category.ancestors || []).map((a) => ({ name: a.name, url: `/${a.slug}` })),
      { name: category.name, url: `/${category.slug}` },
    ];

    return (
      <CatalogView
        basePath={`/${category.slug}`}
        params={qParams}
        eyebrow="Collection"
        title={category.name}
        description={category.shortDescription}
        image={category.image}
        breadcrumbs={breadcrumbs}
        subcategories={category.children || []}
        productsData={productsData}
        filtersData={filtersData}
        settings={settings}
      />
    );
  }

  // Case 2: CMS page
  if (cmsPage) {
    return (
      <div>
        <section className="border-b border-neutral-200/70 bg-white">
          <div className="container mx-auto max-w-3xl py-12 sm:py-16">
            <Breadcrumbs items={[{ name: cmsPage.title, url: `/${cmsPage.slug}` }]} />
            <h1 className="mt-8 text-balance font-heading text-4xl font-light leading-tight text-ink sm:text-5xl">
              {cmsPage.title}
            </h1>
            {hasHindi(cmsPage) && (
              <Link href={`/hi/${cmsPage.slug}`} hrefLang="hi-IN" lang="hi" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
                हिंदी में पढ़ें →
              </Link>
            )}
          </div>
        </section>
        <div className="container mx-auto max-w-3xl py-12 sm:py-16">
          <article
            className="prose prose-neutral max-w-none prose-headings:font-heading prose-headings:font-normal prose-a:text-primary"
            dangerouslySetInnerHTML={{ __html: cmsPage.content }}
          />
        </div>
      </div>
    );
  }

  // Neither category nor CMS page
  notFound();
}
