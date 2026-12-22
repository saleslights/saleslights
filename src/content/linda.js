/* Saleslights Linda — demo runs and the connection-map payload.
 *
 * DEMO HONESTY. Everything here is an ILLUSTRATIVE SCRIPT, not a recording of a
 * live customer run. No client names, no metrics, no dashboards reporting
 * invented numbers. Every run ends at a human decision, because that is both
 * the real operating model and what the research says actually works.
 *
 * Each run was chosen from research, not invented. The evidence for every pick
 * is recorded in ~/Downloads/Saleslights-Linda-Site/seo-research.md §6, with
 * verbatim quotes from the ranking vendor pages:
 *   - Operations: the operations-agent category defines itself around exception
 *     handling in cross-system processes (rework.com).
 *   - Sales/GTM: research and list-building is the part to automate, and the
 *     send stays with a person (clay.com).
 *   - IT: intake, verification, triage, first-line fix, documentation is the
 *     chain three independent vendors sell (mizo.tech, ConnectWise, spiritt.ai).
 */

/* The left icon rail: the platform's real surfaces. Icons only, with
   accessible labels. Each `d` is a simple stroke path drawn in currentColor. */
export const RAIL = [
  {
    id: 'workflows',
    label: 'Workflows',
    d: 'M4 6h7M4 12h12M4 18h7M17 3v6M17 15v6',
  },
  {
    id: 'skills',
    label: 'Skills',
    d: 'M12 3l2.4 5.2L20 9l-4 3.9.9 5.6L12 16l-4.9 2.5L8 12.9 4 9l5.6-.8z',
  },
  {
    id: 'agents',
    label: 'Agents',
    d: 'M12 3v3M7.5 6h9a2 2 0 012 2v6a2 2 0 01-2 2h-9a2 2 0 01-2-2V8a2 2 0 012-2zM9.5 10.5v1.5M14.5 10.5v1.5M9 19l-1.5 2M15 19l1.5 2',
  },
  {
    id: 'map',
    label: 'Connection map',
    d: 'M6 7a2 2 0 100-.01M18 7a2 2 0 100-.01M12 18a2 2 0 100-.01M7.6 8.4l3 8M16.4 8.4l-3 8M8 7h8',
  },
  {
    id: 'vault',
    label: 'Vault',
    d: 'M5 10V7a7 7 0 0114 0v3M4 10h16v10H4zM12 14v2.5',
  },
];

