'use client';

/**
 * Saleslights Linda — the demo panel.
 *
 * Modelled on the chat-led product demo approach, with one deliberate
 * difference: a slim icon rail down the left side, so the panel reads as a
 * platform rather than as a chatbot.
 *
 * WHERE THE WORKFLOW GOES, AND WHY. The brief requires the process to be
 * visible without cluttering the transcript, and lets me choose. I put it
 * BESIDE the transcript as a numbered step rail, not inline and not collapsed:
 *  - Inline in the transcript is what the brief rules out: it doubles the
 *    message count and buries the conversation under machinery.
 *  - Collapsed behind a disclosure hides the single most persuasive thing on
 *    the page. A buyer comparing platforms is there to see the process; making
 *    them click for it costs more than it saves.
 *  - Beside it, the transcript stays readable as a conversation while the
 *    steps stay legible as a process, and the human-decision step can be
 *    marked in the rail where it is impossible to miss.
 * Below 900px the rail stacks under the transcript in source order, so the
 * reading order is request, conversation, process, outcome either way.
 *
 * Honesty: every run is labelled a scripted demonstration, carries no client
 * name and no metric, and ends at a human decision. See src/content/linda.js.
 */

import { useState } from 'react';
import { DEMO_DISCLOSURE, RAIL, RUNS } from '../content/linda';

export default function LindaDemo() {
  const [activeId, setActiveId] = useState(RUNS[0].id);
  const [surface, setSurface] = useState('workflows');
  const run = RUNS.find((r) => r.id === activeId) || RUNS[0];

  return (
    <div className="linda-demo">
      <p className="demo-disclosure" role="note">{DEMO_DISCLOSURE}</p>

      <div className="demo-shell">
        {/* Slim icon rail: the platform's real surfaces. Icons only, labelled. */}
        <nav className="demo-rail" aria-label="Platform surfaces">
          <ul>
            {RAIL.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`demo-rail-btn${surface === item.id ? ' is-current' : ''}`}
                  aria-pressed={surface === item.id}
                  title={item.label}
                  onClick={() => setSurface(item.id)}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                    <path d={item.d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="sr-only">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="demo-body">
          <div className="demo-tabs" role="tablist" aria-label="Example runs">
            {RUNS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                id={`tab-${r.id}`}
                aria-selected={r.id === activeId}
                aria-controls={`panel-${r.id}`}
                tabIndex={r.id === activeId ? 0 : -1}
                className={`demo-tab${r.id === activeId ? ' is-active' : ''}`}
                onClick={() => setActiveId(r.id)}
                onKeyDown={(event) => {
                  const i = RUNS.findIndex((x) => x.id === activeId);
                  if (event.key === 'ArrowRight') setActiveId(RUNS[(i + 1) % RUNS.length].id);
                  if (event.key === 'ArrowLeft') setActiveId(RUNS[(i - 1 + RUNS.length) % RUNS.length].id);
                }}
              >
                {r.family}
              </button>
            ))}
          </div>

          <div
            className="demo-panel"
            role="tabpanel"
            id={`panel-${run.id}`}
            aria-labelledby={`tab-${run.id}`}
          >
            <h3 className="demo-title">{run.title}</h3>

            <div className="demo-split">
              <div className="demo-thread">
                <ol className="demo-transcript">
                  {run.transcript.map((line, i) => (
                    <li
                      key={`${run.id}-${i}`}
                      className={`demo-line demo-${line.who}${line.outcome ? ' demo-line-outcome' : ''}`}
                    >
                      <span className="demo-who">{line.who === 'you' ? 'You' : 'Saleslights Linda'}</span>
                      <p>{line.text}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="demo-steps" aria-label="The process this run followed">
                <p className="eyebrow">The process it followed</p>
                <ol>
                  {run.steps.map((s) => (
                    <li key={s.n} className={s.human ? 'is-human' : ''}>
                      <span className="demo-step-n">{s.n}</span>
                      <span className="demo-step-body">
                        <strong>{s.title}</strong>
                        <span className="muted small">{s.detail}</span>
                        {s.human && <span className="demo-human-tag">Human decision</span>}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="demo-outcome">
              <p className="eyebrow">{run.outcomeLabel}</p>
              <p>{run.outcome}</p>
            </div>

            <details className="demo-why">
              <summary>Why this example, and not a flashier one</summary>
              <p className="muted">{run.why}</p>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
}
