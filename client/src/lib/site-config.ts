/**
 * Single source of truth for the domain, shop details, navigation and services.
 * Components must read these values from here and never hardcode them.
 */

/**
 * Public CMS pages (catalogue, blog, booking...) need the Express backend and are off by default.
 * See "Optional CMS" in the README before turning them on.
 */
export const cmsEnabled = process.env.NEXT_PUBLIC_ENABLE_CMS === 'true';

const address = {
  street: 'Banjariya Road, Baghauli',
  locality: 'Balushasan',
  region: 'Uttar Pradesh',
  postalCode: '272175',
  country: 'India',
  countryCode: 'IN',
} as const;

export const siteConfig = {
  /** Canonical origin: no www, no trailing slash. */
  url: 'https://maddheshiyachasmaghar.store',
  name: 'Maddheshiya Chasma Ghar',
  nameHi: 'मद्धेशिया चश्मा घर',
  category: 'Optician',
  village: 'Baghauli',
  nearbyTown: 'Khalilabad',
  district: 'Sant Kabir Nagar',
  address: {
    ...address,
    full: `${address.street}, ${address.locality}, ${address.region} ${address.postalCode}, ${address.country}`,
  },
  phone: {
    display: '+91 88588 69715',
    e164: '+918858869715',
    href: 'tel:+918858869715',
  },
  whatsappUrl: 'https://wa.me/918858869715',
  hours: {
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '10:00',
    closes: '21:00',
    label: 'Har din, 10:00 se 21:00',
    note: 'Subah 10 baje se raat 9 baje tak',
  },
  geo: { latitude: 26.8344863, longitude: 83.06477 },
  maps: {
    place: 'https://www.google.com/maps/search/?api=1&query=Maddheshiya+Chasma+Ghar+Baghauli',
    // The place ID pins the shop's own listing. With bare coordinates, Google labels the
    // destination with a neighbouring shop.
    directions: 'https://www.google.com/maps/dir/?api=1&destination=Maddheshiya+Chasma+Ghar&destination_place_id=ChIJcSNjSjQvkTkRnpYE11fuhbg',
    embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1800!2d83.06446677932595!3d26.83450119999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39912f344a632371%3A0xb885ee57d704969e!2sMaddheshiya%20Chasma%20Ghar!5e0!3m2!1sen!2sin!4v1798107147521!5m2!1sen!2sin',
  },
  payments: ['Credit card', 'Debit card', 'Google Pay'],
  parking: 'Free street parking',
  priceNote: 'Call or WhatsApp for price',
  /** Square 2048 px logo, also usable for the Google and WhatsApp business profiles. */
  logoPath: '/logo.png',
  ogImage: { path: '/og-image.png', width: 1200, height: 630 },
  /** Update when page content changes; used as lastmod in sitemap.xml. */
  contentUpdated: '2026-12-24',
} as const;

export type NavItem = { href: string; label: string };

/** Every indexable core page, in menu order. Also drives sitemap.xml. */
export const navigation: readonly NavItem[] = [
  { href: '/', label: 'Home' },
  { href: '/frames', label: 'Frames' },
  { href: '/lenses', label: 'Lenses' },
  { href: '/eye-test', label: 'Eye Test' },
  { href: '/repair', label: 'Repair' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export type ServiceKey = 'eye-test' | 'frames' | 'lenses' | 'repair' | 'delivery';

export const services: readonly {
  key: ServiceKey;
  title: string;
  text: string;
  href: string;
  linkText: string;
}[] = [
  {
    key: 'eye-test',
    title: 'Eye test',
    text: 'Aane se pehle jaan lein ki kya saath laana hai aur time ke liye dukaan se kaise poochhna hai.',
    href: '/eye-test',
    linkText: 'Eye test ki taiyari',
  },
  {
    key: 'frames',
    title: 'Naye frames',
    text: 'Face shape, roz ke kaam aur comfort ke hisaab se apne liye sahi frame chunein.',
    href: '/frames',
    linkText: 'Frame chunne ki guide',
  },
  {
    key: 'lenses',
    title: 'Lenses',
    text: 'Single vision, bifocal, progressive aur coating ka matlab aasaan bhasha mein samjhein.',
    href: '/lenses',
    linkText: 'Lens ke types dekhein',
  },
  {
    key: 'repair',
    title: 'Chashma repair',
    text: 'Dheela screw, ghisa nose pad ya tedha frame? Photo bhejkar repair ke baare mein poochhein.',
    href: '/repair',
    linkText: 'Repair ke baare mein',
  },
  {
    key: 'delivery',
    title: 'Delivery',
    text: 'Dukaan se delivery bhi hoti hai. Aapke area tak delivery ke liye call ya WhatsApp par poochhein.',
    href: '/contact',
    linkText: 'Dukaan se poochhein',
  },
];

const defaultMessage = 'Namaste, mujhe chashme ke baare mein jaankari chahiye.';

/** Prefilled WhatsApp text for each page. */
const whatsappMessages: Record<string, string> = {
  '/': 'Namaste, maine aapki website dekhi. Mujhe chashme ke baare mein jaankari chahiye.',
  '/frames': 'Namaste, mujhe naya frame lena hai. Kaun se frames available hain aur price kya hai?',
  '/lenses': 'Namaste, mujhe lens ke baare mein poochhna hai. Mere number ke liye kaun sa lens available hai aur price kya hai?',
  '/eye-test': 'Namaste, mujhe eye test karwana hai. Kis time aana sahi rahega?',
  '/repair': 'Namaste, mera chashma repair karwana hai. Main photo bhej raha/rahi hoon, kya yeh theek ho sakta hai?',
  '/about': 'Namaste, mujhe aapki dukaan ke baare mein kuch poochhna hai.',
  '/contact': 'Namaste, mujhe dukaan par aana hai. Kya aap raasta bata sakte hain?',
};

export function whatsappLink(pathname: string): string {
  const message = whatsappMessages[pathname] ?? defaultMessage;
  return `${siteConfig.whatsappUrl}?text=${encodeURIComponent(message)}`;
}
