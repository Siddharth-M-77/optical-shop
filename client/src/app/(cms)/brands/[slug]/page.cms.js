import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getBrandBySlug, getProducts, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ProductCard from '@/components/catalog/ProductCard';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [brand, settings, seo] = await Promise.all([
    getBrandBySlug(slug),
    getSettings(),
    getSeoSettings(),
  ]);

  if (!brand) return {};

  return buildPageMetadata({
    title: brand.seo?.metaTitle || `${brand.name} Eyeglasses & Sunglasses | ${settings?.shopName || 'Optical Shop'}`,
    description: brand.seo?.metaDescription || brand.description || `Browse authentic ${brand.name} frames and sunglasses available at our store.`,
    image: brand.logo,
    canonicalPath: `/brands/${brand.slug}`,
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function BrandDetailPage({ params }) {
  const { slug } = await params;
  const [brand, settings] = await Promise.all([
    getBrandBySlug(slug),
    getSettings(),
  ]);

  if (!brand) {
    notFound();
  }

  const productsData = await getProducts({ brand: slug, limit: 24 });
  const items = productsData?.items || [];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Breadcrumbs
            items={[
              { name: 'Brands', url: '/brands' },
              { name: brand.name, url: `/brands/${brand.slug}` },
            ]}
          />
        </div>

        {/* Brand Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-neutral-200/80 shadow-sm mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-primary uppercase tracking-wider block mb-1">
              Authorized Retailer
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 mb-2">
              {brand.name} Collection
            </h1>
            {brand.description && (
              <p className="text-sm sm:text-base text-neutral-600 max-w-2xl leading-relaxed">
                {brand.description}
              </p>
            )}
          </div>

          <div className="bg-neutral-50 px-6 py-4 rounded-2xl border border-neutral-200 text-center shrink-0">
            <span className="block text-2xl font-extrabold text-neutral-900">{items.length}</span>
            <span className="text-xs text-neutral-500 font-medium">Frames in Store</span>
          </div>
        </div>

        {/* Products */}
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
            <h3 className="font-bold text-lg text-neutral-800 mb-2">No frames currently listed for {brand.name}</h3>
            <p className="text-sm text-neutral-500 mb-6">
              More styles arrive weekly! Visit our store or inquire directly.
            </p>
            <Link href="/products" className="inline-block bg-primary text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow">
              Explore All Eyewear
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {items.map((prod) => (
              <ProductCard key={prod._id || prod.slug} product={prod} settings={settings} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
