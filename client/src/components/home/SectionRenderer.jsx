import { Fragment } from 'react';
import HeroSection from './HeroSection';
import USPSection from './USPSection';
import FeaturedCategories from './FeaturedCategories';
import FeaturedProducts from './FeaturedProducts';
import ServicesSection from './ServicesSection';
import BrandsSection from './BrandsSection';
import OffersBanner from './OffersBanner';
import TestimonialsSection from './TestimonialsSection';
import StatsSection from './StatsSection';
import FAQSection from './FAQSection';
import GoogleReviewCTA from './GoogleReviewCTA';
import CTASection from './CTASection';

const SECTION_COMPONENTS = {
  hero: HeroSection,
  usp: USPSection,
  featuredCategories: FeaturedCategories,
  featuredProducts: FeaturedProducts,
  services: ServicesSection,
  brands: BrandsSection,
  offers: OffersBanner,
  testimonials: TestimonialsSection,
  stats: StatsSection,
  faq: FAQSection,
  googleReview: GoogleReviewCTA,
  cta: CTASection,
};

/**
 * Renders the admin-configured homepage sections in order.
 * `inject` places an extra node before the first section of the given type
 * (falls back to the end when that section isn't present).
 */
export default function SectionRenderer({ sections = [], settings, inject }) {
  if (!sections || sections.length === 0) return inject?.node || null;

  let injected = false;
  const out = [];
  sections.forEach((section) => {
    const Component = SECTION_COMPONENTS[section.type];
    if (!Component) return;
    if (inject && !injected && section.type === inject.before) {
      out.push(<Fragment key="__inject">{inject.node}</Fragment>);
      injected = true;
    }
    out.push(<Component key={section._id || section.type} section={section} settings={settings} />);
  });
  if (inject && !injected) out.push(<Fragment key="__inject">{inject.node}</Fragment>);
  return <>{out}</>;
}
