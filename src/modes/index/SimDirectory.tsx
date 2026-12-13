/** Index — simulation directory (#/index/sims), grouped by discipline, each with its fidelity badge. */
import { useMemo, useState } from 'react';
import { conceptRoute, simulationRoute, type Fidelity } from '@/shared/knowledge/schema';
import { SourceLinks } from '@/ui/SourcesView';
import { SIMULATIONS, getConcept } from './data';
import { DISCIPLINE_LABEL, FIDELITY_HINT, FIDELITY_LABEL, groupByDiscipline, matchesQuery } from './helpers';
import { Empty, FidelityBadge } from './parts';

const FIDELITIES: Fidelity[] = ['quantitative', 'qualitative', 'conceptual'];

export default function SimDirectory() {
  const [q, setQ] = useState('');
  const [fid, setFid] = useState<Fidelity | null>(null);
  const groups = useMemo(() => groupByDiscipline(SIMULATIONS.filter((s) =>
    (!fid || s.fidelity === fid) && matchesQuery(q, s.title, s.summary, s.keywords))), [q, fid]);

  return (
    <div className="ix-sims">
      <div className="ix-tools">
        <input type="search" className="text-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter simulations" aria-label="Filter simulations" />
        <div className="chip-row" role="group" aria-label="Fidelity">
          <button type="button" className={`chip${fid === null ? ' active' : ''}`} aria-pressed={fid === null} onClick={() => setFid(null)}>All</button>
          {FIDELITIES.map((f) => (
            <button key={f} type="button" className={`chip${fid === f ? ' active' : ''}`} aria-pressed={fid === f} title={FIDELITY_HINT[f]} onClick={() => setFid(f)}>{FIDELITY_LABEL[f]}</button>
          ))}
        </div>
      </div>
      <dl className="ix-legend note">
        {FIDELITIES.map((f) => <div key={f}><dt><FidelityBadge fidelity={f} /></dt><dd>{FIDELITY_HINT[f]}</dd></div>)}
      </dl>
      {groups.length === 0 ? <Empty>{SIMULATIONS.length ? 'No simulation matches this filter.' : 'No simulations have been registered yet.'}</Empty> : groups.map((g) => (
        <section key={g.discipline} className="ix-bucket" aria-labelledby={`sim-h-${g.discipline}`}>
          <h2 id={`sim-h-${g.discipline}`}>{DISCIPLINE_LABEL[g.discipline]}</h2>
          <ul className="ix-cards">
            {g.sims.map((s) => (
              <li key={s.slug} className="ix-card">
                <div className="ix-card-head">
                  <a href={simulationRoute(s)}>{s.title}</a>
                  <FidelityBadge fidelity={s.fidelity} />
                  {s.existingRoute && <span className="ix-kind">existing view</span>}
                </div>
                <p>{s.summary}</p>
                {s.concepts.length > 0 && (
                  <p className="note">Demonstrates: {s.concepts.map((slug, i) => {
                    const c = getConcept(slug);
                    return <span key={slug}>{i > 0 && ', '}{c ? <a href={conceptRoute(slug)}>{c.title}</a> : slug}</span>;
                  })}</p>
                )}
                {s.limitations.length > 0 && (
                  <details>
                    <summary className="note">Limitations ({s.limitations.length})</summary>
                    <ul className="note">{s.limitations.map((l, i) => <li key={i}>{l}</li>)}</ul>
                  </details>
                )}
                {s.sources.length > 0 && <p className="note">Sources: <SourceLinks ids={s.sources} /></p>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
