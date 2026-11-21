import { notFound } from 'next/navigation';
import { getSettings, getSeoSettings } from '@/lib/api';
import { buildAlternates, buildPageMetadata } from '@/lib/seo';
import { hasHindi, hindiDescription, hindiTitle } from '@/lib/i18n';
import HindiArticle from './HindiArticle';

/**
 * Builds { generateMetadata, Page } for a /hi/... route.
 * @param {(slug) => Promise<object|null>} load   fetches the entity (null if missing)
 * @param {(doc) => string} enPathOf              English URL of the entity
 * @param {(doc) => object[]} [crumbsOf]          Hindi breadcrumbs before the title
 * @param {(doc) => object} [imageOf]
 * @param {(doc) => boolean} [isPublic]           extra visibility rule (e.g. noindex pages)
 */
export function hindiRoute({ load, enPathOf, crumbsOf = () => [], imageOf = () => null, extraOf }) {
  const resolve = async (params) => {
    const { slug } = await params;
    const [doc, settings, seo] = await Promise.all([load(slug), getSettings(), getSeoSettings()]);
    // A Hindi URL only exists when there's a real Hindi translation
    if (!doc || !hasHindi(doc)) return { doc: null, settings, seo };
    return { doc, settings, seo };
  };

  async function generateMetadata({ params }) {
    const { doc, settings, seo } = await resolve(params);
    if (!doc) return {};
    const enPath = enPathOf(doc);
    return buildPageMetadata({
      title: hindiTitle(doc, settings),
      absoluteTitle: true,
      description: hindiDescription(doc, settings),
      image: imageOf(doc),
      canonicalPath: `/hi${enPath}`,
      noindex: doc.seo?.noindex,
      languages: buildAlternates(enPath, `/hi${enPath}`),
      locale: 'hi',
      seoSettings: seo,
      siteSettings: settings,
    });
  }

  async function Page({ params }) {
    const { doc, settings } = await resolve(params);
    if (!doc) notFound();
    return (
      <HindiArticle
        doc={doc}
        settings={settings}
        enPath={enPathOf(doc)}
        crumbs={crumbsOf(doc)}
        image={imageOf(doc)}
        extra={extraOf?.(doc)}
      />
    );
  }

  return { generateMetadata, Page };
}
