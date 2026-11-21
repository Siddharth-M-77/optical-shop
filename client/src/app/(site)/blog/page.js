import Link from 'next/link';
import Image from 'next/image';
import { getBlogs, getBlogCategories, getSettings, getSeoSettings } from '@/lib/api';
import { buildPageMetadata } from '@/lib/seo';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import { formatDate } from '@/lib/utils';
import { Calendar, Clock, User, ArrowRight } from 'lucide-react';

export async function generateMetadata() {
  const [settings, seo] = await Promise.all([getSettings(), getSeoSettings()]);
  return buildPageMetadata({
    title: `Eye Care & Eyewear Blog | ${settings?.shopName || 'Optical Shop'}`,
    description: `Expert optical tips, eye care guides, progressive lens guides, and sunglasses style trends from our team at ${settings?.shopName || 'our store'}.`,
    canonicalPath: '/blog',
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function BlogListingPage({ searchParams }) {
  const params = await searchParams;
  const [blogsData, categories, settings] = await Promise.all([
    getBlogs(params),
    getBlogCategories(),
    getSettings(),
  ]);

  const items = blogsData?.items || [];
  const catList = categories || [];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="mb-8">
          <Breadcrumbs items={[{ name: 'Blog', url: '/blog' }]} />
        </div>

        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-primary uppercase tracking-widest block mb-2">
            Vision & Style Guides
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 mb-3 tracking-tight">
            Eye Care Insights & Trends
          </h1>
          <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
            Read helpful articles on vision health, digital eye strain remedies, lens technologies, and choosing frames for your face shape.
          </p>
        </div>

        {/* Category Filter Pills */}
        {catList.length > 0 && (
          <div className="flex items-center justify-center gap-2 flex-wrap mb-10">
            <Link
              href="/blog"
              className={`text-xs px-4 py-2 rounded-full font-semibold transition-all ${
                !params.category
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-400'
              }`}
            >
              All Articles
            </Link>
            {catList.map((cat) => (
              <Link
                key={cat._id || cat.slug}
                href={`/blog/category/${cat.slug}`}
                className={`text-xs px-4 py-2 rounded-full font-semibold transition-all ${
                  params.category === cat.slug
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:border-neutral-400'
                }`}
              >
                {cat.name} ({cat.postCount || 0})
              </Link>
            ))}
          </div>
        )}

        {/* Post Grid */}
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-neutral-200 p-12 text-center max-w-md mx-auto">
            <h3 className="font-bold text-lg text-neutral-800 mb-2">No articles found</h3>
            <p className="text-sm text-neutral-500 mb-4">
              Check back soon for new eye health guides and optical news!
            </p>
            <Link href="/blog" className="text-primary font-semibold text-xs hover:underline">
              View All Articles &rarr;
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((post) => (
              <article
                key={post._id || post.slug}
                className="bg-white rounded-3xl overflow-hidden border border-neutral-200 shadow-sm hover:shadow-lg transition-all flex flex-col group"
              >
                {/* Cover image */}
                <Link href={`/blog/${post.slug}`} className="relative h-52 w-full bg-neutral-100 block overflow-hidden">
                  {post.coverImage?.url ? (
                    <Image
                      src={post.coverImage.url}
                      alt={post.coverImage.alt || post.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-neutral-400 text-xs font-semibold">
                      Optical Blog
                    </div>
                  )}

                  {post.category?.name && (
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm text-primary text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {post.category.name}
                    </span>
                  )}
                </Link>

                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 text-xs text-neutral-400 mb-3">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                    </span>
                    {post.readingTime && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{post.readingTime} min read</span>
                      </span>
                    )}
                  </div>

                  <h2 className="font-bold text-lg text-neutral-900 group-hover:text-primary transition-colors line-clamp-2 mb-3 leading-snug">
                    <Link href={`/blog/${post.slug}`}>
                      {post.title}
                    </Link>
                  </h2>

                  {post.excerpt && (
                    <p className="text-xs sm:text-sm text-neutral-600 line-clamp-3 mb-6 leading-relaxed">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="mt-auto pt-4 border-t border-neutral-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-neutral-600">
                      By {post.authorName || post.author?.name || 'Optometrist'}
                    </span>
                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary group-hover:translate-x-1 transition-transform"
                    >
                      <span>Read article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
