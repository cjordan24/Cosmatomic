/**
 * expansion-grid view (Phase 32, Stage 7, time/cosmic "Cosmic clock"). #/time/expansion-grid
 *
 * Entries (`do=`): age (default) scrubs a flat ΛCDM model from early times to a = 1 and integrates the age;
 * hubble picks two comoving points and shows d = aχ, v = H(a)·d, with v against d for every point in an inset.
 * Address (shareable, nothing personal): do, h0, om, a, pa, pb. Everything shown is the model's calculation.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { LinePlot, ScatterPlot } from '@/ui/plots';
import { SPECS } from './specs';
import { ageAt, edsAge, hubbleAt, hubbleRows, lattice, slopeThroughOrigin, type Cosmo } from './cosmoModel';
import { FlatGrid } from './FlatGrid';
import { FromConceptPage } from './FromConceptPage';
import './cosmosSims.css';

const spec = SPECS.find((s) => s.slug === 'expansion-grid')!;
const ExpansionGrid3D = lazy(() => import('./ExpansionGrid3D'));

type Entry = 'age' | 'hubble';
const ENTRIES: Entry[] = ['age', 'hubble'];
const UNIT = 50; // Mpc between neighbouring grid points today, and per scene unit
const POINTS = lattice(5, UNIT);
/** H₀ quoted on the concept page cosmic-time-and-age-of-universe ("67.15 km/s per megaparsec", Planck data) */
const H0_DEFAULT = 67.15;
/** typical fitted value, used as an illustrative input (not stated on the concept page) */
const OM_DEFAULT = 0.31;
const A_MIN = 0.02;
const DEF = { do: 'age', h0: H0_DEFAULT, om: OM_DEFAULT, a: 1, pa: 62, pb: 112 };
const HEAD: Record<Entry, string> = { age: 'cosmic-age-h', hubble: 'cosmic-hubble-h' };

const pointName = (i: number) => { const p = POINTS[i]; return `(${p[0]}, ${p[1]}, ${p[2]}) Mpc`; };
const fmt = (x: number, d = 2) => (Number.isFinite(x) ? x.toFixed(d) : '—');

