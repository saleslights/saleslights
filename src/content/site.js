/* Single source of truth for public copy.
 *
 * The site was reduced to two navigation pages — the Saleslights Linda platform
 * page and About — so the offer, tier, training and ladder tables that only
 * served the retired pages have been removed rather than left as dead exports.
 * Pricing history still lives in research/truth/pricing-evidence.json.
 *
 * PRICE NOTE: the paid working session survived the teardown. /book/ is gone,
 * so its surviving surface is the booking block on the homepage (/#book) and
 * the session price is shown THERE AND NOWHERE ELSE — the same
 * one-surface-only rule the retired /book/ page carried, which
 * scripts/verify-routes.mjs asserts. Do not add a price to any other page.
 *
 * NAMING: the product is "Saleslights Linda" in all public copy — never bare
 * "Linda". The house-brand form keeps it distinct from the separately funded
 * AI-agent company trading as Lindy. Do not drop the qualifier from any
 * heading, title tag or OG metadata.
 */

export const SITE_NAME = 'Saleslights';

export const LINKS = {
  introCall: 'https://calendly.com/nkrause-tvw8/saleslights-nick-30-min',
  linkedin: 'https://www.linkedin.com/in/nicholas-krause',
  email: 'sales@saleslights.com',
  sherpaAcquisition: 'https://www.cmswire.com/the-wire/adrem-systems-corporation-strengthens-its-compliance-and-cybersecurity-portfolio-with-acquisition-of-sherpa/',
};

/* Two pages in the navigation. Privacy and terms are deliberately NOT here:
   they stay live and indexed for Google OAuth brand verification and Meta ad
   review, but are linked from the footer only. */
export const NAV = [
  { href: '/', label: 'Linda AI Platform' },
  { href: '/about/', label: 'About' },
];

/* The paid working session. Billed through Mercury (Saleslights Inc.), not
   Stripe: the form posts to /api/book, which raises and emails the invoice.
   The former Stripe products and payment link are archived -- do not
   reintroduce them. Price verified against the live product 2026-10-23. */
export const BOOK = {
  name: 'Book Time With Nick',
  duration: '1 hour',
  price: '$500',
  /* Shown on the homepage booking block only. Keep every other CTA unpriced. */
  cta: 'Book time with Nick',
  summary:
    'A focused working session with Nick Krause on go-to-market strategy, revenue infrastructure, sales execution or AI-enabled growth systems.',
  steps: [
    'Request the invoice. Saleslights Inc. emails it to you through Mercury.',
    'Pay by ACH debit or bank transfer, then pick a time on Nick’s calendar.',
    'Bring the problem. Leave with a point of view and next steps.',
  ],
  goodFor: [
    'Pressure-testing a go-to-market plan before you hire or spend',
    'Diagnosing why outbound, calls or pipeline have stalled',
    'Scoping an AI, RevOps or automation build',
    'Deciding whether a Saleslights engagement is the right fit',
  ],
};

export const LINDA = {
  introCall: LINKS.introCall,
  lede:
    'Saleslights Linda is the AI that builds and runs the agents, skills and workflows a business '
    + 'actually needs. We deploy it to your own instance and operate it with you, so the work gets '
    + 'done rather than merely becoming possible.',
  deployLede:
    'Linda is not a shared tenant you log in to. Each customer gets their own deployment, '
    + 'configured around the way that business already works, with its own connected systems and '
    + 'its own approval rules.',
  deployPoints: [
    ['Your instance, your data', 'Your records, credentials and connected systems stay inside your own deployment. Nothing is pooled with another customer to train a shared model.'],
    ['Built around your process', 'Workflows are configured from how the business already runs. We are not asking you to adopt someone else’s template.'],
    ['Approval rules you set', 'You decide which actions a person must approve before they happen. Sensitive work waits by default, not by exception.'],
    ['Operated with you', 'Saleslights builds the workflows, runs them and reports on them. There is a named human accountable for the result.'],
  ],
  faq: [
    [
      'Is this a white-label AI agent platform we can resell?',
      'Not as a reseller skin. Each customer gets a dedicated deployment on their own subdomain, which is closer to a self-hosted instance than to a white-label product you rebrand and sell on. If you are an agency or consultancy wanting agents running under your own name for your own clients, tell us what you need and we will say honestly whether this is the right shape.',
    ],
    [
      'Do we run it ourselves, or do you?',
      'We do, with you. Saleslights Linda is deployed and operated as a service. If you are looking for a framework to self-install and maintain with your own engineers, there are good open-source options and this is not one of them.',
    ],
    [
      'Does the AI act on its own?',
      'It executes work you have defined, and it stops at the decisions you said a person owns. Every demonstration on this page ends at a human decision because that is how it actually runs, not as a disclaimer.',
    ],
    [
      'Did Saleslights build the underlying agent framework?',
      'No. The underlying agent framework is Hermes, which is Nous Research infrastructure. What Saleslights builds and sells is the platform on top of it, the operating method and the execution.',
    ],
    [
      'What does it cost?',
      'It depends on what is being deployed and operated, so there is no list price here. Tell us the work and we will scope it.',
    ],
  ],
  schemaDescription:
    'Saleslights Linda is an AI agent platform deployed to a customer’s own instance and operated '
    + 'by Saleslights: workflows, skills, agents, a connection map and a credential vault, with '
    + 'human approval on the decisions that matter.',
};

/* The platform surfaces, which are also the demo panel's icon rail. */
export const SURFACES = [
  ['Workflows', 'The work, written down and runnable.', 'A sequence of steps with the systems they touch and the approvals they need, versioned so you can see what changed.'],
  ['Skills', 'Reusable capability, not copy-paste.', 'The specific things Linda knows how to do, written once and reused across workflows instead of rebuilt per task.'],
  ['Agents', 'Who does the work.', 'Scoped to a job and a set of permissions, so an agent can only reach the systems that job genuinely needs.'],
  ['Connection map', 'What depends on what.', 'Workflows, skills, agents and connected systems as one picture, so a missing connector is visible before it quietly stops the work.'],
  ['Vault', 'Credentials, kept properly.', 'Connected-system credentials held per deployment, used by the workflows that need them and never printed into a transcript.'],
];

export const TRIAD = [
  ['Nick Krause', 'Founder. Strategy, sales engineering and the client relationship.'],
  ['Saleslights Linda', 'The platform: workflows, skills, agents, the connection map and the vault.'],
  ['The delivery team', 'Operations and full-stack engineering that make the system run in your stack.'],
];
