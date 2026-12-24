// The Express backend is optional. Without these variables the core website needs no backend.
const backend = process.env.BACKEND_ORIGIN;

const imageHosts = (process.env.IMAGE_HOSTS || '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

const cmsEnabled = process.env.NEXT_PUBLIC_ENABLE_CMS === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Always defined, so checks on it are resolved at build time
  env: { NEXT_PUBLIC_ENABLE_CMS: String(cmsEnabled) },
  // CMS routes are named *.cms.js, so they only exist in the build when the CMS is enabled
  pageExtensions: ['tsx', 'ts', 'jsx', 'js', ...(cmsEnabled ? ['cms.js'] : [])],
  poweredByHeader: false,
  compress: true,
  reactStrictMode: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Photos uploaded in the admin gallery
      { protocol: 'https', hostname: 'maddheshiyachasmaghar.store', pathname: '/uploads/**' },
      ...imageHosts.flatMap((hostname) => [
        { protocol: 'https', hostname },
        { protocol: 'http', hostname },
      ]),
    ],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  // Proxy API + uploads through this origin so admin auth cookies stay first-party.
  async rewrites() {
    if (!backend) return [];
    return [
      { source: '/api/v1/:path*', destination: `${backend}/api/v1/:path*` },
      { source: '/uploads/:path*', destination: `${backend}/uploads/:path*` },
    ];
  },
  // HSTS is set in Nginx because it only makes sense over HTTPS.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // No script-src/frame-src: these would need upkeep for GA4 and Google Maps
          { key: 'Content-Security-Policy', value: "object-src 'none'; base-uri 'self'; frame-ancestors 'self'" },
        ],
      },
    ];
  },
};

export default nextConfig;