export default function ExpansionGridView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [first] = useState(() => q.str('do', 'age', ENTRIES) as Entry);
  const [entry, setEntry] = useState<Entry>(first);
  const [H0, setH0] = useState(() => q.num('h0', DEF.h0, 50, 90));
  const [Om, setOm] = useState(() => q.num('om', DEF.om, 0.05, 1));
  const [a, setA] = useState(() => q.num('a', DEF.a, A_MIN, 1));
  const [A, setPA] = useState(() => Math.round(q.num('pa', DEF.pa, 0, POINTS.length - 1)));
  const [B, setPB] = useState(() => Math.round(q.num('pb', DEF.pb, 0, POINTS.length - 1)));
  const [flat, setFlat] = useState(false);

  useEffect(() => { q.write({ do: entry, h0: H0, om: Om, a: Math.round(a * 1000) / 1000, pa: A, pb: B }, DEF); }, [entry, H0, Om, a, A, B]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (first === 'age') return;
    const el = document.getElementById(HEAD[first]);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [first]);

  const m: Cosmo = useMemo(() => ({ H0, Om, OL: 1 - Om }), [H0, Om]);
  const t0 = useMemo(() => ageAt(1, m), [m]);
  const t = useMemo(() => ageAt(a, m), [a, m]);
  const Ha = hubbleAt(a, m);
  const tEds = edsAge(H0);
  const curve = useMemo(() => Array.from({ length: 81 }, (_, i) => { const ai = A_MIN + ((1 - A_MIN) * i) / 80; return [ageAt(ai, m, 400), ai] as [number, number]; }), [m]);
  const edsCurve = useMemo(() => Array.from({ length: 81 }, (_, i) => { const ai = A_MIN + ((1 - A_MIN) * i) / 80; return [tEds * Math.pow(ai, 1.5), ai] as [number, number]; }), [tEds]);
  const rows = useMemo(() => hubbleRows(POINTS, A, a, m), [A, a, m]);
  const rowB = rows.find((r) => r.index === B);
  const slope = slopeThroughOrigin(rows);

  const clock = useSimClock({ dt: 1 / 30, rate: 1, autoplay: false, onStep: () => setA((x) => (x >= 1 ? A_MIN : Math.min(1, Math.round((x + 0.004) * 1000) / 1000))) });
  useEffect(() => { if (a >= 1 && clock.playing) clock.pause(); }, [a, clock]);

  const reset = () => { clock.pause(); clock.reset(); setH0(DEF.h0); setOm(DEF.om); setA(1); setPA(DEF.pa); setPB(DEF.pb); setFlat(false); };
  const pickB = (i: number) => { if (i === A) return; setPB(i); };

  const description = [
    `A 5 by 5 by 5 grid of points, ${UNIT} Mpc apart today, drawn at scale factor a = ${a.toFixed(3)} (redshift ${fmt(1 / a - 1)}): neighbours are ${fmt(a * UNIT, 1)} Mpc apart.`,
    `Model: flat, H0 ${H0} km/s/Mpc, matter ${Om}, Λ ${fmt(1 - Om)}. Cosmic time at this a: ${fmt(t)} Gyr of ${fmt(t0)} Gyr today.`,
    entry === 'hubble' && rowB ? `Point A ${pointName(A)}, point B ${pointName(B)}: proper distance ${fmt(rowB.d, 1)} Mpc, separating at ${Math.round(rowB.v)} km/s.` : '',
  ].join(' ');
  const announce = entry === 'hubble' && rowB ? `a ${a.toFixed(3)}; A to B ${fmt(rowB.d, 1)} Mpc at ${Math.round(rowB.v)} km/s.` : `a ${a.toFixed(3)}; time ${fmt(t)} of ${fmt(t0)} Gyr.`;

  const pointOptions = POINTS.map((_, i) => ({ value: String(i), label: `${i === 62 ? 'centre ' : ''}${pointName(i)}` }));
  const controls: ControlDef[] = [
    { kind: 'slider', id: 'a', label: 'Scale factor a (1 = today)', min: A_MIN, max: 1, step: 0.002, value: a, onChange: (v) => { clock.pause(); setA(v); }, hint: `Redshift z = 1/a − 1 = ${fmt(1 / a - 1)}` },
    { kind: 'slider', id: 'h0', label: 'Hubble constant H₀', min: 50, max: 90, step: 0.05, value: H0, unit: 'km/s/Mpc', onChange: setH0, hint: 'Default 67.15: the value the concept page quotes from Planck data.' },
    { kind: 'slider', id: 'om', label: 'Matter density Ω_m (flat: Ω_Λ = 1 − Ω_m)', min: 0.05, max: 1, step: 0.01, value: Om, onChange: setOm, hint: 'Default 0.31: a typical fitted value, used here as an illustrative input.' },
    ...(entry === 'hubble' ? [
      { kind: 'select' as const, id: 'pa', label: 'Point A (the observer)', value: String(A), options: pointOptions, onChange: (v: string) => { const i = Number(v); setPA(i); if (i === B) setPB(i === 62 ? 112 : 62); } },
      { kind: 'select' as const, id: 'pb', label: 'Point B', value: String(B), options: pointOptions.filter((o) => Number(o.value) !== A), onChange: (v: string) => pickB(Number(v)) },
    ] : []),
    { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat },
  ];
  const readouts: Readout[] = [
    { label: 'Scale factor a', value: a.toFixed(3) },
    { label: 'Cosmic time t(a)', value: fmt(t), unit: 'Gyr' },
    { label: 'Model age today t₀', value: fmt(t0), unit: 'Gyr' },
    { label: 'H(a)', value: fmt(Ha, 1), unit: 'km/s/Mpc' },
  ];
  const presets = [
    { id: 'today', label: 'Today (a = 1)', apply: () => setA(1) },
    { id: 'half', label: 'Half size (a = 0.5)', apply: () => setA(0.5) },
    { id: 'matter', label: 'Matter only (Ω_m = 1)', apply: () => setOm(1) },
  ];

  const three = has3D && !flat;
  const flatView = <FlatGrid points={POINTS} a={a} unit={UNIT} A={entry === 'hubble' ? A : null} B={entry === 'hubble' ? B : null} label={description} onPick={entry === 'hubble' ? pickB : undefined} testId="expansion-grid-flat" />;
  const tab = (e: Entry, label: string) => <button key={e} className="chip" aria-pressed={entry === e} onClick={() => setEntry(e)} data-testid={`expansion-grid-tab-${e}`}>{label}</button>;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="frames" onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Drag the scale factor (or press Play): every distance in the grid scales with a, and no point is the centre.',
        'Age: the page adds up da/(aH) from a = 0 to the chosen a. Change Ω_m or H₀ and watch the age change.',
        'Hubble’s law: pick two points; their separation grows at v = H(a)·d, and the same slope holds from any point.',
      ]}>
      <div className="csim-tabs" role="group" aria-label="Entry">{tab('age', 'Age of the model universe')}{tab('hubble', 'Two points and Hubble’s law')}</div>
      <div className="csim-wrap" data-renderer={three ? '3d' : '2d'} data-testid="expansion-grid-scene">
        {three ? (
          <Suspense fallback={flatView}>
            <ExpansionGrid3D description={description} announce={announce} fallback={flatView} points={POINTS} a={a} unit={UNIT}
              A={entry === 'hubble' ? A : null} B={entry === 'hubble' ? B : null} onPick={entry === 'hubble' ? pickB : undefined} />
          </Suspense>
        ) : flatView}
      </div>

      {entry === 'age' && (
        <section className="csim-panel" aria-labelledby={HEAD.age}>
          <h3 id={HEAD.age} tabIndex={-1}>How old is this model universe?</h3>
          <dl className="csim-result" data-testid="expansion-grid-age-result">
            <div><dt>Cosmic time at a = {a.toFixed(3)}</dt><dd data-testid="expansion-grid-t">{fmt(t)} Gyr</dd></div>
            <div><dt>Model age today (a = 1)</dt><dd data-testid="expansion-grid-t0">{fmt(t0)} Gyr</dd></div>
            <div><dt>Matter only, same H₀: 2/(3H₀)</dt><dd>{fmt(tEds)} Gyr</dd></div>
            <div><dt>Grid spacing now</dt><dd>{fmt(a * UNIT, 1)} Mpc</dd></div>
          </dl>
          <p className="note">The model’s calculation: t(a) = ∫ da/(a H(a)) by Simpson’s rule; radiation is ignored, so the first few hundred thousand years are not modelled correctly.</p>
          <LinePlot width={640} height={220} xLabel="cosmic time t (Gyr)" yLabel="scale factor a" xDomain={[0, Math.max(t0, tEds) * 1.05]} yDomain={[0, 1.05]} legend="tl"
            ariaLabel={`Scale factor against cosmic time. Current point a ${a.toFixed(3)} at ${fmt(t)} Gyr.`}
            markers={[{ x: t, y: a, label: `now in the scrub: ${fmt(t)} Gyr`, color: '#ffd34d' }]}
            series={[{ points: curve, color: 'var(--accent)', label: `flat ΛCDM, Ω_m = ${Om}` }, { points: edsCurve, color: 'var(--text-dim)', dashed: true, label: 'matter only' }]} />
          <ol className="csim-steps">
            <li>Drag a down to 0.5: the grid halves, and t(a) shows how long after a = 0 that was.</li>
            <li>Choose “Matter only”: the age falls to exactly 2/(3H₀).</li>
            <li>Raise H₀: a faster expansion today means a younger model.</li>
          </ol>
          <FromConceptPage slug="cosmic-time-and-age-of-universe" pick={{ body: [0, 1], misconceptions: true }} testId="expansion-grid-concept-age" />
        </section>
      )}

      {entry === 'hubble' && rowB && (
        <section className="csim-panel" aria-labelledby={HEAD.hubble}>
          <h3 id={HEAD.hubble} tabIndex={-1}>Two points and Hubble’s law</h3>
          <p className="note">Click a point in the scene (or use the Point B list) to pick B. Point A is the observer.</p>
          <dl className="csim-result" data-testid="expansion-grid-hubble-result">
            <div><dt>Comoving distance χ (today’s distance)</dt><dd>{fmt(rowB.chi, 1)} Mpc</dd></div>
            <div><dt>Proper distance d = a·χ</dt><dd data-testid="expansion-grid-d">{fmt(rowB.d, 1)} Mpc</dd></div>
            <div><dt>Recession rate v = H(a)·d</dt><dd data-testid="expansion-grid-v">{Math.round(rowB.v).toLocaleString('en-GB')} km/s</dd></div>
            <div><dt>v / d for all {rows.length} points (fitted slope)</dt><dd data-testid="expansion-grid-slope">{fmt(slope, 1)} km/s/Mpc</dd></div>
          </dl>
          <ScatterPlot width={560} height={300} xLabel="proper distance d (Mpc)" yLabel="recession rate v (km/s)" ariaLabel={`Recession rate against distance seen from point A: a straight line of slope ${fmt(Ha, 1)} km/s per Mpc.`}
            points={rows.map((r) => ({ key: String(r.index), x: r.d, y: r.v, color: r.index === B ? '#ff7a9a' : '#9ef0c0', r: r.index === B ? 6 : 3, title: pointName(r.index) }))}
            selected={String(B)} onPick={(k) => pickB(Number(k))}
            lines={[{ points: [[0, 0], [Math.max(...rows.map((r) => r.d)), Ha * Math.max(...rows.map((r) => r.d))]], color: '#ffd34d', label: `v = H(a)·d, H(a) = ${fmt(Ha, 1)}` }]} />
          <ol className="csim-steps">
            <li>Drag the scale factor: d and v both change, but every point stays on one straight line.</li>
            <li>Change point A: the line through the points has the same slope from any observer.</li>
            <li>Go back to small a: H(a) was larger then, so the line is steeper.</li>
          </ol>
          <FromConceptPage slug="expanding-universe-hubble-law" pick={{ body: [1], misconceptions: true }} testId="expansion-grid-concept-hubble" />
        </section>
      )}
    </SimShell>
  );
}
