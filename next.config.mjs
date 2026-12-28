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
    /* STATUS CODE: these are true 301s, not 308s. Next emits 308 for
       `permanent: true`, which search engines do treat as permanent, but the
       spec'd requirement here is 301 and the status code is externally visible,
       so each entry sets `statusCode: 301` explicitly. `permanent` and
       `statusCode` are mutually exclusive — do not reintroduce `permanent`. */
    const toHome = [
      '/gtm-engine',
      '/revenue-infrastructure',
      '/training',
      '/ai-training',
      '/software-development',
      '/contact',
      '/lab',
      '/pricing',
      '/sign-up',
      '/case-studies-and-proofs',
    ];
    return [
      // Old static site served the homepage at /index.html too.
      { source: '/index.html', destination: '/', statusCode: 301 },
      ...toHome.map((source) => ({ source, destination: '/', statusCode: 301 })),
      // Retired AI Lab posts: wildcard so no individual post 404s.
      { source: '/lab/:slug*', destination: '/', statusCode: 301 },
      { source: '/book', destination: '/', statusCode: 301 },
      { source: '/venture-partnerships', destination: '/about/', statusCode: 301 },
    ];
  },
  async headers() {
    const headers = [...security];
    if (!isProduction) headers.push({ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' });
    return [
      {
        source: '/:path*',
        headers,
      },
      /* Self-hosted fonts were served `Cache-Control: public, max-age=0`, so all
         three Inter Tight weights (66 KB) were revalidated on every navigation.
         The filenames are content-stable, so they are safe to pin for a year —
         rename the file if a weight is ever re-cut. */
      {
        source: '/fonts/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
};

export default nextConfig;
