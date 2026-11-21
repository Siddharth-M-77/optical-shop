import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getBlogBySlug, getSettings, getSeoSettings } from '@/lib/api';
import { buildAlternates, buildPageMetadata } from '@/lib/seo';
import { hasHindi } from '@/lib/i18n';
import { generateArticleSchema } from '@/lib/jsonld';
import JsonLd from '@/components/common/JsonLd';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import { formatDate } from '@/lib/utils';
import { Calendar, Clock, User, ArrowLeft, ArrowRight, Share2 } from 'lucide-react';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [post, settings, seo] = await Promise.all([
    getBlogBySlug(slug),
    getSettings(),
    getSeoSettings(),
  ]);

  if (!post) return {};

  return buildPageMetadata({
    title: post.seo?.metaTitle || post.title,
    description: post.seo?.metaDescription || post.excerpt,
    image: post.coverImage,
    canonicalPath: `/blog/${post.slug}`,
    languages: hasHindi(post) ? buildAlternates(`/blog/${post.slug}`, `/hi/blog/${post.slug}`) : undefined,
    seoSettings: seo,
    siteSettings: settings,
  });
}

export default async function BlogDetailPage({ params }) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    getBlogBySlug(slug),
    getSettings(),
  ]);

  if (!post) {
    notFound();
  }

  const articleSchema = generateArticleSchema(post, settings);

  const breadcrumbs = [
    { name: 'Blog', url: '/blog' },
    ...(post.category ? [{ name: post.category.name, url: `/blog/category/${post.category.slug}` }] : []),
    { name: post.title, url: `/blog/${post.slug}` },
  ];

  return (
    <div className="bg-neutral-50 min-h-screen py-10 sm:py-16">
      <JsonLd data={articleSchema} />

      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-8">
          <Breadcrumbs items={breadcrumbs} />
        </div>

        <article className="bg-white rounded-3xl p-6 sm:p-12 border border-neutral-200 shadow-sm mb-12">
          {/* Header metadata */}
          <div className="mb-6">
            {post.category && (
              <Link
                href={`/blog/category/${post.category.slug}`}
                className="text-xs font-bold text-primary uppercase tracking-wider hover:underline block mb-2"
              >
                {post.category.name}
              </Link>
            )}

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-neutral-900 leading-tight mb-4">
              {post.title}
            </h1>
            {hasHindi(post) && (
              <Link href={`/hi/blog/${post.slug}`} hrefLang="hi-IN" lang="hi" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
                हिंदी में पढ़ें →
              </Link>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-neutral-500 pb-6 border-b border-neutral-100">
              <span className="flex items-center gap-1.5 font-medium text-neutral-700">
                <User className="w-4 h-4 text-primary" />
                <span>By {post.authorName || post.author?.name || 'Optometry Specialist'}</span>
              </span>
              <span>&bull;</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(post.publishedAt || post.createdAt)}</span>
              </span>
              {post.readingTime && (
                <>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    <span>{post.readingTime} min read</span>
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Cover Image */}
          {post.coverImage?.url && (
            <div className="relative h-64 sm:h-96 w-full rounded-2xl overflow-hidden mb-8 bg-neutral-100">
              <Image
                src={post.coverImage.url}
                alt={post.coverImage.alt || post.title}
                fill
                sizes="(max-width: 1024px) 100vw, 896px"
                className="object-cover"
                priority
              />
            </div>
          )}

          {/* Excerpt */}
          {post.excerpt && (
            <div className="text-base sm:text-lg font-medium text-neutral-700 leading-relaxed mb-8 italic bg-neutral-50 p-5 rounded-2xl border-l-4 border-primary">
              {post.excerpt}
            </div>
          )}

          {/* Main rich text content */}
          <div
            className="prose prose-neutral sm:prose-lg max-w-none text-neutral-800 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="mt-10 pt-6 border-t border-neutral-100 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-wider mr-1">
                Tags:
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${tag}`}
                  className="text-xs bg-neutral-100 hover:bg-neutral-200 text-neutral-700 px-3 py-1.5 rounded-lg transition-colors capitalize font-medium"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Prev / Next navigation */}
          <div className="mt-10 pt-8 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {post.prev ? (
              <Link
                href={`/blog/${post.prev.slug}`}
                className="p-4 rounded-2xl border border-neutral-200 hover:border-primary transition-colors flex items-center gap-3 text-left"
              >
                <ArrowLeft className="w-5 h-5 text-neutral-400 shrink-0" />
                <div>
                  <span className="text-[11px] text-neutral-400 uppercase font-bold block">Previous Article</span>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 line-clamp-1">{post.prev.title}</span>
                </div>
              </Link>
            ) : <div />}

            {post.next ? (
              <Link
                href={`/blog/${post.next.slug}`}
                className="p-4 rounded-2xl border border-neutral-200 hover:border-primary transition-colors flex items-center justify-between gap-3 text-right"
              >
                <div>
                  <span className="text-[11px] text-neutral-400 uppercase font-bold block">Next Article</span>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-800 line-clamp-1">{post.next.title}</span>
                </div>
                <ArrowRight className="w-5 h-5 text-neutral-400 shrink-0" />
              </Link>
            ) : <div />}
          </div>
        </article>

        {/* Related Posts */}
        {post.related?.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-extrabold text-neutral-900 mb-6">Related Eye Care Articles</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {post.related.map((rel) => (
                <Link
                  key={rel._id || rel.slug}
                  href={`/blog/${rel.slug}`}
                  className="bg-white rounded-2xl p-5 border border-neutral-200 hover:shadow-md transition-all flex flex-col group"
                >
                  <h3 className="font-bold text-sm text-neutral-800 group-hover:text-primary transition-colors line-clamp-2 mb-2">
                    {rel.title}
                  </h3>
                  <span className="text-xs text-neutral-400 mt-auto">
                    {formatDate(rel.publishedAt || rel.createdAt)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
