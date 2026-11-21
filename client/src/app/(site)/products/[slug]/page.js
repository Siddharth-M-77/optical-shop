import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProductBySlug, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import { generateProductSchema } from '@/lib/jsonld';
import JsonLd from '@/components/common/JsonLd';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import ProductGallery from '@/components/catalog/ProductGallery';
import ProductCard from '@/components/catalog/ProductCard';
import WhatsAppButton from '@/components/catalog/WhatsAppButton';
import { formatPrice } from '@/lib/utils';
import { Calendar, ShieldCheck, CheckCircle2, Wrench, RefreshCw } from 'lucide-react';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [product, settings, seo] = await Promise.all([
    getProductBySlug(slug),
    getSettings(),
    getSeoSettings(),
  ]);

  if (!product) return {};

  return buildPageMetadata({
    title: product.seo?.metaTitle || `${product.name} | ${product.brand?.name || 'Eyewear'}`,
    description: product.seo?.metaDescription || product.description?.replace(/<[^>]+>/g, '').slice(0, 160),
    image: product.images?.[0],
    canonicalPath: `/products/${product.slug}`,
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getSettings(),
  ]);

  if (!product) {
    notFound();
  }

  const productSchema = generateProductSchema(product, settings);

  const discount =
    product.salePrice && product.price > product.salePrice
      ? Math.round(((product.price - product.salePrice) / product.price) * 100)
      : 0;

  const breadcrumbsList = [
    { name: 'Products', url: '/products' },
    ...(product.breadcrumb || []).map((b) => ({ name: b.name, url: `/${b.slug}` })),
    { name: product.name, url: `/products/${product.slug}` },
  ];

  // Enum values like "full-rim" → "full rim" (only for enums; free text such as "44-16-125 mm" stays intact)
  const prettify = (v) => String(v).replace(/-/g, ' ');

  // size is { label, lensWidth, bridgeWidth, templeLength } → "extra small · 44-16-125 mm"
  const formatSize = (size) => {
    if (!size || typeof size !== 'object') return size ? prettify(size) : null;
    const dims = [size.lensWidth, size.bridgeWidth, size.templeLength].filter(Boolean);
    const parts = [size.label && prettify(size.label), dims.length && `${dims.join('-')} mm`].filter(Boolean);
    return parts.join(' · ') || null;
  };

  // specifications is [{ key, value }] (older data may be a plain object)
  const extraSpecs = Array.isArray(product.specifications)
    ? product.specifications.map((s) => [s?.key, s?.value])
    : Object.entries(product.specifications || {});

  const baseSpecs = [
    ['Gender', product.gender && prettify(product.gender)],
    ['Frame type', product.frameType && prettify(product.frameType)],
    ['Frame shape', product.frameShape && prettify(product.frameShape)],
    ['Material', product.frameMaterial && prettify(product.frameMaterial)],
    ['Frame size', formatSize(product.size)],
  ];
  // Skip extra specs that repeat a base row (e.g. "Frame Material", "Frame Shape") or the brand shown above
  const seen = new Set(['gender', 'frame type', 'frame shape', 'frame material', 'material', 'brand']);
  const specs = [
    ...baseSpecs,
    ...extraSpecs
      .filter(([k]) => k && !seen.has(String(k).toLowerCase()))
      // Size is already shown from the structured field
      .filter(([k]) => !(formatSize(product.size) && /^(frame )?size\b/i.test(String(k))))
      .map(([k, v]) => [k, v]),
  ]
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]);

  const perks = [
    { icon: ShieldCheck, title: 'Genuine brands', text: 'Original branded frames' },
    { icon: CheckCircle2, title: 'Brand warranty', text: 'As per manufacturer' },
    { icon: Wrench, title: 'Free fitting', text: 'Frame adjustment in store' },
    { icon: RefreshCw, title: 'Lens replacement', text: 'Quick & hassle-free' },
  ];

  return (
    <div>
      <JsonLd data={productSchema} />

      <div className="container mx-auto py-8 sm:py-12">
        <Breadcrumbs items={breadcrumbsList} />

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Gallery */}
          <div className="lg:col-span-7">
            <div className="lg:sticky lg:top-24">
              <ProductGallery images={product.images || []} productName={product.name} />
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col lg:col-span-5">
            <div className="flex items-center justify-between gap-4">
              {product.brand ? (
                <Link
                  href={`/brands/${product.brand.slug}`}
                  className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 hover:text-ink"
                >
                  {product.brand.name}
                </Link>
              ) : (
                <span />
              )}
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                  product.inStock ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${product.inStock ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
                {product.inStock ? 'In stock at our store' : 'Available on request'}
              </span>
            </div>

            <h1 className="mt-4 text-balance font-heading text-4xl font-light leading-[1.08] text-ink sm:text-5xl">
              {product.name}
            </h1>
            {product.sku && <p className="mt-3 text-xs text-neutral-400">SKU · {product.sku}</p>}

            <div className="mt-8 flex flex-wrap items-baseline gap-3 border-b border-neutral-200/70 pb-8">
              <span className="font-heading text-4xl text-ink">{formatPrice(product.salePrice || product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="text-lg text-neutral-400 line-through">{formatPrice(product.price)}</span>
                  <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-gold-200">Save {discount}%</span>
                </>
              )}
              <span className="w-full text-xs text-neutral-500">Inclusive of all taxes · Lenses priced separately</span>
            </div>

            {product.colorVariants?.length > 0 && (
              <div className="border-b border-neutral-200/70 py-8">
                <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  Colours · {product.colorVariants.length}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colorVariants.map((variant, i) => (
                    <span
                      key={i}
                      className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1.5 pl-1.5 pr-4 text-sm text-ink"
                    >
                      <span
                        className="h-6 w-6 rounded-full ring-1 ring-black/10"
                        style={{ backgroundColor: variant.hex || '#333' }}
                      />
                      {variant.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 py-8">
              <WhatsAppButton product={product} settings={settings} />
              <Link href="/book-appointment" className="btn-outline w-full py-3.5">
                <Calendar className="h-4 w-4" />
                Book a free eye test & try it on
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {perks.map(({ icon: Icon, title, text }) => (
                <div key={title} className="flex items-start gap-3 rounded-2xl border border-neutral-200/70 bg-white p-4">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" />
                  <div>
                    <p className="text-sm font-semibold text-ink">{title}</p>
                    <p className="text-xs text-neutral-500">{text}</p>
                  </div>
                </div>
              ))}
            </div>

            {product.description && (
              <div className="mt-10">
                <h2 className="mb-3 font-heading text-xl text-ink">About this frame</h2>
                <div
                  className="prose prose-sm prose-neutral max-w-none leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              </div>
            )}

            {specs.length > 0 && (
              <div className="mt-10">
                <h2 className="mb-3 font-heading text-xl text-ink">Specifications</h2>
                <dl className="divide-y divide-neutral-200/70 border-y border-neutral-200/70 text-sm">
                  {specs.map(([key, val]) => (
                    <div key={key} className="flex justify-between gap-4 py-3">
                      <dt className="capitalize text-neutral-500">{key}</dt>
                      <dd className="text-right font-medium text-ink first-letter:uppercase">{val}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>

      {product.related?.length > 0 && (
        <section className="mt-12 border-t border-neutral-200/70 bg-white py-20">
          <div className="container mx-auto">
            <p className="eyebrow mb-4">Complete the look</p>
            <h2 className="section-title mb-12">You may also like</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-4">
              {product.related.slice(0, 4).map((rel) => (
                <ProductCard key={rel._id || rel.slug} product={rel} settings={settings} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
