import { getBlogBySlug } from '@/lib/api';
import { hindiRoute } from '@/components/i18n/hindiRoute';
import { HI } from '@/lib/i18n';

const route = hindiRoute({
  load: getBlogBySlug,
  enPathOf: (d) => `/blog/${d.slug}`,
  crumbsOf: () => [{ name: HI.blog, url: '/blog' }],
  imageOf: (d) => d.coverImage,
});

export const generateMetadata = route.generateMetadata;
export default route.Page;
