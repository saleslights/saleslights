// Route gate. Usage: BASE_URL=http://127.0.0.1:3910 EXPECT_ENV=staging node scripts/verify-routes.mjs
// Checks every contract route: 200, exactly one H1 matching seo.js, title, meta description,
// canonical on saleslights.com, JSON-LD parses, every <img> has alt, and indexing policy per env.
// Also asserts the two-page information architecture: the nav carries exactly two page links,
// every retired URL 301s instead of 404ing, privacy and terms stay live but out of the nav,
// the sitemap advertises no retired URL, and no price string is rendered anywhere.
import { PAGES } from '../src/content/seo.js';

const BASE = (process.env.BASE_URL || 'http://127.0.0.1:3910').replace(/\/$/, '');
const ENV = process.env.EXPECT_ENV || 'staging';
const ORIGIN = 'https://saleslights.com';
const failures = [];
const fail = (route, msg) => failures.push(`${route}: ${msg}`);
const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();

/* Copy contract: wording that must appear, and claims the truth canon does not support. */
const MUST = {
  '/': [
    'Saleslights Linda',
    'AI executes defined work. People own the decisions.',
    /* The long disclosure paragraph was removed at the owner's request (too
       long, visually ugly). The demo is still LABELLED as a demonstration via
       the section eyebrow, and the map still states it is illustrative and not
       a customer's workspace — both asserted here so the honesty requirement
       survives the copy change rather than quietly lapsing. */
    'Demonstration',
    'not a customer’s workspace',
    /* The `saleslightslinda.<customername>.com` / Sherpa deployment-pattern
       sentence was removed from the deploy section on Nick's instruction
       (2026-12-28), so it is no longer a required-copy assertion. The
       self-hosted / own-instance claim is still asserted below. */
    'Hermes',
    'Nous Research',
    /* AEO/GEO answer block + keyword surface (see seo-research.md §AEO). */
    'What is Saleslights Linda?',
    'self-hosted AI agent platform',
    'white-label AI agents',
    'managed AI agents',
    'AI agents for business operations',
  ],
  '/about/': ['Nick Krause', 'Saleslights Linda'],
};

const MUST_NOT = [
  'Annual managed infrastructure available',
  '~$8K',
  'led sales engineering',
  'guaranteed meetings',
  'fully autonomous',
  'our clients include',
];

/* The product is "Saleslights Linda" in public copy, never bare "Linda". Assert
   the strong form: the bare word never opens a sentence or an element. */
const BARE_LINDA = /(^|[.!?]\s|>\s*)Linda\b/;

/* No price is rendered anywhere. The paid session was retired, briefly
   restored, then retired again — final state has no paid surface. */
const PRICE = /\$\s?\d/;

