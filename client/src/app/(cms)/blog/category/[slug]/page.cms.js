import { notFound } from 'next/navigation';
import { getBlogCategoryBySlug, getBlogs, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import BlogListingPage from '@/app/(cms)/blog/page.cms';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [category, settings, seo] = await Promise.all([
    getBlogCategoryBySlug(slug),
    getSettings(),
    getSeoSettings(),
  ]);

  if (!category) return {};

  return buildPageMetadata({
    title: `${category.name} Articles | ${settings?.shopName || 'Optical Shop'}`,
    description: category.description || `Browse articles in ${category.name}`,
    canonicalPath: `/blog/category/${category.slug}`,
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function BlogCategoryPage({ params }) {
  const { slug } = await params;
  const category = await getBlogCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  // Pass category to BlogListingPage
  return <BlogListingPage searchParams={Promise.resolve({ category: slug })} />;
}
