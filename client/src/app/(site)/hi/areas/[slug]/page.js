import { getAreaBySlug } from '@/lib/api';
import { hindiRoute } from '@/components/i18n/hindiRoute';
import { HI } from '@/lib/i18n';

const route = hindiRoute({
  load: getAreaBySlug,
  enPathOf: (d) => `/areas/${d.slug}`,
  crumbsOf: () => [{ name: HI.areas, url: '/areas' }],
  imageOf: (d) => d.image,
  extraOf: (d) =>
    d.nearbyLandmarks?.length ? (
      <div className="rounded-3xl border border-neutral-200 bg-white p-6">
        <p className="font-semibold text-ink">{HI.landmarks}</p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-neutral-600">
          {d.nearbyLandmarks.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        {d.distanceFromShop != null && (
          <p className="mt-4 text-sm text-neutral-500">
            {HI.distance}: {d.distanceFromShop} किमी
          </p>
        )}
      </div>
    ) : null,
});

export const generateMetadata = route.generateMetadata;
export default route.Page;