export const RUNS = [
  {
    id: 'ops',
    family: 'Operations',
    title: 'An invoice arrives in a shape the process has never seen',
    request: 'Three supplier invoices failed to post this morning. Work out why and fix what you safely can.',
    outcome:
      'Two posted automatically. The third was held and sent to a person with the specific field '
      + 'it could not resolve, rather than guessing at it.',
    outcomeLabel: 'Business outcome',
    why:
      'Operations-agent products define themselves around exception handling in cross-system '
      + 'processes, and the category’s own buying advice warns against judging a tool by a flawless '
      + 'vendor demo. So this run shows the exception, not a clean sweep.',
    steps: [
      { n: '01', title: 'Read the three failures', detail: 'Pulled the rejected records and the posting error from the ledger.' },
      { n: '02', title: 'Classify the cause', detail: 'Two were a known supplier-code mismatch. One was an unseen tax line.' },
      { n: '03', title: 'Apply the known fix', detail: 'Remapped both supplier codes against the existing rule and reposted.' },
      { n: '04', title: 'Stop at the unknown', detail: 'Did not invent a tax treatment. Raised it with the invoice attached.' },
      { n: '05', title: 'Hand to a person', detail: 'Routed the single open field to finance with its context.', human: true },
    ],
    transcript: [
      { who: 'you', text: 'Three supplier invoices failed to post this morning. Work out why and fix what you safely can.' },
      { who: 'linda', text: 'Looking at the three rejections now. Two share an error, one does not.' },
      { who: 'linda', text: 'Invoices A and B failed on a supplier-code mismatch that your existing rule already covers. I have remapped and reposted both. They are through.' },
      { who: 'linda', text: 'Invoice C carries a tax line this process has not seen before. I am not going to pick a treatment for it. I have raised it with finance with the invoice and the exact field attached.' },
      { who: 'linda', text: 'Two of three cleared. One waiting on a person, and it is the right one to wait on.', outcome: true },
    ],
  },
  {
    id: 'gtm',
    family: 'Sales / GTM',
    title: 'Account research, with the send held for a human',
    request: 'Build this week’s list for the mid-market segment and draft a first line for each.',
    outcome:
      'A researched list with a real, sourced reason to reach out per account — and every draft '
      + 'parked for a rep to approve or bin. Nothing sent.',
    outcomeLabel: 'Business outcome',
    why:
      'The strongest evidence in the whole research pass: the guidance from the category leader is '
      + 'that AI should own list-building, enrichment and research while a person decides who gets '
      + 'contacted and approves the message. An agent that fires its own email makes a great demo '
      + 'and a poor system — so this demo does not do it.',
    steps: [
      { n: '01', title: 'Build from the ICP filters', detail: 'Pulled accounts matching the segment definition already on file.' },
      { n: '02', title: 'Enrich each record', detail: 'Firmographics and the contact, checked against more than one field.' },
      { n: '03', title: 'Find a real hook', detail: 'One recent, verifiable detail per account, with its source recorded.' },
      { n: '04', title: 'Allow no-hook', detail: 'Where research found nothing worth saying, it says so instead of padding.' },
      { n: '05', title: 'Hold for approval', detail: 'Drafts queued for a rep. Nothing leaves without a person.', human: true },
    ],
    transcript: [
      { who: 'you', text: 'Build this week’s list for the mid-market segment and draft a first line for each.' },
      { who: 'linda', text: 'Working from the segment definition you already have, not a new one.' },
      { who: 'linda', text: 'I have the list enriched, and a sourced hook for most of them. For the ones where I could not find a genuine reason to write, I have marked them no-hook rather than inventing something.' },
      { who: 'linda', text: 'Drafts are written and sitting in review. I have not sent anything, and I will not — the send is a rep’s call and the approval is logged.' },
      { who: 'linda', text: 'A researched list with a reason to reach out, and a queue a person signs off. Nothing sent.', outcome: true },
    ],
  },
  {
    id: 'it',
    family: 'IT',
    title: 'A request handled end to end, with approval before anything sensitive',
    request: 'Someone is locked out and the request just landed in the shared inbox.',
    outcome:
      'Identity verified, cause found, the fix applied under an approval rule, and the record '
      + 'written back so the next person sees what happened.',
    outcomeLabel: 'Business outcome',
    why:
      'Intake, verification, triage, first-line fix with approvals, then documentation is the exact '
      + 'chain three independent vendors sell into IT. Showing that chain is credible because the '
      + 'market already recognises it — while the copy deliberately stays out of the service-desk '
      + 'positioning, which research showed belongs to a different buyer.',
    steps: [
      { n: '01', title: 'Turn the message into a request', detail: 'Captured the person, the system and the urgency from the email.' },
      { n: '02', title: 'Verify who is asking', detail: 'Confirmed identity before touching an account. No verification, no action.' },
      { n: '03', title: 'Diagnose', detail: 'Found repeated failed sign-ins, not a forgotten password.' },
      { n: '04', title: 'Ask before acting', detail: 'The unlock is a sensitive action, so it waited for a single-use approval.', human: true },
      { n: '05', title: 'Write it down', detail: 'Resolution and timeline recorded; the runbook flagged for a gap.' },
    ],
    transcript: [
      { who: 'you', text: 'Someone is locked out and the request just landed in the shared inbox.' },
      { who: 'linda', text: 'Picked it up. First thing is proving it is really them, before I go near the account.' },
      { who: 'linda', text: 'Identity confirmed. This is not a forgotten password — the account locked after repeated failed sign-ins, which is a different fix.' },
      { who: 'linda', text: 'Unlocking is on your sensitive list, so I am asking rather than doing. One approval and I will unlock, revoke the old sessions and test the sign-in.' },
      { who: 'linda', text: 'Approved and done. Written up in the record, and I have flagged that your runbook has no entry for this case.', outcome: true },
    ],
  },
];

/* The connection map payload: the HIGH-LEVEL picture, not the plumbing.
 *
 * Nodes are concepts and outcomes a reader can care about ("Invoices clear
 * themselves"), not implementation details ("Exception routing"). Each one
 * carries an `outcome` line, which is what the inspector leads with, so
 * clicking a node returns meaning rather than a status badge.
 *
 * The ported taxonomy is unchanged, because the renderer depends on it:
 *   kind  workflow | agent | skill | connector
 *   edge  step | carries | derives | requires
 * What changed is what those kinds are used to SAY:
 *   workflow  -> an outcome the business gets
 *   agent     -> who owns that outcome
 *   skill     -> the judgement that makes it trustworthy
 *   connector -> the system of record it depends on
 *
 * Illustrative. This is not a customer workspace.
 */
