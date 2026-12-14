/**
 * Index — concept page (#/index/concept/<slug>[?level=foundational|intermediate|advanced]).
 * Text is written for Voyager Ventures (not a quotation) and is labelled so. Open questions are rendered
 * under an explicit "unresolved" label, separate from the established explanation.
 */
import { setQuery } from '@/shared/router';
import { conceptRoute, glossaryRoute, simulationRoute, type Concept, type Level } from '@/shared/knowledge/schema';
import { SourceLinks } from '@/ui/SourcesView';
import { getConcept, getSimulation, getTerm, trailFor } from './data';
import { DISCIPLINE_LABEL, LEVELS, resolveLevel } from './helpers';
import { Breadcrumbs, Empty, FidelityBadge } from './parts';
import { StatusBadge } from '@/ui/KnowledgeStatus';

const LEVEL_LABEL: Record<Level, string> = { foundational: 'Foundational', intermediate: 'Intermediate', advanced: 'Advanced' };

function ConceptLinks({ slugs, empty }: { slugs: string[]; empty: string }) {
  if (!slugs.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="ix-list">
      {slugs.map((s) => {
        const c = getConcept(s);
        return <li key={s}>{c ? <><a href={conceptRoute(s)}>{c.title}</a><span className="note"> — {c.summary}</span></> : <span className="note">{s} (page not written yet)</span>}</li>;
      })}
    </ul>
  );
}

