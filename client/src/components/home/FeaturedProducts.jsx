import SectionHeader from '@/components/common/SectionHeader';
import ProductCard from '@/components/catalog/ProductCard';

export default function FeaturedProducts({ section, settings }) {
  const items = section?.items || [];
  if (items.length === 0) return null;

  return (
    <section className="border-y border-neutral-200/70 bg-white py-20 sm:py-28">
      <div className="container mx-auto">
        <SectionHeader
          eyebrow="Curated for you"
          title={section?.heading || 'Featured Frames & Sunglasses'}
          subtitle={section?.subheading}
          link="/products"
          linkText="View full catalogue"
        />

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {items.slice(0, 8).map((product) => (
            <ProductCard key={product._id || product.slug} product={product} settings={settings} />
          ))}
        </div>
      </div>
    </section>
  );
}