export const MAP_PAYLOAD = {
  nodes: [
    // Outcomes.
    { id: 'out-cash', kind: 'workflow', label: 'Invoices clear themselves', status: 'active', degree: 7,
      outcome: 'Supplier invoices post without anyone chasing them, and only the genuinely ambiguous one reaches a person.' },
    { id: 'out-pipeline', kind: 'workflow', label: 'Pipeline worked every week', status: 'active', degree: 7,
      outcome: 'The list is built, researched and ready every week, so selling time goes on conversations instead of admin.' },
    { id: 'out-access', kind: 'workflow', label: 'People working same day', status: 'active', degree: 7,
      outcome: 'Access requests are resolved in hours rather than sitting in a shared inbox, without loosening who may approve what.' },
    { id: 'out-visible', kind: 'workflow', label: 'The business reports itself', status: 'draft', degree: 4,
      outcome: 'The weekly picture assembles itself from work that already happened, instead of someone rebuilding it by hand. Shown as a draft example.' },

    // Who owns each outcome.
    { id: 'own-ops', kind: 'agent', label: 'Operations', status: 'active', degree: 5,
      outcome: 'Owns the back-office run: what posted, what failed, and what a person still needs to decide.' },
    { id: 'own-growth', kind: 'agent', label: 'Growth', status: 'active', degree: 5,
      outcome: 'Owns finding and researching who is worth a conversation, and stops short of sending anything.' },
    { id: 'own-service', kind: 'agent', label: 'Service', status: 'active', degree: 5,
      outcome: 'Owns requests from people inside the business, from the first message to the written-up resolution.' },

    // The judgement that makes it trustworthy.
    { id: 'jdg-approval', kind: 'skill', label: 'A person decides', status: 'active', degree: 6,
      outcome: 'Anything sensitive waits for a named human approval by default. This is the boundary the whole platform is built around.' },
    { id: 'jdg-edge', kind: 'skill', label: 'Knows what it does not know', status: 'active', degree: 4,
      outcome: 'When the work hits something it has not seen, it stops and escalates the specific open question instead of guessing.' },
    { id: 'jdg-record', kind: 'skill', label: 'Everything is written down', status: 'active', degree: 5,
      outcome: 'Every run leaves a record of what was done and why, so the next person is not starting from nothing.' },

    // Systems of record it depends on.
    { id: 'sys-money', kind: 'connector', label: 'Where the money lives', status: 'connected', degree: 3,
      outcome: 'The accounting system of record. Nothing about cash is true until it is true here.' },
    { id: 'sys-customers', kind: 'connector', label: 'Where customers live', status: 'connected', degree: 4,
      outcome: 'The CRM. Research and enrichment are written back here rather than into a spreadsheet nobody reads.' },
    { id: 'sys-people', kind: 'connector', label: 'Who people are', status: 'connected', degree: 3,
      outcome: 'The identity directory. It is what makes "prove it is really them" possible before any account is touched.' },
    { id: 'sys-knowledge', kind: 'connector', label: 'What the team knows', status: 'absent', degree: 2,
      outcome: 'Documentation and runbooks. Shown as NOT connected on purpose: when this is missing, the map says so rather than hiding it.' },
  ],
  edges: [
    // Outcome -> owner.
    { from: 'out-cash', to: 'own-ops', kind: 'step' },
    { from: 'out-pipeline', to: 'own-growth', kind: 'step' },
    { from: 'out-access', to: 'own-service', kind: 'step' },
    { from: 'out-visible', to: 'own-ops', kind: 'step' },

    // Owner -> judgement it applies.
    { from: 'own-ops', to: 'jdg-edge', kind: 'carries' },
    { from: 'own-ops', to: 'jdg-record', kind: 'carries' },
    { from: 'own-growth', to: 'jdg-edge', kind: 'carries' },
    { from: 'own-service', to: 'jdg-record', kind: 'carries' },

    // Every outcome depends on a human decision.
    { from: 'out-cash', to: 'jdg-approval', kind: 'requires' },
    { from: 'out-pipeline', to: 'jdg-approval', kind: 'requires' },
    { from: 'out-access', to: 'jdg-approval', kind: 'requires' },

    // Outcomes depend on systems of record.
    { from: 'out-cash', to: 'sys-money', kind: 'requires' },
    { from: 'out-pipeline', to: 'sys-customers', kind: 'requires' },
    { from: 'out-access', to: 'sys-people', kind: 'requires' },
    { from: 'jdg-record', to: 'sys-knowledge', kind: 'requires' },
    { from: 'own-growth', to: 'sys-customers', kind: 'carries' },
    { from: 'own-ops', to: 'sys-money', kind: 'carries' },
    { from: 'own-service', to: 'sys-people', kind: 'carries' },

    // What the weekly picture is derived from.
    { from: 'out-visible', to: 'out-pipeline', kind: 'derives' },
    { from: 'out-visible', to: 'out-cash', kind: 'derives' },
  ],
};
