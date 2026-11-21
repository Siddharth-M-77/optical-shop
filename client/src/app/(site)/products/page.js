import { getProducts, getProductFilters, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata, facetedSeo } from '@/lib/seo';
import CatalogView from '@/components/catalog/CatalogView';

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  const category = typeof params.category === 'string' ? params.category : '';
  const categoryLabel = category ? category.replace(/-/g, ' ') : '';

  // /products?category=x duplicates the real category page /x → canonical there.
  // A category on /products also counts as one filter for the noindex rule.
  const base = category ? `/${category}` : '/products';
  const { canonicalPath, filterCount } = facetedSeo(base, params);
  const robots = filterCount + (category ? 1 : 0) > 1 ? { index: false, follow: true } : undefined;

  return buildPageMetadata({
    title: categoryLabel ? `${categoryLabel.replace(/\b\w/g, (c) => c.toUpperCase())} – Eyewear Collection` : 'Eyewear Collection & Frames',
    description: `Browse our full collection of prescription eyeglasses, sunglasses, blue cut lenses, and frames in ${settings?.address?.city || 'store'}.`,
    canonicalPath,
    robots,
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const [productsData, filtersData, settings] = await Promise.all([
    getProducts(params),
    getProductFilters(params.category),
    getSettings(),
  ]);

  const categoryLabel = params.category ? String(params.category).replace(/-/g, ' ') : '';

  return (
    <CatalogView
      basePath="/products"
      params={params}
      title={categoryLabel ? `${categoryLabel} eyewear` : 'All eyewear & frames'}
      description={`Prescription frames, sunglasses and lenses from the world's best labels — try them on in our ${
        settings?.address?.area || ''
      } store.`.replace('  ', ' ')}
      breadcrumbs={[
        { name: 'Products', url: '/products' },
        ...(params.category ? [{ name: categoryLabel, url: `/products?category=${params.category}` }] : []),
      ]}
      productsData={productsData}
      filtersData={filtersData}
      settings={settings}
    />
  );
}
