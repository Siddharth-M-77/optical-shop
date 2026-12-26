import { siteConfig } from './site-config';

/** schema.org Optician for the home page. Never add ratings or reviews here. */
export function opticianSchema() {
  const { url, address, geo, hours } = siteConfig;
  return {
    '@context': 'https://schema.org',
    '@type': 'Optician',
    '@id': `${url}/#shop`,
    name: siteConfig.name,
    alternateName: siteConfig.nameHi,
    url,
    logo: `${url}${siteConfig.logoPath}`,
    image: `${url}${siteConfig.ogImage.path}`,
    telephone: siteConfig.phone.e164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      addressLocality: address.locality,
      addressRegion: address.region,
      postalCode: address.postalCode,
      addressCountry: address.countryCode,
    },
    geo: { '@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude },
    areaServed: [
      { '@type': 'City', name: `${siteConfig.nearbyTown}, ${address.region}` },
      { '@type': 'AdministrativeArea', name: `${siteConfig.district}, ${address.region}` },
    ],
    hasMap: siteConfig.maps.place,
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: hours.days.map((day) => `https://schema.org/${day}`),
      opens: hours.opens,
      closes: hours.closes,
    },
    paymentAccepted: siteConfig.payments.join(', '),
  };
}
