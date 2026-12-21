/**
 * Gravity sandbox · baseline vs one change (Phase 32, Cosmic, Stage 8).
 *
 *   #/cosmic/sandbox?do=compare&scenario=<id>&chg=<speed|mass|remove>&on=<body>&k=<factor>&show=<both|base|changed>&i=<sample>
 *
 * Opened from a planet selected on the Universe Map ("Open in the gravity sandbox"). Two copies of the same starting
 * state are integrated by the sandbox's own Newtonian N-body integrator (compare.ts → nbody.ts): the baseline, drawn
 * ghosted, and a copy with ONE condition changed. The readout compares the subject's period, closest and farthest
 * distance and whether it stays bound. Starts paused. Everything in the address is shareable; nothing is stored or sent.
 */
import { lazy, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { SourceLinks } from '@/ui/SourcesView';
import { ProvenanceBadge } from '@/ui/components';
import { SCENARIOS, getScenario, DEFAULT_SCENARIO } from './compareScenarios';
import {
  COMPARE_EPOCH_JD, MASS_FACTORS, SPEED_MAX, SPEED_MIN, changeLabel, compareRuns, fmtDuration, normaliseChange, pctChange, summarise,
  type ChangeKind, type Comparison, type RunResult,
} from './compare';
import '@/shared/simulation/sim.css';
import './compare.css';

const Compare3D = lazy(() => import('./Compare3D'));

export type Show = 'both' | 'base' | 'changed';
export type P3 = [number, number, number];
export interface DrawPath { id: string; name: string; color: string; pts: P3[]; now: P3 | null }
export interface DrawModel { extentAu: number; base: DrawPath[]; changed: DrawPath[]; subject: string; centreName: string | null; offFrame: string[] }

/** frame the subject's orbit; cut each drawn path where it first leaves the frame (an escaping body keeps going) */
export function drawModel(cmp: Comparison, i: number): DrawModel {
  const { base, changed, sc } = cmp;
  const extentAu = 1.15 * Math.max(base.maxAu, Math.min(changed.maxAu, 2.5 * base.maxAu), sc.id === 'binary' ? 3 : 0);
  const clip = 1.6 * extentAu;
  const offFrame = new Set<string>();
  const mk = (r: RunResult): DrawPath[] => Object.keys(r.paths).map((id) => {
    const all = r.paths[id];
    const pts: P3[] = [];
    for (const p of all) { if (!p) break; if (Math.hypot(p[0], p[1], p[2]) > clip) { offFrame.add(r.names[id]); break; } pts.push(p); }
    const at = all[Math.min(i, all.length - 1)];
    return { id, name: r.names[id], color: r.colors[id] || '#ccc', pts, now: at && Math.hypot(at[0], at[1], at[2]) <= clip ? at : null };
  });
  return { extentAu, base: mk(base), changed: mk(changed), subject: sc.subject, centreName: sc.centre ? base.names[sc.centre] : null, offFrame: [...offFrame] };
}

/** top view (the 2D fallback): x to the right, y up, same frame and the same paths as the 3D scene */
function FlatCompare({ dm, show, label }: { dm: DrawModel; show: Show; label: string }) {
  const W = 600, S = W / 2 / (dm.extentAu * 1.05);
  const X = (p: P3) => W / 2 + p[0] * S, Y = (p: P3) => W / 2 - p[1] * S;
  const poly = (p: DrawPath) => p.pts.map((q) => `${X(q).toFixed(1)},${Y(q).toFixed(1)}`).join(' ');
  return (
    <svg className="cmp-flat" viewBox={`0 0 ${W} ${W}`} role="img" aria-label={label} data-testid="cosmic-p32-flat">
      <rect x={0} y={0} width={W} height={W} fill="#020309" />
      <circle cx={W / 2} cy={W / 2} r={3} fill="#888" />
      {show !== 'changed' && dm.base.map((p) => (
        <g key={`b-${p.id}`} opacity={0.45}>
          <polyline points={poly(p)} fill="none" stroke={p.color} strokeWidth={1.5} strokeDasharray="6 5" />
          {p.now && <circle cx={X(p.now)} cy={Y(p.now)} r={p.id === dm.subject ? 6 : 5} fill="none" stroke={p.color} strokeWidth={1.5} />}
        </g>
      ))}
      {show !== 'base' && dm.changed.map((p) => (
        <g key={`c-${p.id}`}>
          <polyline points={poly(p)} fill="none" stroke={p.color} strokeWidth={2.2} />
          {p.now && <circle cx={X(p.now)} cy={Y(p.now)} r={p.id === dm.subject ? 6 : 5} fill={p.color} />}
          {p.now && <text x={X(p.now) + 8} y={Y(p.now) - 8} fontSize={14} fill="#e6ecff">{p.name}</text>}
        </g>
      ))}
      <text x={10} y={W - 10} fontSize={12} fill="#9aa6c8">{`Top view · frame ${(dm.extentAu * 2).toPrecision(3)} au across`}</text>
    </svg>
  );
}

const STEPS = [
  'Read the scenario: which bodies, where they start, and what is simplified.',
  'Press Play (or drag Time). The baseline (dashed, faint) and the changed copy (solid) start from the same state.',
  'Change ONE condition: a mass, the starting speed, or remove a body.',
  'Compare the readout: period, closest and farthest distance, bound or not. The sentence under it says what changed.',
  'Reset returns to the default change; the address keeps the scenario and your change, so a reload or a shared link shows the same run.',
];

const fmtAu = (v: number | null) => (v === null || !Number.isFinite(v) ? '—' : `${v.toPrecision(4)} au`);
const fmtD = (v: number | null) => (v === null ? '—' : fmtDuration(v));
const fmtPct = (v: number | null) => (v === null ? '' : Math.abs(v) < 0.005 ? '0 %' : `${v > 0 ? '+' : ''}${Math.abs(v) < 1 ? v.toFixed(3) : v.toFixed(1)} %`);
const outcomeWord = (r: RunResult) => (r.outcome === 'bound' ? 'Bound (stays in orbit)' : r.outcome === 'collision' ? 'Collides' : 'Escapes / unbound');

export default function CompareView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [scenario, setScenario] = useState(() => getScenario(q.str('scenario', DEFAULT_SCENARIO)).id);
  const sc = getScenario(scenario);
  const [change, setChange] = useState(() => normaliseChange(sc, { kind: q.str('chg', 'speed') as ChangeKind, on: q.str('on', ''), k: q.num('k', NaN) }));
  const [show, setShow] = useState<Show>(() => q.str('show', 'both', ['both', 'base', 'changed']) as Show);
  const [i, setI] = useState(() => Math.round(q.num('i', 0, 0, 10_000)));
  const [playing, setPlaying] = useState(false);
  const [flat, setFlat] = useState(false);

  // the run follows the settled value, so dragging the speed slider stays responsive
  const settled = useDeferredValue(useMemo(() => ({ scenario, change }), [scenario, change]));
  const cmp = useMemo(() => compareRuns(settled.scenario, settled.change), [settled]);
  const n = cmp.base.tDays.length;
  const idx = Math.min(i, n - 1);
  const dm = useMemo(() => drawModel(cmp, idx), [cmp, idx]);

  useEffect(() => {
    q.write({ do: 'compare', scenario, chg: change.kind, on: change.kind === 'speed' ? null : change.on, k: change.kind === 'remove' ? null : change.k, show, i: idx },
      { scenario: DEFAULT_SCENARIO, chg: 'speed', k: change.kind === 'speed' ? 1.2 : NaN, show: 'both', i: 0 });
  }, [scenario, change, show, idx]); // eslint-disable-line react-hooks/exhaustive-deps

  // playback: one sample per tick; stops at the end
  const timer = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    timer.current = window.setInterval(() => setI((x) => { if (x >= n - 1) { setPlaying(false); return n - 1; } return x + 1; }), 50);
    return () => { if (timer.current !== null) window.clearInterval(timer.current); };
  }, [playing, n]);

  const pickScenario = (id: string) => { const s = getScenario(id); setScenario(s.id); setChange((c) => normaliseChange(s, c)); setI(0); setPlaying(false); };
  const setKind = (kind: ChangeKind) => { setChange(normaliseChange(sc, { kind, on: kind === 'mass' ? sc.subject : undefined })); setI(0); };
  const reset = () => { setPlaying(false); setI(0); setChange(normaliseChange(sc, { kind: 'speed', k: 1.2 })); setShow('both'); setFlat(false); };

  const names = cmp.base.names;
  const subName = names[sc.subject];
  const tNow = cmp.base.tDays[idx];
  const derived = sc.provenance === 'derived';
  const summary = summarise(cmp);
  const lab = changeLabel(cmp.change, names);

  const description = [
    `${sc.name}. Baseline and changed copy (${lab}) seen from above the orbital plane, at ${fmtDuration(tNow)} of ${fmtDuration(cmp.horizonDays)}.`,
    `${subName} is ${fmtAu(cmp.base.dist[idx])} from ${dm.centreName ?? 'the centre'} in the baseline and ${fmtAu(cmp.changed.dist[idx])} in the changed run.`,
    dm.offFrame.length ? `Outside this frame: ${dm.offFrame.join(', ')}.` : '',
    summary,
  ].filter(Boolean).join(' ');

  const three = has3D && !flat;
  const flatView = <FlatCompare dm={dm} show={show} label={description} />;
  const pBase = cmp.base.periodDays, pChg = cmp.changed.periodDays;
  const step = Math.min(STEPS.length - 1, idx > 0 ? (cmp.change.kind === 'speed' && cmp.change.k === 1.2 ? 1 : 3) : (cmp.change.kind === 'speed' && cmp.change.k === 1.2 ? 0 : 2));

  return (
    <div className="center-stage cmp-stage" data-testid="cosmic-p32-compare">
      <div className="stage-head">
        <h1>Gravity sandbox · baseline vs one change</h1>
        <p className="note">Change one condition of a real starting state and watch both trajectories in the same scene. Both runs use the sandbox’s Newtonian N-body integrator (Yoshida 4th order, fixed step, collisions as mergers).</p>
        <p className="note">
          <a href="#/cosmic/map">← Universe Map</a>{' · '}
          <a href={`#/cosmic/sandbox?preset=${sc.id === 'binary' ? 'binary' : 'inner'}`}>Open the full sandbox</a>{' · '}
          <a href="#/sim/game-of-life?p=cosmic" data-testid="cosmic-p32-gol">Game of Life experiment</a>{' · '}
          <a href="#/sim/game-of-life?p=cosmic-sandbox" data-testid="cosmic-s9-sandbox-life">Game of Life experiment: a disturbed still life</a>
        </p>
      </div>

      <div className="cmp-grid">
        <div>
          <div className="cmp-scene" data-testid="cosmic-p32-scene" data-renderer={three ? '3d' : '2d'}>
            {three ? (
              <Suspense fallback={flatView}>
                <Compare3D description={description} fallback={flatView} dm={dm} show={show} />
              </Suspense>
            ) : flatView}
          </div>
          <ul className="cmp-key" aria-label="Key">
            <li><span className="cmp-swatch ghost" aria-hidden="true" />Baseline (dashed, faint)</li>
            <li><span className="cmp-swatch" aria-hidden="true" />Changed: {lab}</li>
            {dm.base.map((p) => <li key={p.id}><span style={{ color: p.color }} aria-hidden="true">●</span> {p.name}</li>)}
          </ul>
          {dm.offFrame.length > 0 && <p className="note">Outside this frame (paths cut where they leave it): {dm.offFrame.join(', ')}.</p>}

          <div className="cmp-row" role="group" aria-label="Playback">
            <button className="chip" data-testid="cosmic-p32-play" aria-pressed={playing} onClick={() => { if (idx >= n - 1) setI(0); setPlaying((p) => !p); }}>{playing ? '❚❚ Pause' : '▶ Play'}</button>
            <button className="chip" data-testid="cosmic-p32-reset" onClick={reset}>Reset</button>
            <label style={{ flex: '1 1 220px' }}>Time
              <input type="range" min={0} max={n - 1} step={1} value={idx} data-testid="cosmic-p32-time" aria-valuetext={`${fmtDuration(tNow)} of ${fmtDuration(cmp.horizonDays)}`}
                onChange={(e) => { setPlaying(false); setI(Number(e.target.value)); }} />
            </label>
            <span className="mono" data-testid="cosmic-p32-t">{fmtDuration(tNow)}</span>
          </div>
          <div className="cmp-row">
            <label>Show
              <select value={show} onChange={(e) => setShow(e.target.value as Show)} data-testid="cosmic-p32-show">
                <option value="both">Both runs</option><option value="base">Baseline only</option><option value="changed">Changed only</option>
              </select>
            </label>
            {has3D && <label><input type="checkbox" checked={flat} onChange={(e) => setFlat(e.target.checked)} data-testid="cosmic-p32-flat-toggle" />Flat view (from above)</label>}
          </div>
        </div>

        <div className="cmp-side">
          <section className="cmp-box" aria-labelledby="cmp-scn-h">
            <h2 id="cmp-scn-h">Scenario</h2>
            <div className="cmp-row">
              <label htmlFor="cmp-scenario">Objects</label>
              <select id="cmp-scenario" value={scenario} onChange={(e) => pickScenario(e.target.value)} data-testid="cosmic-p32-scenario" style={{ flex: 1 }}>
                {SCENARIOS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="cmp-row"><ProvenanceBadge cls={derived ? 'derived' : 'hypothetical'} title={derived ? 'Starting state from the Explore ephemeris' : 'Textbook configuration'} /><span className="badge">Changed run: hypothetical</span></div>
            <p className="cmp-illus" data-testid="cosmic-p32-illustrative">
              {derived
                ? <>Illustrative, simplified initial conditions: only three bodies ({sc.bodies.map((b) => names[b] ?? b).join(', ')}). Starting positions and velocities come from the Explore ephemeris (JPL approximate elements) at J2000.0 (JD {COMPARE_EPOCH_JD}); the other planets, moons, tides and relativity are left out, so the baseline is close to, but not, the real orbit.</>
                : <>Hypothetical: a textbook configuration (two 1 M☉ stars 0.5 au apart, an Earth-mass planet at 3 au), not a real star system. Distances are measured from the fixed starting barycentre.</>}
            </p>
            <p className="note" style={{ fontSize: 11 }}>{derived ? <>Sources: <SourceLinks ids={['jpl-approx-planets', 'nssdc-factsheet']} /></> : 'Source: none (textbook configuration).'}</p>
          </section>

          <section className="cmp-box" aria-labelledby="cmp-chg-h">
            <h2 id="cmp-chg-h">Change one condition</h2>
            <div className="cmp-row" role="radiogroup" aria-label="Which condition">
              {([['speed', `${subName}’s starting speed`], ['mass', 'A body’s mass'], ['remove', 'Remove a body']] as [ChangeKind, string][]).map(([k, l]) => (
                <label key={k}><input type="radio" name="cmp-kind" value={k} checked={change.kind === k} onChange={() => setKind(k)} data-testid={`cosmic-p32-kind-${k}`} />{l}</label>
              ))}
            </div>
            {change.kind === 'speed' && (
              <div className="cmp-row">
                <label style={{ flex: 1 }}>Speed ×
                  <input type="range" min={SPEED_MIN} max={SPEED_MAX} step={0.05} value={change.k} data-testid="cosmic-p32-k"
                    aria-valuetext={`${change.k.toFixed(2)} times the starting speed`} onChange={(e) => { setChange(normaliseChange(sc, { kind: 'speed', k: Number(e.target.value) })); setI(0); }} />
                </label>
                <span className="mono">× {change.k.toFixed(2)}</span>
              </div>
            )}
            {change.kind === 'mass' && (
              <div className="cmp-row">
                <label>Body
                  <select value={change.on} onChange={(e) => { setChange(normaliseChange(sc, { ...change, on: e.target.value })); setI(0); }} data-testid="cosmic-p32-on">
                    {sc.bodies.map((b) => <option key={b} value={b}>{names[b] ?? b}</option>)}
                  </select>
                </label>
                <label>Mass ×
                  <select value={change.k} onChange={(e) => { setChange(normaliseChange(sc, { ...change, k: Number(e.target.value) })); setI(0); }} data-testid="cosmic-p32-k">
                    {MASS_FACTORS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </label>
              </div>
            )}
            {change.kind === 'remove' && (
              <div className="cmp-row">
                <label>Remove
                  <select value={change.on} onChange={(e) => { setChange(normaliseChange(sc, { kind: 'remove', on: e.target.value })); setI(0); }} data-testid="cosmic-p32-on">
                    {sc.bodies.filter((b) => b !== sc.subject).map((b) => <option key={b} value={b}>{names[b] ?? b}</option>)}
                  </select>
                </label>
              </div>
            )}
            <p className="note" style={{ fontSize: 11.5 }}>
              {change.kind === 'speed' && 'Only the size of the starting velocity relative to the centre changes; its direction and every position stay the same. For a nearly circular start, vis-viva gives a = r / (2 − k²): k > √2 ≈ 1.41 escapes.'}
              {change.kind === 'mass' && 'Velocities stay the same; only the mass changes. The two-body period depends on the sum of the masses, T = 2π √(a³ / G(M + m)).'}
              {change.kind === 'remove' && 'The body is taken out before the start; nothing else moves. Its pull is simply gone.'}
            </p>
          </section>

          <section className="cmp-box" aria-labelledby="cmp-out-h" data-testid="cosmic-p32-readout">
            <h2 id="cmp-out-h">{subName}: baseline vs changed</h2>
            <table className="cmp-table">
              <thead><tr><th scope="col">Quantity</th><th scope="col">Baseline</th><th scope="col">Changed</th><th scope="col">Change</th></tr></thead>
              <tbody>
                <tr data-testid="cosmic-p32-readout-period"><th scope="row">Orbit period (measured in the run)</th><td className="num">{fmtD(pBase)}</td><td className="num">{fmtD(pChg)}</td><td className="num">{fmtPct(pctChange(pBase, pChg))}</td></tr>
                <tr data-testid="cosmic-p32-readout-kepler"><th scope="row">Two-body period from the start</th><td className="num">{fmtD(cmp.base.keplerDays)}</td><td className="num">{fmtD(cmp.changed.keplerDays)}</td><td className="num">{fmtPct(pctChange(cmp.base.keplerDays, cmp.changed.keplerDays))}</td></tr>
                <tr data-testid="cosmic-p32-readout-closest"><th scope="row">Closest to {dm.centreName ?? 'the centre'}</th><td className="num">{fmtAu(cmp.base.minAu)}</td><td className="num">{fmtAu(cmp.changed.minAu)}</td><td className="num">{fmtPct(pctChange(cmp.base.minAu, cmp.changed.minAu))}</td></tr>
                <tr data-testid="cosmic-p32-readout-farthest"><th scope="row">Farthest from {dm.centreName ?? 'the centre'}</th><td className="num">{fmtAu(cmp.base.maxAu)}</td><td className="num">{fmtAu(cmp.changed.maxAu)}</td><td className="num">{fmtPct(pctChange(cmp.base.maxAu, cmp.changed.maxAu))}</td></tr>
                <tr data-testid="cosmic-p32-readout-outcome"><th scope="row">Outcome</th><td>{outcomeWord(cmp.base)}</td><td>{outcomeWord(cmp.changed)}</td><td /></tr>
                <tr data-testid="cosmic-p32-readout-now"><th scope="row">Distance now</th><td className="num">{fmtAu(cmp.base.dist[idx])}</td><td className="num">{fmtAu(cmp.changed.dist[idx])}</td><td /></tr>
              </tbody>
            </table>
            <p role="status" className="note" data-testid="cosmic-p32-summary">{summary}</p>
            <p className="note" style={{ fontSize: 11 }}>
              Run length {fmtDuration(cmp.horizonDays)}, fixed step {(cmp.dt / 3600).toPrecision(3)} h ({cmp.steps.toLocaleString('en')} steps). Distances in au from {sc.centre ? `${dm.centreName} (or, if it was removed, the point where it started)` : 'the fixed starting barycentre'}.
              “Measured” = first full turn around that point in the run (— if none); “two-body” = the Kepler period of the starting state about {dm.centreName ?? 'the other two bodies'} alone.
              Baseline energy error |ΔE/E| = {Math.abs(cmp.base.relEnergyError).toExponential(1)}.
            </p>
          </section>

          <section className="cmp-box" aria-labelledby="cmp-path-h">
            <h2 id="cmp-path-h">Guided path</h2>
            <ol className="cmp-steps">{STEPS.map((s, k) => <li key={k} aria-current={k === step ? 'step' : undefined}>{s}</li>)}</ol>
          </section>
        </div>
      </div>
    </div>
  );
}
