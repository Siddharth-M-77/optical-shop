import { getServiceBySlug } from '@/lib/api';
import { hindiRoute } from '@/components/i18n/hindiRoute';
import { HI } from '@/lib/i18n';

const route = hindiRoute({
  load: getServiceBySlug,
  enPathOf: (d) => `/services/${d.slug}`,
  crumbsOf: () => [{ name: HI.services, url: '/services' }],
  imageOf: (d) => d.image,
});

export const generateMetadata = route.generateMetadata;
export default route.Page;
