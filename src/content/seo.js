/* Per-route SEO contract. scripts/verify-routes.mjs asserts rendered HTML
   against this table: status, one H1, title, description and canonical.

   Keywords and intent per page come from the research in
   ~/Downloads/Saleslights-Linda-Site/seo-research.md (2026-12-22):
   - '/' primary "self-hosted AI agent platform", secondary "white-label AI
     agents" as supporting body vocabulary. The research corrected an earlier
     assumption: the white-label head term's SERP is saturated with
     exact-match vendor landing pages (20/20 across two queries) and the
     buyer-qualified tail returns zero autocomplete suggestions, while the
     self-hosted SERP is 9/10 roundups with almost no vendor pages competing.
   - '/about/' brand and trust intent, unchanged.
   - Privacy and terms carry no keyword targeting. They stay live and indexed
     because Google OAuth brand verification and Meta ad review require them;
     they are linked from the footer only. DO NOT DELETE THEM. */
export const PAGES = {
  '/': {
    title: 'Saleslights Linda — Self-Hosted AI Agent Platform, Deployed for You',
    description: 'Saleslights Linda is a self-hosted AI agent platform: the agents, skills and workflows a business needs, deployed to your own instance and operated with a person approving key decisions.',
    h1: 'Saleslights Linda',
  },
  '/about/': {
    title: 'About Nick Krause and Saleslights',
    description: 'Saleslights is led by founder Nick Krause, supported by the Saleslights Linda platform and a delivery team of operations and full-stack engineering.',
    h1: 'Founder‑led. System‑backed.',
  },
  '/privacy/': { title: 'Privacy', description: 'How Saleslights handles information submitted through saleslights.com.', h1: 'Privacy' },
  '/terms/': { title: 'Website terms', description: 'Terms for using saleslights.com and working with Saleslights.', h1: 'Website terms' },
};

export function pageMeta(path) {
  const p = PAGES[path];
  return {
    title: { absolute: p.title.includes('Saleslights') ? p.title : `${p.title} | Saleslights` },
    description: p.description,
    alternates: { canonical: path },
    openGraph: { title: p.title, description: p.description, url: path },
  };
}
