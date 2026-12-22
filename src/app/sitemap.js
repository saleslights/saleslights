import { IS_PRODUCTION, absolute } from '../lib/env';
import { PAGES } from '../content/seo';

/* Four URLs, and only four. The sitemap must not advertise a retired page:
   the teardown's whole point is that retired URLs 301 rather than linger.
   Privacy and terms ARE listed — they stay live and indexed for Google OAuth
   brand verification and Meta ad review, they are merely unlinked from the nav. */
export default function sitemap() {
  if (!IS_PRODUCTION) return [];
  return Object.keys(PAGES).map((path) => ({
    url: absolute(path),
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.7,
  }));
}