export default function ConceptPage({ slug, level: requested }: { slug: string; level: Level }) {
  const c = getConcept(slug);
  if (!c) {
    return (
      <article className="ix-concept">
        <Breadcrumbs items={[{ label: 'Index', href: '#/index' }, { label: slug }]} />
        <h1>Concept not found</h1>
        <Empty>There is no concept page “{slug}”. Try the <a href="#/index/az">A–Z index</a>.</Empty>
      </article>
    );
  }
  const level = resolveLevel(requested, c.levels);
  const text = c.levels[level] ?? c.levels.foundational;
  const nodeId = c.taxonomy[c.taxonomy.length - 1];
  const trail = nodeId ? trailFor(nodeId) : [];

  return (
    <article className="ix-concept" aria-labelledby="ix-concept-title">
      <Breadcrumbs items={[
        { label: 'Index', href: '#/index' },
        ...trail.map((t) => ({ label: t.label, href: `#/index?node=${t.id}` })),
        { label: c.title },
      ]} />
      <header>
        <h1 id="ix-concept-title">{c.title}</h1>
        {c.aliases.length > 0 && <p className="note">Also called: {c.aliases.join(', ')}</p>}
        <p className="ix-summary">{c.summary}</p>
        {c.status && <p className="note">Status of this subject: <StatusBadge status={c.status} /></p>}
        <p className="ix-authorship">Explanation written for Voyager Ventures · {DISCIPLINE_LABEL[c.discipline]}</p>
      </header>

      <div className="chip-row ix-levels" role="group" aria-label="Explanation level">
        {LEVELS.map((l) => {
          const has = !!c.levels[l];
          return (
            <button key={l} type="button" className={`chip${l === level ? ' active' : ''}`} aria-pressed={l === level} disabled={!has}
              title={has ? undefined : 'Not written yet'} onClick={() => setQuery({ level: l === 'foundational' ? null : l })}>
              {LEVEL_LABEL[l]}
            </button>
          );
        })}
      </div>
      {level !== requested && <p className="note" role="status">The {requested} level is not written yet; showing {level}.</p>}

      <section className="ix-body" aria-label={`${LEVEL_LABEL[level]} explanation`}>
        {text.body.map((p, i) => <p key={i}>{p}</p>)}
        {text.steps?.length ? <><h2>Step by step</h2><ol>{text.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></> : null}
      </section>

      {c.crossField?.length ? (
        <section aria-labelledby="ix-cross" className="ix-cross">
          <h2 id="ix-cross">In other fields</h2>
          <p className="note">The same idea has its own page in another discipline. How it operates there, and how the two pages relate:</p>
          {c.crossField.map((x) => {
            const other = getConcept(x.concept);
            return (
              <div key={x.concept} className="ix-cross-item">
                <h3>
                  {DISCIPLINE_LABEL[x.discipline]}:{' '}
                  {other ? <a href={conceptRoute(other.slug)}>{other.title}</a> : <span>{x.concept}</span>}
                </h3>
                {x.text.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            );
          })}
        </section>
      ) : null}

      <ConceptExtras c={c} />

      <div className="ix-grid">
        <section aria-labelledby="ix-prereq"><h2 id="ix-prereq">Read first</h2><ConceptLinks slugs={c.prerequisites} empty="No prerequisites." /></section>
        <section aria-labelledby="ix-related"><h2 id="ix-related">Related</h2><ConceptLinks slugs={c.related} empty="No related concepts listed." /></section>
        <section aria-labelledby="ix-sims">
          <h2 id="ix-sims">Simulations</h2>
          {c.simulations.length ? (
            <ul className="ix-list">
              {c.simulations.map((s) => {
                const sim = getSimulation(s);
                return <li key={s}>{sim ? <><a href={simulationRoute(sim)}>{sim.title}</a> <FidelityBadge fidelity={sim.fidelity} /></> : <span className="note">{s} (not built yet)</span>}</li>;
              })}
            </ul>
          ) : <Empty>No simulation for this concept yet.</Empty>}
        </section>
        <section aria-labelledby="ix-views">
          <h2 id="ix-views">Views</h2>
          {c.views.length ? <ul className="ix-list">{c.views.map((v) => <li key={v.route}><a href={v.route}>{v.label}</a></li>)}</ul> : <Empty>No existing view covers this concept.</Empty>}
        </section>
      </div>

      <section aria-labelledby="ix-terms">
        <h2 id="ix-terms">Glossary terms</h2>
        {c.terms.length ? (
          <dl className="ix-terms">
            {c.terms.map((s) => {
              const t = getTerm(s);
              return <div key={s} className="ix-term"><dt><a href={glossaryRoute(s)}>{t?.term ?? s}</a></dt><dd>{t ? t.definition : <span className="note">definition not written yet</span>}</dd></div>;
            })}
          </dl>
        ) : <Empty>No glossary terms on this page.</Empty>}
      </section>

      <section aria-labelledby="ix-sources">
        <h2 id="ix-sources">Sources</h2>
        {c.sources.length ? <SourceLinks ids={c.sources} /> : <Empty>No source has been attached to this page yet.</Empty>}
      </section>
    </article>
  );
}

function ConceptExtras({ c }: { c: Concept }) {
  return (
    <>
      {c.analogy && (
        <section aria-labelledby="ix-analogy">
          <h2 id="ix-analogy">Analogy</h2>
          <p>{c.analogy.text}</p>
          <p className="note"><strong>Where the analogy breaks down:</strong> {c.analogy.limits}</p>
        </section>
      )}
      {c.examples?.length ? <section aria-labelledby="ix-ex"><h2 id="ix-ex">Examples</h2><ul>{c.examples.map((e, i) => <li key={i}>{e}</li>)}</ul></section> : null}
      {c.equations?.length ? (
        <section aria-labelledby="ix-eq">
          <h2 id="ix-eq">Equations</h2>
          {c.equations.map((eq, i) => (
            <figure key={i} className="ix-eq">
              {eq.name && <figcaption>{eq.name}</figcaption>}
              <code>{eq.expr}</code>
              <table className="ix-vars">
                <caption className="sr-only">Symbols in {eq.expr}</caption>
                <thead><tr><th scope="col">Symbol</th><th scope="col">Meaning</th><th scope="col">Unit</th></tr></thead>
                <tbody>{eq.variables.map((v) => <tr key={v.symbol}><td><code>{v.symbol}</code></td><td>{v.meaning}</td><td>{v.unit ?? '—'}</td></tr>)}</tbody>
              </table>
              {eq.validity && <p className="note"><strong>Valid when:</strong> {eq.validity}</p>}
            </figure>
          ))}
        </section>
      ) : null}
      {c.misconceptions?.length ? (
        <section aria-labelledby="ix-mis">
          <h2 id="ix-mis">Common misconceptions</h2>
          <dl className="ix-terms">{c.misconceptions.map((m, i) => <div key={i} className="ix-term"><dt>“{m.claim}”</dt><dd>{m.correction}</dd></div>)}</dl>
        </section>
      ) : null}
      {c.history?.length ? (
        <section aria-labelledby="ix-hist">
          <h2 id="ix-hist">History</h2>
          <ul>{c.history.map((h, i) => <li key={i}>{h.text} <SourceLinks ids={[h.source]} /></li>)}</ul>
        </section>
      ) : null}
      {c.evidence?.length ? (
        <section aria-labelledby="ix-evidence">
          <h2 id="ix-evidence">Status of knowledge</h2>
          <p className="note">Each statement is labelled with how settled it is. Established findings and open or interpretive claims are kept apart.</p>
          <ul className="ks-ledger">{c.evidence.map((e, i) => (
            <li key={i} className={`ks-row-${e.status}`}><StatusBadge status={e.status} />{e.text} <SourceLinks ids={e.sources} />
              {e.caveat ? <span className="ks-caveat">Limits: {e.caveat}</span> : null}</li>
          ))}</ul>
        </section>
      ) : null}
      {c.openQuestions?.length ? (
        <section aria-labelledby="ix-open" className="ix-open">
          <h2 id="ix-open">Open questions <span className="ix-kind">unresolved</span></h2>
          <p className="note">Active research or debate; not established science.</p>
          <ul>{c.openQuestions.map((q, i) => <li key={i}>{q}</li>)}</ul>
        </section>
      ) : null}
    </>
  );
}
