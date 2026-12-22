'use client';

/**
 * Saleslights Linda — the demo panel.
 *
 * Modelled on the chat-led product demo approach, with one deliberate
 * difference: a slim icon rail down the left side, so the panel reads as a
 * platform rather than as a chatbot.
 *
 * STEPWISE PLAYBACK. The run advances one step at a time under the reader's
 * control instead of dumping the whole transcript at once: each advance
 * reveals the next message AND marks the matching step in the rail, so the
 * conversation and the process move together. It is click-driven and never
 * auto-plays, which is also why it needs no `prefers-reduced-motion`
 * special-casing — nothing moves unless the reader asks it to.
 *
 * The LAYOUT is deliberately unchanged from the reviewed design: same shell,
 * same rail, same split, same step rail, same outcome block. Only the
 * disclosure paragraph was removed and the playback controls added.
 *
 * WHERE THE WORKFLOW GOES, AND WHY. The process sits BESIDE the transcript as
 * a numbered step rail, not inline and not collapsed:
 *  - Inline doubles the message count and buries the conversation under
 *    machinery.
 *  - Collapsed behind a disclosure hides the single most persuasive thing on
 *    the page from a buyer who came specifically to see the process.
 *  - Beside it, the transcript stays readable as a conversation while the
 *    steps stay legible as a process, and the human-decision step can be
 *    marked where it is impossible to miss.
 * Below 980px the rail stacks under the transcript in source order, so the
 * reading order is request, conversation, process, outcome either way.
 *
 * Honesty: the section is labelled "Demonstration" in its own eyebrow, carries
 * no client name and no metric, and every run ends at a human decision.
 */

import { useState } from 'react';
import { RAIL, RUNS } from '../content/linda';

export default function LindaDemo() {
  const [activeId, setActiveId] = useState(RUNS[0].id);
  const [surface, setSurface] = useState('workflows');
  const [shown, setShown] = useState(1);
  const run = RUNS.find((r) => r.id === activeId) || RUNS[0];
  const total = run.transcript.length;
  const atEnd = shown >= total;

  /* Switching run resets playback: a half-played run under a new heading reads
     as a rendering bug. */
  function pick(id) {
    setActiveId(id);
    setShown(1);
  }

  return (
    <div className="linda-demo">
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
                onClick={() => pick(r.id)}
                onKeyDown={(event) => {
                  const i = RUNS.findIndex((x) => x.id === activeId);
                  if (event.key === 'ArrowRight') pick(RUNS[(i + 1) % RUNS.length].id);
                  if (event.key === 'ArrowLeft') pick(RUNS[(i - 1 + RUNS.length) % RUNS.length].id);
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
                <ol className="demo-transcript" aria-live="polite">
                  {run.transcript.slice(0, shown).map((line, i) => (
                    <li
                      key={`${run.id}-${i}`}
                      className={`demo-line demo-${line.who}${line.outcome ? ' demo-line-outcome' : ''}`}
                    >
                      <span className="demo-who">{line.who === 'you' ? 'You' : 'Saleslights Linda'}</span>
                      <p>{line.text}</p>
                    </li>
                  ))}
                </ol>

                <div className="demo-controls">
                  <p className="demo-progress">Step {shown} of {total}</p>
                  <div className="demo-buttons">
                    <button
                      type="button"
                      className="button demo-next"
                      onClick={() => (atEnd ? setShown(1) : setShown(shown + 1))}
                    >
                      {atEnd ? 'Run it again' : 'Next step'}
                    </button>
                    <button
                      type="button"
                      className="text-link demo-back"
                      onClick={() => setShown(Math.max(1, shown - 1))}
                      disabled={shown === 1}
                    >
                      Back
                    </button>
                    {!atEnd && (
                      <button type="button" className="text-link demo-skip" onClick={() => setShown(total)}>
                        Skip to the end
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="demo-steps" aria-label="The process this run followed">
                <p className="eyebrow">The process it followed</p>
                <ol>
                  {run.steps.map((s, i) => {
                    const state = i < shown - 1 ? 'is-done' : i === shown - 1 ? 'is-current' : 'is-ahead';
                    return (
                      <li key={s.n} className={`${s.human ? 'is-human ' : ''}${state}`}>
                        <span className="demo-step-n" aria-hidden="true">{s.n}</span>
                        <span className="demo-step-body">
                          <strong>{s.title}</strong>
                          <span className="muted small">{s.detail}</span>
                          {s.human && <span className="demo-human-tag">Human decision</span>}
                        </span>
                      </li>
                    );
                  })}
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