const routes = Object.keys(PAGES).map((p) => [p, PAGES[p]]);
for (const [route, spec] of routes) {
  const res = await fetch(BASE + route, { redirect: 'manual' });
  const html = await res.text();
  if (res.status !== 200) { fail(route, `status ${res.status}`); continue; }
  const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1]));
  if (h1s.length !== 1) fail(route, `expected 1 h1, got ${h1s.length}`);
  else if (h1s[0].replace(/\.$/, '') !== spec.h1.replace(/\.$/, '')) fail(route, `h1 "${h1s[0]}" != "${spec.h1}"`);
  const title = text((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
  if (!title) fail(route, 'missing title');
  if (spec.title && !title.startsWith(spec.title.split(' | ')[0])) fail(route, `title "${title}"`);
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!desc) fail(route, 'missing description');
  else if (spec.description && desc.replace(/&amp;/g, '&') !== spec.description) fail(route, 'description differs from contract');
  const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  const want = route === '/' ? `${ORIGIN}` : `${ORIGIN}${route}`;
  if (!canon || canon.replace(/\/$/, '') !== want.replace(/\/$/, '')) fail(route, `canonical ${canon}`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch { fail(route, 'invalid JSON-LD'); } }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(m[0])) fail(route, 'img without alt');
  const robotsMeta = (html.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '';
  const xr = res.headers.get('x-robots-tag') || '';
  if (ENV === 'staging') { if (!/noindex/.test(robotsMeta) || !/noindex/.test(xr)) fail(route, 'staging must be noindex (meta + header)'); }
  else if (/noindex/.test(robotsMeta + xr)) fail(route, 'production page is noindex');
  if (/\\u[0-9a-fA-F]{4}|\uFFFD/.test(text(html))) fail(route, 'escaped/mojibake text in visible copy');
  const visible = text(html);
  for (const t of MUST[route] || []) if (!visible.includes(t)) fail(route, `missing required copy "${t}"`);
  for (const t of MUST_NOT) if (visible.includes(t)) fail(route, `unsupported claim "${t}"`);
  if (PRICE.test(visible)) fail(route, `a price is rendered: ${visible.match(PRICE)[0]}`);
  if (BARE_LINDA.test(visible)) fail(route, 'bare "Linda" in public copy — use "Saleslights Linda"');

  /* Exactly two pages in the nav, and the legal pages must not be among them. */
  const nav = (html.match(/<nav class="nav-desktop"[\s\S]*?<\/nav>/) || [])[0] || '';
  if (!nav) fail(route, 'primary nav not found');
  else {
    const hrefs = [...nav.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
    const pageHrefs = hrefs.filter((h) => !h.includes('#'));
    if (pageHrefs.length !== 2) fail(route, `nav must carry exactly 2 page links, got ${pageHrefs.length}: ${pageHrefs.join(', ')}`);
    for (const legal of ['/privacy/', '/terms/']) {
      if (hrefs.includes(legal)) fail(route, `${legal} must not be in the main nav (footer only)`);
    }
  }
}

/* The booking flow must be fully absent: no block, no form, no endpoint. */
{
  const html = await (await fetch(BASE + '/')).text();
  if (/id="book"/.test(html)) fail('/', 'booking block (#book) still present');
  if (/\/api\/book/.test(html)) fail('/', 'booking endpoint still referenced');
}
const bookGone = await fetch(BASE + '/api/book/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
if (bookGone.status !== 404) fail('/api/book/', `endpoint should 404, got ${bookGone.status}`);

/* AEO/GEO: the page must actually carry FAQPage schema mirroring the visible
   FAQ, and a speakable spec pointing at the answer block. SISTRIX's 96,418-URL
   study: FAQPage schema is one of the few structured-data types with a
   measurable citation lift (1.5x); llms.txt / HowTo / QAPage show none. */
{
  const html = await (await fetch(BASE + '/')).text();
  if (!/application\/ld\+json">([\s\S]*?)"@type":"FAQPage"/.test(html)) fail('/', 'FAQPage JSON-LD missing');
  if (!/"@type":"SpeakableSpecification"/.test(html)) fail('/', 'speakable JSON-LD missing');
}

/* Privacy and terms stay reachable, linked from the footer. */
const home = await (await fetch(BASE + '/')).text();
const footer = (home.match(/<footer[\s\S]*<\/footer>/) || [])[0] || '';
for (const legal of ['/privacy/', '/terms/']) {
  if (!footer.includes(`href="${legal}"`)) fail(legal, 'must be linked from the footer');
}

/* Every retired URL redirects rather than 404s. These carry existing equity. */
const REDIRECTS = {
  '/gtm-engine/': '/',
  '/revenue-infrastructure/': '/',
  '/training/': '/',
  '/ai-training/': '/',
  '/software-development/': '/',
  '/book/': '/',
  '/contact/': '/',
  '/lab/': '/',
  '/lab/what-is-revenue-infrastructure/': '/',
  '/pricing/': '/',
  '/sign-up/': '/',
  '/case-studies-and-proofs/': '/',
  '/venture-partnerships/': '/about/',
};
for (const [from, to] of Object.entries(REDIRECTS)) {
  const res = await fetch(BASE + from, { redirect: 'manual' });
  /* Exactly 301. Next emits 308 for `permanent: true`; the requirement here is
     301, so this asserts the literal status code rather than "a permanent
     redirect" — otherwise a silent regression to 308 would pass. */
  if (res.status !== 301) { fail(from, `expected 301, got ${res.status}`); continue; }
  const loc = (res.headers.get('location') || '').replace(BASE, '');
  if (loc.replace(/\/$/, '') !== to.replace(/\/$/, '')) fail(from, `redirects to ${loc}, expected ${to}`);
}

const robots = await (await fetch(BASE + '/robots.txt')).text();
const sitemap = await (await fetch(BASE + '/sitemap.xml')).text();
const urls = (sitemap.match(/<loc>/g) || []).length;
const locs = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
for (const retired of Object.keys(REDIRECTS)) {
  if (locs.some((l) => l.endsWith(retired))) fail('/sitemap.xml', `advertises retired URL ${retired}`);
}
if (ENV === 'staging') { if (/Sitemap:/i.test(robots)) fail('/robots.txt', 'staging must not advertise sitemap'); if (urls) fail('/sitemap.xml', 'staging sitemap must be empty'); if (/Disallow: \/\s*$/m.test(robots)) fail('/robots.txt', 'staging must stay crawlable so noindex is seen'); }
else { if (!/Sitemap: https:\/\/saleslights\.com\/sitemap\.xml/.test(robots)) fail('/robots.txt', 'missing sitemap'); if (urls !== routes.length) fail('/sitemap.xml', `expected ${routes.length} urls, got ${urls}`); }
const nf = await fetch(BASE + '/definitely-missing/'); if (nf.status !== 404) fail('/definitely-missing/', `status ${nf.status}`);
const foreign = await fetch(BASE + '/api/contact/', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' }, body: '{}' });
if (foreign.status !== 403) fail('/api/contact/', `foreign origin ${foreign.status}`);
const hp = await fetch(BASE + '/api/subscribe/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'a@b.co', website: 'spam' }) });
if (hp.status !== 400) fail('/api/subscribe/', `honeypot ${hp.status}`);
const bad = await fetch(BASE + '/api/contact/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'x', email: 'nope' }) });
if (bad.status !== 400) fail('/api/contact/', `malformed ${bad.status}`);

console.log(`${routes.length} routes + ${Object.keys(REDIRECTS).length} redirects checked against ${BASE} (${ENV})`);
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
console.log('PASS');
