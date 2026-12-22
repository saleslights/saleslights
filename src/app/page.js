import Link from 'next/link';
import LindaDemo from '../components/LindaDemo';
import LindaConnectionMap from '../components/LindaConnectionMap';
import ContactForm from '../components/ContactForm';
import BookInvoiceForm from '../components/BookInvoiceForm';
import JsonLd, { ORG_ID } from '../components/JsonLd';
import { MAP_PAYLOAD } from '../content/linda';
import { BOOK, LINDA, SURFACES } from '../content/site';
import { pageMeta } from '../content/seo';
import { absolute } from '../lib/env';

export const metadata = pageMeta('/');

export default function LindaPlatform() {
  return (
    <>
      <section className="hero linda-hero" id="platform">
        <div className="wrap hero-grid">
          <div className="hero-title">
            <p className="eyebrow">SALESLIGHTS LINDA · THE AI AGENT PLATFORM</p>
            <h1>Saleslights Linda</h1>
          </div>
          <div className="hero-copy">
            <p className="lede">{LINDA.lede}</p>
            <p className="human-boundary">AI executes defined work. People own the decisions.</p>
            <div className="actions">
              <a className="button" href="#demo">See it work</a>
              <a className="text-link" href="#deploy">How it is deployed</a>
            </div>
          </div>
        </div>
      </section>

      <section className="section tight white" id="demo">
        <div className="wrap">
          <div className="split top demo-intro">
            <div className="copy">
              <p className="eyebrow">Demonstration</p>
              <h2>Three runs, start to finish.</h2>
            </div>
            <div className="copy">
              <p className="lede">
                One from operations, one from sales, one from IT. Each shows the request, the
                process it followed and what the business actually got, including where it stopped
                and asked a person.
              </p>
            </div>
          </div>
          <LindaDemo />
        </div>
      </section>

      <section className="section" id="map">
        <div className="wrap">
          <div className="split top">
            <div className="copy">
              <p className="eyebrow">Connected work</p>
              <h2>Nothing runs on its own.</h2>
            </div>
            <div className="copy">
              <p className="lede">
                Workflows depend on skills, skills depend on connected systems, and a gap anywhere
                shows up as work that quietly stops. The map makes those dependencies visible.
              </p>
            </div>
          </div>
          <LindaConnectionMap
            payload={MAP_PAYLOAD}
            caption="An illustrative example of workflows, skills, agents and connected systems, not a customer’s workspace. Drag to rotate, scroll to zoom, or use the arrow keys."
          />
        </div>
      </section>

      <section className="section white" id="surfaces">
        <div className="wrap">
          <p className="eyebrow">What is in the platform</p>
          <h2>The surfaces Linda works across.</h2>
          <div className="domains">
            {SURFACES.map(([name, outcome, detail], i) => (
              <div className="domain" key={name}>
                <span className="idx">{String(i + 1).padStart(2, '0')}</span>
                <h3>{name}</h3>
                <p className="out">{outcome}</p>
                <p className="muted small">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section soft" id="deploy">
        <div className="wrap split top">
          <div className="copy">
            <p className="eyebrow">Deployment</p>
            <h2>Your own instance, not a seat in ours.</h2>
            <p className="lede">{LINDA.deployLede}</p>
            <p className="muted">
              Customer deployments follow the pattern <code>saleslightslinda.&lt;customername&gt;.com</code>.
              Sherpa&rsquo;s runs at <code>saleslightslinda.thesherpa.us</code>.
            </p>
          </div>
          <div className="copy">
            <div className="deploy-points">
              {LINDA.deployPoints.map(([h, p]) => (
                <div key={h}>
                  <h3>{h}</h3>
                  <p className="muted">{p}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="questions">
        <div className="wrap">
          <p className="eyebrow">Straight answers</p>
          <h2>What people ask first.</h2>
          <div className="faq">
            {LINDA.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p className="muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* The paid working session. /book/ was retired in the teardown, so this
          block is its surviving surface and the ONLY place a price appears. */}
      <section className="section soft" id="book">
        <div className="wrap split top">
          <div className="copy">
            <p className="eyebrow">Work with Nick directly</p>
            <h2>{BOOK.name}.</h2>
            <p className="lede">{BOOK.summary}</p>
            <p className="price">{BOOK.price}<small>{BOOK.duration} working session</small></p>
            <ol className="steps">
              {BOOK.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
          <div className="copy">
            <p className="eyebrow">Good for</p>
            <ul className="checks">
              {BOOK.goodFor.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <BookInvoiceForm />
          </div>
        </div>
      </section>

      <section className="closing" id="contact">
        <div className="wrap closing-inner">
          <div>
            <h2>Bring us the work.</h2>
            <p className="lede">
              Tell us what the business actually does each week. If Saleslights Linda fits, we will
              say how we would deploy it. If it does not, we will say that instead.
            </p>
            <p className="muted small">
              Prefer to talk it through first?{' '}
              <a className="text-link" href={LINDA.introCall} rel="noopener">Book an intro call</a>.
            </p>
            <p className="muted small">
              Nick Krause leads the work. <Link className="text-link" href="/about/">About Saleslights</Link>.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>

      <JsonLd data={{
        '@type': 'SoftwareApplication',
        name: 'Saleslights Linda',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        url: absolute('/'),
        publisher: { '@id': ORG_ID },
        description: LINDA.schemaDescription,
      }} />
    </>
  );
}
