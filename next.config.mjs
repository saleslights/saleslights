/** @type {import('next').NextConfig} */
const isProduction = process.env.SITE_ENV === 'production';

const security = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  images: { formats: ['image/webp'] },
  async redirects() {
    /* 301s for the two-page teardown. Every retired page carries existing search
       equity and inbound links, so none of them 404.
       Target rationale (see ~/Downloads/Saleslights-Linda-Site/seo-research.md §5):
       the brand query's own results show /gtm-engine/ and /revenue-infrastructure/
       as the highest-equity retired pages, and the Linda platform page at / now
       carries their subject matter, so they point there rather than at /about/.
       /venture-partnerships/ is thesis/positioning content, which is what About
       now carries.

       /privacy/ and /terms/ are deliberately NOT redirected: they stay live and
       indexed for Google OAuth brand verification and Meta ad review.

       The last three entries repair a PRE-EXISTING leak, not something this
       change caused: on 2026-12-22 those URLs still appeared in results for the
       query "Saleslights" while returning 404 on production. */
    const toHome = [
      '/gtm-engine',
      '/revenue-infrastructure',
      '/training',
      '/ai-training',
      '/software-development',
      '/book',
      '/contact',
      '/lab',
      '/pricing',
      '/sign-up',
      '/case-studies-and-proofs',
    ];
    return [
      // Old static site served the homepage at /index.html too.
      { source: '/index.html', destination: '/', permanent: true },
      ...toHome.map((source) => ({ source, destination: '/', permanent: true })),
      // Retired AI Lab posts: wildcard so no individual post 404s.
      { source: '/lab/:slug*', destination: '/', permanent: true },
      { source: '/venture-partnerships', destination: '/about/', permanent: true },
    ];
  },
  async headers() {
    const headers = [...security];
    if (!isProduction) headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' });
    return [{ source: '/:path*', headers }];
  },
};

export default nextConfig;
