/**
 * testability-map view (Phase 32, Stage 7, dimensions/multiverse): "Testing speculative proposals".
 * #/dimensions/testability-map (and #/sim/testability-map)
 *
 * Entries (`do=`): bubbles (default: a hypothetical, seeded bubble-nucleation schematic with our observable region),
 * test (choose a proposed observation; see which claims, if any, the concept pages tie it to).
 *
 * Address (shareable, nothing personal): do, seed, lam, h, t, f, ob.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { getConcept } from '@/shared/knowledge';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { findStatement } from './registryText';
import { FromConcept } from './FromConcept';
import { CLAIMS, OBSERVATIONS, OBSERVATION_IDS, T_MAX, claimPos, counts, getObservation, nucleate, radius } from './testabilityModel';
import type { TestMode } from './TestabilityMap3D';
import './frontier.css';

const spec = SPECS.find((s) => s.slug === 'testability-map')!;
const TestabilityMap3D = lazy(() => import('./TestabilityMap3D'));
const MODES: { id: TestMode; label: string }[] = [
  { id: 'bubbles', label: 'Bubble schematic (hypothetical)' },
  { id: 'test', label: 'What could an observation tell apart?' },
];
const DEFAULT_SEED = seedFromString('bubbles');
const D = { lam: 50, h: 30, t: 10, f: 30, ob: 'scars' };
const MV = 'cosmological-multiverse-and-eternal-inflation', TF = 'testability-and-falsifiability';

export default function TestabilityMapView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'bubbles', MODES.map((m) => m.id)) as TestMode);
  const [mode, setMode] = useState<TestMode>(entry);
  const [seed, setSeed] = useState(() => q.num('seed', DEFAULT_SEED, 0, 0xffffffff));
  const [lam, setLam] = useState(() => Math.round(q.num('lam', D.lam, 0, 200)));
  const [h, setH] = useState(() => Math.round(q.num('h', D.h, 10, 80)));
  const [t, setT] = useState(() => q.num('t', D.t, 0, T_MAX));
  const [f, setF] = useState(() => Math.round(q.num('f', D.f, 5, 100)));
  const [ob, setOb] = useState(() => q.str('ob', D.ob, OBSERVATION_IDS));
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    q.write({ do: mode, seed, lam, h, t, f, ob }, { do: 'bubbles', seed: DEFAULT_SEED, lam: D.lam, h: D.h, t: D.t, f: D.f, ob: D.ob });
  }, [mode, seed, lam, h, t, f, ob]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry === 'bubbles') return;
    const el = document.getElementById(`tm-${entry}-h`);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const H = h / 10, lambda = lam / 100;
  const bubbles = useMemo(() => nucleate(seed, lambda, H), [seed, lambda, H]);
  const c = counts(bubbles, t, H, f / 100);
  const { inObs, colliding } = useMemo(() => {
    const ours = bubbles[0], r0 = radius(ours, t, H), ro = (f / 100) * r0;
    const a = new Set<number>(), b = new Set<number>();
    for (const x of bubbles) {
      if (x.id === 0 || x.tn > t) continue;
      const d = Math.hypot(x.x, x.y, x.z), r = radius(x, t, H);
      if (d < r + ro) a.add(x.id);
      if (d < r + r0) b.add(x.id);
    }
    return { inObs: a, colliding: b };
  }, [bubbles, t, H, f]);
  const obs = getObservation(ob);
  const mv = getConcept(MV), tf = getConcept(TF);
  const collisionText = findStatement(mv, /scars of collisions/);

  const reset = () => { setMode('bubbles'); setSeed(DEFAULT_SEED); setLam(D.lam); setH(D.h); setT(D.t); setF(D.f); setOb(D.ob); setFlat(false); };

  const description = mode === 'bubbles'
    ? `Hypothetical schematic at t = ${t.toFixed(2)} (schematic units): ${c.total} bubbles in the box including ours at the centre; ${c.inObservable} other bubbles reach into the observable region (radius ${c.observableRadius.toFixed(3)}); ${c.collidingWithOurs} touch our bubble (radius ${c.ourRadius.toFixed(3)}). Nucleation rate ${lambda.toFixed(2)}, expansion rate ${H.toFixed(1)}.`
    : `Observation: ${obs.label}. ${obs.bearsOn.length ? `Tied by the concept page to: ${obs.bearsOn.map((id) => CLAIMS.find((x) => x.id === id)!.label).join(', ')}.` : 'Tells none of the listed claims apart.'}`;

  const controls: ControlDef[] = mode === 'bubbles' ? [
    { kind: 'slider', id: 'lam', label: 'Nucleation rate λ (schematic)', min: 0, max: 200, step: 5, value: lam, onChange: setLam, hint: `${lambda.toFixed(2)} per unit volume per unit time; not a physical value` },
    { kind: 'slider', id: 'h', label: 'Expansion rate H (schematic)', min: 10, max: 80, step: 5, value: h, onChange: setH, hint: `${H.toFixed(1)}: faster expansion keeps bubbles smaller in the box` },
    { kind: 'slider', id: 't', label: 'Time (schematic)', min: 0, max: T_MAX, step: 0.25, value: t, onChange: setT },
    { kind: 'slider', id: 'f', label: 'Observable region, share of our bubble’s radius', min: 5, max: 100, step: 5, value: f, unit: '%', onChange: setF },
  ] : [
    { kind: 'select', id: 'ob', label: 'Proposed observation', value: ob, options: OBSERVATIONS.map((o) => ({ value: o.id, label: o.label })), onChange: setOb },
  ];
  controls.push({ kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat });

  const readouts: Readout[] = mode === 'bubbles' ? [
    { label: 'Bubbles in the schematic', value: String(c.total) },
    { label: 'Other bubbles inside the observable region', value: String(c.inObservable) },
    { label: 'Bubbles touching ours', value: String(c.collidingWithOurs) },
    { label: 'Our bubble radius (box units)', value: c.ourRadius.toFixed(3) },
    { label: 'Seed', value: String(seed) },
  ] : [
    { label: 'Observation', value: obs.label },
    { label: 'Claims it bears on', value: obs.bearsOn.length ? String(obs.bearsOn.length) : 'none' },
    { label: 'How far off (quoted words)', value: obs.reach },
  ];
  const presets: Preset[] = [
    { id: 'new', label: 'New seed', apply: () => setSeed((s) => (s + 1) >>> 0) },
    { id: 'crowded', label: 'Many bubbles, slow expansion', apply: () => { setMode('bubbles'); setLam(150); setH(10); } },
    { id: 'sparse', label: 'Few bubbles, fast expansion', apply: () => { setMode('bubbles'); setLam(20); setH(80); } },
  ];

  const three = has3D && !flat;
  const live = bubbles.filter((b) => b.tn <= t);
  const flatView = (
    <svg className="fr-flat" viewBox="0 0 600 340" role="img" aria-label={description}>
      <rect width={600} height={340} fill="#1b2030" />
      {mode === 'bubbles' ? (
        <g>
          <rect x={150} y={20} width={300} height={300} fill="none" stroke="#3a4566" />
          {live.map((b) => <circle key={b.id} cx={300 + b.x * 150} cy={170 + b.z * 150} r={radius(b, t, H) * 150} fill={b.id === 0 ? '#6fc3ff' : inObs.has(b.id) ? '#ff6b6b' : colliding.has(b.id) ? '#ffb347' : '#c79bff'} fillOpacity={0.3} stroke="#e6ecff" strokeOpacity={0.4} />)}
          <circle cx={300} cy={170} r={Math.max(2, c.observableRadius * 150)} fill="#ffd34d" />
          <text x={300} y={14} fontSize={12} fill="#ffb347" textAnchor="middle">HYPOTHETICAL schematic (top view): no other universe has been observed</text>
        </g>
      ) : (
        <g>
          <text x={300} y={30} fontSize={13} fill="#ffd34d" textAnchor="middle">{obs.label}</text>
          {CLAIMS.map((cl, i) => { const p = claimPos(i, CLAIMS.length), hit = obs.bearsOn.includes(cl.id), x = 300 + p[0] * 85, y = 190 + p[2] * 55; return (
            <g key={cl.id}>{hit && <line x1={300} y1={60} x2={x} y2={y} stroke="#7ee2a8" strokeWidth={3} />}<circle cx={x} cy={y} r={hit ? 11 : 7} fill={hit ? '#7ee2a8' : '#58627f'} /><text x={x} y={y + 22} fontSize={10} fill={hit ? '#b8ffcf' : '#9aa7c7'} textAnchor="middle">{cl.label}</text></g>
          ); })}
          {obs.bearsOn.length === 0 && <text x={300} y={195} fontSize={14} fill="#ff8a8a" textAnchor="middle">none</text>}
        </g>
      )}
    </svg>
  );

  return (
    <SimShell spec={spec} onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        '1. Move the time slider: bubbles appear outside existing ones and grow. 2. Change the nucleation and expansion rates (schematic). 3. Shrink or grow the observable region and compare the two counts.',
        'Then switch to “What could an observation tell apart?” and try each proposed observation.',
        'Everything about multiverse proposals on this page is hypothetical; statements are quoted from the concept pages.',
      ]}>
      <div className="fr-modes" role="group" aria-label="Views">
        {MODES.map((m) => <button key={m.id} className="chip" aria-pressed={mode === m.id} data-testid={`tm-mode-${m.id}`} onClick={() => setMode(m.id)}>{m.label}</button>)}
      </div>
      <div className="fr-wrap" data-renderer={three ? '3d' : '2d'} data-testid="testability-map-scene" data-mode={mode}>
        {three ? (
          <Suspense fallback={flatView}>
            <TestabilityMap3D description={description} fallback={flatView} mode={mode} bubbles={bubbles} t={t} H={H} observableRadius={c.observableRadius}
              inObs={inObs} colliding={colliding} bearsOn={obs.bearsOn} observationLabel={obs.label} />
          </Suspense>
        ) : flatView}
      </div>

      {mode === 'bubbles' && (
        <section className="fr-panel" aria-labelledby="tm-bubbles-h">
          <h3 id="tm-bubbles-h" tabIndex={-1}>Bubbles in the schematic vs bubbles we could see <span className="fr-hypo">hypothetical</span></h3>
          <p data-testid="tm-counts">The schematic holds <strong>{c.total}</strong> bubbles; <strong>{c.inObservable}</strong> other bubble{c.inObservable === 1 ? '' : 's'} reach{c.inObservable === 1 ? 'es' : ''} into the observable region, and {c.collidingWithOurs} touch{c.collidingWithOurs === 1 ? 'es' : ''} our bubble. Colours: blue ours, red reaching into the observable region, amber touching ours, violet elsewhere.</p>
          {collisionText && <FromConcept slug={MV} testid="tm-collision-quote" text={collisionText} />}
          <FromConcept slug={MV} testid="tm-bubbles-quote" text={[findStatement(mv, /pocket.*bubble universes/), findStatement(mv, /No other universe has been observed/), findStatement(mv, /not a guaranteed consequence/)].filter((s): s is string => !!s)} />
        </section>
      )}

      {mode === 'test' && (
        <section className="fr-panel" aria-labelledby="tm-test-h">
          <h3 id="tm-test-h" tabIndex={-1}>What could this observation tell apart?</h3>
          <fieldset className="fr-row">
            <legend>Proposed observation (from the concept pages)</legend>
            {OBSERVATIONS.map((o) => <label key={o.id}><input type="radio" name="tm-ob" checked={ob === o.id} onChange={() => setOb(o.id)} data-testid={`tm-ob-${o.id}`} />{o.label}</label>)}
          </fieldset>
          <ul className="note" data-testid="tm-claims">
            {CLAIMS.map((cl) => <li key={cl.id} className={obs.bearsOn.includes(cl.id) ? 'fr-hit' : 'fr-miss'}>{cl.label}: {obs.bearsOn.includes(cl.id) ? 'bears on it' : '—'}</li>)}
          </ul>
          <p data-testid="tm-verdict">{obs.bearsOn.length ? <>Bears on <strong>{obs.bearsOn.length}</strong> of the listed claims ({obs.reach}).</> : <strong>None: on the concept pages, this observation tells none of these claims apart.</strong>}</p>
          <FromConcept slug={obs.concept} testid="tm-test-quote" text={findStatement(getConcept(obs.concept), obs.find)} />
          <FromConcept slug={TF} testid="tm-popper" text={[findStatement(tf, /one genuine counter-example/), findStatement(tf, /ongoing philosophical debate/)].filter((s): s is string => !!s)} />
        </section>
      )}
    </SimShell>
  );
}
