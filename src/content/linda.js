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

export const DEMO_DISCLOSURE =
  'A scripted demonstration of how Saleslights Linda works. Not a live run, and not a '
  + 'customer’s data. Names and records below are invented for the example.';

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

/* The connection map payload: example workflows, use cases and the business
   dependencies between them. Illustrative — this is not a customer workspace.
   Node kinds and edge kinds match the ported platform taxonomy exactly. */
export const MAP_PAYLOAD = {
  nodes: [
    { id: 'wf-ops', kind: 'workflow', label: 'Invoice exceptions', status: 'active', degree: 6, note: 'Operations' },
    { id: 'wf-gtm', kind: 'workflow', label: 'Weekly list build', status: 'active', degree: 6, note: 'Sales / GTM' },
    { id: 'wf-it', kind: 'workflow', label: 'Access requests', status: 'active', degree: 6, note: 'IT' },
    { id: 'wf-report', kind: 'workflow', label: 'Monday report', status: 'draft', degree: 3, note: 'Draft example' },

    { id: 'ag-ops', kind: 'agent', label: 'Operations agent', status: 'active', degree: 5 },
    { id: 'ag-research', kind: 'agent', label: 'Research agent', status: 'active', degree: 5 },
    { id: 'ag-service', kind: 'agent', label: 'Service agent', status: 'active', degree: 5 },
    { id: 'ag-review', kind: 'agent', label: 'Review agent', status: 'pending', degree: 4, note: 'Example of a surface still being built' },

    { id: 'sk-exception', kind: 'skill', label: 'Exception routing', status: 'active', degree: 3 },
    { id: 'sk-enrich', kind: 'skill', label: 'Record enrichment', status: 'active', degree: 3 },
    { id: 'sk-verify', kind: 'skill', label: 'Identity verification', status: 'active', degree: 3 },
    { id: 'sk-approval', kind: 'skill', label: 'Human approval gate', status: 'active', degree: 5 },
    { id: 'sk-writeback', kind: 'skill', label: 'Write the record back', status: 'active', degree: 4 },

    { id: 'cn-ledger', kind: 'connector', label: 'Accounting ledger', status: 'connected', degree: 2 },
    { id: 'cn-crm', kind: 'connector', label: 'CRM', status: 'connected', degree: 3 },
    { id: 'cn-inbox', kind: 'connector', label: 'Shared inbox', status: 'connected', degree: 2 },
    { id: 'cn-identity', kind: 'connector', label: 'Identity directory', status: 'connected', degree: 2 },
    { id: 'cn-docs', kind: 'connector', label: 'Documentation', status: 'absent', degree: 2, note: 'Example of a connector not yet set up' },
  ],
  edges: [
    { from: 'wf-ops', to: 'ag-ops', kind: 'step' },
    { from: 'wf-gtm', to: 'ag-research', kind: 'step' },
    { from: 'wf-it', to: 'ag-service', kind: 'step' },
    { from: 'wf-report', to: 'ag-review', kind: 'step' },

    { from: 'ag-ops', to: 'sk-exception', kind: 'carries' },
    { from: 'ag-ops', to: 'sk-writeback', kind: 'carries' },
    { from: 'ag-research', to: 'sk-enrich', kind: 'carries' },
    { from: 'ag-service', to: 'sk-verify', kind: 'carries' },
    { from: 'ag-service', to: 'sk-writeback', kind: 'carries' },
    { from: 'ag-review', to: 'sk-writeback', kind: 'carries' },

    { from: 'wf-ops', to: 'sk-approval', kind: 'requires' },
    { from: 'wf-gtm', to: 'sk-approval', kind: 'requires' },
    { from: 'wf-it', to: 'sk-approval', kind: 'requires' },
    { from: 'wf-ops', to: 'cn-ledger', kind: 'requires' },
    { from: 'wf-gtm', to: 'cn-crm', kind: 'requires' },
    { from: 'wf-it', to: 'cn-inbox', kind: 'requires' },
    { from: 'wf-it', to: 'cn-identity', kind: 'requires' },
    { from: 'sk-writeback', to: 'cn-docs', kind: 'requires' },
    { from: 'sk-enrich', to: 'cn-crm', kind: 'requires' },
    { from: 'sk-verify', to: 'cn-identity', kind: 'requires' },

    { from: 'ag-review', to: 'ag-ops', kind: 'derives' },
    { from: 'wf-report', to: 'wf-gtm', kind: 'derives' },
    { from: 'ag-research', to: 'cn-crm', kind: 'carries' },
    { from: 'ag-ops', to: 'cn-ledger', kind: 'carries' },
  ],
};
