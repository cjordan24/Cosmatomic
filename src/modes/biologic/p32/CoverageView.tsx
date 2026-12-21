/**
 * Anatomy coverage — #/biologic/body?do=coverage&sp=<animal>&sys=<system>   (Phase 32, Stage 8)
 *
 * What the app holds for each of the 8 animals and each body system: a 3D model, a 2D schematic at a quoted size, or
 * a structure named in the sources but not drawn. Derived from body.json and life-zoom.json (./coverage.ts); the page
 * states its resolution limits. It does not show other species' anatomy: no species-specific meshes exist here, and
 * the human meshes are never rescaled to stand in for another animal.
 */
import { useMemo } from 'react';
import { navigate, setQuery, useRoute } from '@/shared/router';
import { ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { ANIMALS } from '../zoom/lifeZoom';
import { STATUS_LABEL, STATUS_MARK, SYSTEMS, anatomyCoverage, countStatus, coverageGrid, resolutionLimits, type CoverageItem, type CoverageStatus, type SystemName } from './coverage';
import './p32bio.css';

const STATUSES: CoverageStatus[] = ['present', 'schematic', 'missing'];

function linkFor(it: CoverageItem): string | null {
  if (it.status === 'present') {
    const sel = it.structure === 'kidney' ? 'right-kidney' : it.structure === 'lungs' ? 'right-lung' : it.structure;
    return `/biologic/body?sel=${sel}`;
  }
  return it.zoomId ? `/biologic/zoom?animal=${it.animal}&sel=${it.zoomId}` : null;
}

export default function CoverageView() {
  const { query } = useRoute();
  const sp = ANIMALS.some((a) => a.id === query.get('sp')) ? query.get('sp')! : 'all';
  const sys = (SYSTEMS as readonly string[]).includes(query.get('sys') ?? '') ? (query.get('sys') as SystemName) : 'all';
  const items = useMemo(() => anatomyCoverage(), []);
  const grid = useMemo(() => coverageGrid(items), [items]);
  const rows = sp === 'all' ? grid : grid.filter((r) => r.animal === sp);
  const listed = items.filter((it) => (sp === 'all' || it.animal === sp) && (sys === 'all' || it.system === sys));
  const counts = countStatus(listed);
  const limits = resolutionLimits();
  const pick = (a: string, s: string) => setQuery({ sp: a === 'all' ? null : a, sys: s === 'all' ? null : s });

  return (
    <div className="center-stage bio32-stage" data-testid="biologic-p32-coverage">
      <h1>Anatomy coverage: what this app holds <ProvenanceBadge cls="derived" title="Counted from body.json and life-zoom.json" /></h1>
      <p className="note" style={{ maxWidth: 900 }}>
        For each animal and body system: {STATUSES.map((s) => <span key={s} className={`bio32-st-${s}`}>{STATUS_MARK[s]} {STATUS_LABEL[s]} </span>)}.
        Full multi-species 3D anatomy would need verified species-specific models, which the app does not have; this table shows the gap instead of filling it with rescaled human organs.
        <SourceLinks ids={['bodyparts3d', 'seer-training']} />
      </p>
      <div className="bio32-row" role="group" aria-label="Coverage filters">
        <label>Animal <select value={sp} onChange={(e) => pick(e.target.value, sys)} data-testid="biologic-p32-coverage-animal">
          <option value="all">All 8 animals</option>
          {ANIMALS.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select></label>
        <label>System <select value={sys} onChange={(e) => pick(sp, e.target.value)} data-testid="biologic-p32-coverage-system">
          <option value="all">All systems</option>
          {SYSTEMS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select></label>
        <button className="chip" onClick={() => pick('all', 'all')} data-testid="biologic-p32-coverage-reset">Reset</button>
        <button className="chip" onClick={() => navigate('/biologic/body')}>← The human body (3D)</button>
        <button className="chip" onClick={() => navigate('/biologic/zoom?do=journey')}>Heart → vessel → blood cell →</button>
        <a href="#/biologic/cells?do=division">Cell division in 3D</a>
        <a href="#/sim/game-of-life?p=biologic" data-testid="biologic-p32-life">Game of Life experiment</a> · <a href="#/sim/game-of-life?p=biologic-coverage" data-testid="biologic-s9-coverage-life">Game of Life experiment (this page)</a>
      </div>
      <dl className="kv" aria-label="Coverage counts" data-testid="biologic-p32-coverage-counts">
        <dt>Named structures shown</dt><dd>{listed.length}</dd>
        {STATUSES.map((s) => <span key={s} style={{ display: 'contents' }}><dt className={`bio32-st-${s}`}>{STATUS_MARK[s]} {STATUS_LABEL[s]}</dt><dd data-status={s}>{counts[s]}</dd></span>)}
      </dl>

      <div className="bio32-card bio32-scroll">
        <table className="bio32-table" aria-label="Coverage by animal and system: 3D model / 2D schematic / named, not drawn">
          <thead><tr><th scope="col">Animal</th>{SYSTEMS.map((s) => <th key={s} scope="col" className="n">{s}</th>)}<th scope="col" className="n">Total ● / ◐ / ○</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.animal}>
                <th scope="row">{r.label}</th>
                {SYSTEMS.map((s) => {
                  const c = countStatus(r.cells[s]);
                  const active = sp === r.animal && sys === s;
                  return (
                    <td key={s} className={`n ${r.cells[s].length ? '' : 'empty'}`} data-cell={`${r.animal}:${s}`}>
                      {r.cells[s].length ? (
                        <button className={`link-btn ${active ? 'active' : ''}`} aria-pressed={active} onClick={() => pick(r.animal, s)} aria-label={`${r.label}, ${s}: ${c.present} 3D, ${c.schematic} schematic, ${c.missing} not drawn`}>
                          <span className="bio32-st-present">{c.present}</span>/<span className="bio32-st-schematic">{c.schematic}</span>/<span className="bio32-st-missing">{c.missing}</span>
                        </button>
                      ) : <span title="no structure of this system named in the sources read">none named</span>}
                    </td>
                  );
                })}
                <td className="n">{r.totals.present} / {r.totals.schematic} / {r.totals.missing}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bio32-grid">
        <section className="bio32-card" aria-labelledby="cov-list-h">
          <h2 id="cov-list-h">Named structures{sp !== 'all' ? ` · ${ANIMALS.find((a) => a.id === sp)!.label}` : ''}{sys !== 'all' ? ` · ${sys}` : ''}</h2>
          <div className="bio32-scroll" style={{ maxHeight: 360 }}>
            <table className="bio32-table" data-testid="biologic-p32-coverage-list">
              <thead><tr><th scope="col">Animal</th><th scope="col">Structure</th><th scope="col">Level</th><th scope="col">Status</th><th scope="col">Basis</th></tr></thead>
              <tbody>
                {listed.map((it) => {
                  const to = linkFor(it);
                  return (
                    <tr key={`${it.animal}:${it.structure}`} data-status={it.status}>
                      <td>{ANIMALS.find((a) => a.id === it.animal)!.label}</td>
                      <td>{to ? <button className="link-btn" onClick={() => navigate(to)}>{it.label}</button> : it.label}</td>
                      <td>{it.level}</td>
                      <td className={`bio32-st-${it.status}`}>{STATUS_MARK[it.status]} {STATUS_LABEL[it.status]}</td>
                      <td className="note">{it.basis}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
        <section className="bio32-card" aria-labelledby="cov-lim-h">
          <h2 id="cov-lim-h">Resolution limits</h2>
          <ul style={{ margin: 0, paddingLeft: 18 }} data-testid="biologic-p32-coverage-limits">{limits.map((l) => <li key={l} className="note">{l}</li>)}</ul>
          <p className="note">The system columns are this page’s filing of the structures (SEER’s ten systems, “Ten major systems compose the human body”, plus Integument and Other), not a sourced classification. Sense organs are filed under Nervous.</p>
          <h3>How to read it</h3>
          <ol className="bio32-guide">
            <li>Pick an animal: its row shows how many structures of each system are modelled in 3D (●), drawn as 2D schematics at a quoted size (◐) or only named (○).</li>
            <li>Pick a cell or a system: the list shows every named structure and why it has that status.</li>
            <li>Open a structure: 3D ones open in the human body model, 2D ones in the life zoom at their quoted size.</li>
          </ol>
        </section>
      </div>
    </div>
  );
}
