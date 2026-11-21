import Link from 'next/link';
import { getCategoryBySlug, getPageBySlug } from '@/lib/api';
import { hindiRoute } from '@/components/i18n/hindiRoute';
import { HI } from '@/lib/i18n';

// "/hi/:slug" → a category or a CMS page (same flat URL space as English)
const load = async (slug) => {
  const [category, page] = await Promise.all([getCategoryBySlug(slug), getPageBySlug(slug)]);
  if (category) return { ...category, __type: 'category' };
  if (page) return { ...page, __type: 'page' };
  return null;
};

const route = hindiRoute({
  load,
  enPathOf: (d) => `/${d.slug}`,
  imageOf: (d) => d.image || d.coverImage,
  extraOf: (d) =>
    d.__type === 'category' ? (
      <Link href={`/${d.slug}`} className="btn-primary self-start">
        {HI.viewProducts} →
      </Link>
    ) : null,
});

export const generateMetadata = route.generateMetadata;
export default route.Page;
