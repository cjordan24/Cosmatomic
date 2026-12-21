/**
 * entropy-box view (Phase 32, Stage 7, time/arrow "Mixing and reversibility"). #/time/entropy-box
 *
 * Built on the Ehrenfest urn of the existing `entropy-urn` sim (time/entropyModel.ts, imported through urnModel.ts).
 * Entries (`do=`): urn (default) compares an early and a later snapshot of one seeded run; trials repeats M seeded runs
 * and shows each trace and the mean in depth; reverse replays the stored moves backward against carrying on forward.
 * Address (shareable, nothing personal): do, n, seed, t1, t2, m, x, s.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { expectedLeft } from '@/modes/sim/time/entropyModel';
import { SPECS } from './specs';
import {
  backConfig, configAt, entropy, equilibriumLopsided, maxEntropyOver_k, meanTrace, onwardConfig, returnFraction, reverseRuns, runUrn, stepFraction, trials,
} from './urnModel';
import { jitter } from './display';
import { FromConceptPage } from './FromConceptPage';
import type { BoxSpec } from './EntropyBox3D';
import './cosmosSims.css';

const spec = SPECS.find((s) => s.slug === 'entropy-box')!;
const EntropyBox3D = lazy(() => import('./EntropyBox3D'));

type Entry = 'urn' | 'trials' | 'reverse';
const ENTRIES: Entry[] = ['urn', 'trials', 'reverse'];
const HEAD: Record<Entry, string> = { urn: 'entropy-urn-h', trials: 'entropy-trials-h', reverse: 'entropy-reverse-h' };
const DEF = { do: 'urn', n: 40, seed: 1, t1: 10, t2: 200, m: 20, x: 70, s: 0 };
const fmtP = (p: number) => (p >= 1e-3 ? p.toFixed(4) : p > 0 ? p.toExponential(2) : '0');
const pct = (p: number) => `${(100 * p).toFixed(1)} %`;

function FlatBoxes({ boxes, label }: { boxes: BoxSpec[]; label: string }) {
  const W = 260, H = 150, G = 20, total = boxes.length * W + (boxes.length - 1) * G;
  return (
    <svg className="csim-flat" viewBox={`0 0 ${total} ${H + 24}`} role="img" aria-label={label}>
      {boxes.map((b, k) => {
        const x0 = k * (W + G), n = b.left.filter(Boolean).length;
        return (
          <g key={k} transform={`translate(${x0},0)`}>
            <rect x={1} y={1} width={W - 2} height={H - 2} fill="#141a28" stroke="#6fd3ff" strokeOpacity={0.6} />
            <line x1={W / 2} y1={0} x2={W / 2} y2={H} stroke="#fff" strokeOpacity={0.4} strokeDasharray="5 4" />
            {b.left.map((l, i) => <circle key={i} cx={(l ? 0 : W / 2) + 8 + jitter(i, 1) * (W / 2 - 16)} cy={8 + jitter(i, 2) * (H - 16)} r={3} fill={l ? '#5aa7f2' : '#f39a4a'} />)}
            <text x={W / 2} y={H + 18} fontSize={12} textAnchor="middle" fill="#c9d3f0">{b.label}: {n} left, {b.left.length - n} right</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function EntropyBoxView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [first] = useState(() => q.str('do', 'urn', ENTRIES) as Entry);
  const [entry, setEntry] = useState<Entry>(first);
  const [N, setN] = useState(() => Math.round(q.num('n', DEF.n, 10, 200)));
  const [seed, setSeed] = useState(() => Math.round(q.num('seed', DEF.seed, 1, 9999)));
  const T = 8 * N, TR = 4 * N;
  const [t1, setT1] = useState(() => Math.round(q.num('t1', DEF.t1, 0, 1600)));
  const [t2, setT2] = useState(() => Math.round(q.num('t2', DEF.t2, 0, 1600)));
  const [M, setM] = useState(() => Math.round(q.num('m', DEF.m, 2, 60)));
  const [X, setX] = useState(() => Math.round(q.num('x', DEF.x, 55, 100)));
  const [s, setS] = useState(() => Math.round(q.num('s', DEF.s, 0, 800)));
  const [flat, setFlat] = useState(false);

  useEffect(() => { q.write({ do: entry, n: N, seed, t1, t2, m: M, x: X, s }, DEF); }, [entry, N, seed, t1, t2, M, X, s]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (first === 'urn') return;
    const el = document.getElementById(HEAD[first]);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [first]);

  const tt1 = Math.min(t1, T), tt2 = Math.min(t2, T), ss = Math.min(s, TR);
  const run = useMemo(() => runUrn(N, seed, T), [N, seed, T]);
  const traces = useMemo(() => (entry === 'trials' ? trials(N, M, T, seed) : []), [entry, N, M, T, seed]);
  const mean = useMemo(() => meanTrace(traces), [traces]);
  const expected = useMemo(() => Array.from({ length: T + 1 }, (_, t) => expectedLeft(N, N, t)), [N, T]);
  const rev = useMemo(() => (entry === 'reverse' ? reverseRuns(N, seed, TR) : null), [entry, N, seed, TR]);
  const relax = 2 * N; // from this step on, the runs are counted as relaxed (the expected excess has fallen below e⁻⁴)

  const clock = useSimClock({
    dt: 1 / 30, rate: 1, autoplay: false,
    onStep: () => {
      const k = Math.max(1, Math.round(N / 20));
      if (entry === 'reverse') setS((v) => (v >= TR ? 0 : Math.min(TR, v + k)));
      else setT2((v) => (v >= T ? 0 : Math.min(T, v + k)));
    },
  });
  useEffect(() => { if (clock.playing && ((entry === 'reverse' && ss >= TR) || (entry !== 'reverse' && tt2 >= T))) clock.pause(); }, [ss, tt2, entry, TR, T, clock]);

  const reset = () => { clock.pause(); clock.reset(); setN(DEF.n); setSeed(DEF.seed); setT1(DEF.t1); setT2(DEF.t2); setM(DEF.m); setX(DEF.x); setS(DEF.s); setFlat(false); };
  const Smax = maxEntropyOver_k(N);
  const k1 = run.counts[tt1], k2 = run.counts[tt2];
  const pEq = equilibriumLopsided(N, X / 100);
  const pSteps = entry === 'trials' ? stepFraction(traces, N, X / 100, relax) : 0;
  const pTrials = entry === 'trials' ? returnFraction(traces, N, X / 100, relax) : 0;
  const kA = rev ? rev.back[ss] : 0, kB = rev ? rev.onward[ss] : 0;

  const boxes: BoxSpec[] = entry === 'urn'
    ? [{ left: configAt(N, run.moves, tt1), label: `Step ${tt1}` }, { left: configAt(N, run.moves, tt2), label: `Step ${tt2}` }]
    : entry === 'reverse' && rev ? [{ left: backConfig(rev, ss), label: `A: replay backward, ${ss} steps` }, { left: onwardConfig(rev, ss), label: `B: carry on forward, ${ss} steps` }] : [];

  const description = entry === 'urn'
    ? `Two snapshots of one run of ${N} particles that started all in the left half. Step ${tt1}: ${k1} on the left, entropy ${entropy(N, k1).toFixed(2)}. Step ${tt2}: ${k2} on the left, entropy ${entropy(N, k2).toFixed(2)} of a maximum ${Smax.toFixed(2)}.`
    : entry === 'trials'
      ? `${M} seeded runs of ${N} particles drawn as lines one behind the other over ${T} steps, with their mean in yellow and the expected curve dashed. Planes mark ${X} % in one half.`
      : `Both runs start from the same state after ${TR} forward steps. ${ss} steps after the turn: A, replaying the stored moves backward, has ${kA} on the left; B, carrying on forward, has ${kB}.`;
  const announce = entry === 'urn' ? `Step ${tt2}: ${k2} on the left.` : entry === 'trials' ? `${M} runs; ${X} % level.` : `A ${kA}, B ${kB} on the left.`;

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'n', label: 'Particles N', min: 10, max: 200, step: 10, value: N, onChange: (v) => { clock.pause(); setN(v); } },
    { kind: 'slider', id: 'seed', label: 'Random seed', min: 1, max: 200, step: 1, value: seed, onChange: setSeed, hint: 'Same seed, same run.' },
    ...(entry === 'urn' ? [
      { kind: 'slider' as const, id: 't1', label: 'Early snapshot: step', min: 0, max: T, step: 1, value: tt1, onChange: setT1 },
      { kind: 'slider' as const, id: 't2', label: 'Later snapshot: step', min: 0, max: T, step: 1, value: tt2, onChange: (v: number) => { clock.pause(); setT2(v); } },
    ] : []),
    ...(entry === 'trials' ? [
      { kind: 'slider' as const, id: 'm', label: 'Trials M', min: 2, max: 60, step: 1, value: M, onChange: setM },
      { kind: 'slider' as const, id: 'x', label: 'Fluctuation level: at least this share in one half', min: 55, max: 100, step: 5, value: X, unit: '%', onChange: setX },
    ] : []),
    ...(entry === 'reverse' ? [
      { kind: 'slider' as const, id: 's', label: 'Steps after the turn', min: 0, max: TR, step: 1, value: ss, onChange: (v: number) => { clock.pause(); setS(v); } },
    ] : []),
    { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat },
  ];
  const readouts: Readout[] = [
    { label: 'Particles N', value: String(N) },
    { label: 'Maximum S/k = ln C(N, N/2)', value: Smax.toFixed(2) },
    ...(entry === 'urn' ? [{ label: `Left at step ${tt2}`, value: String(k2) }, { label: `S/k at step ${tt2}`, value: entropy(N, k2).toFixed(2) }] : []),
    ...(entry === 'trials' ? [{ label: `P(≥ ${X} % in one half), one look`, value: fmtP(pEq) }] : []),
    ...(entry === 'reverse' ? [{ label: 'A (backward) left', value: String(kA) }, { label: 'B (forward) left', value: String(kB) }] : []),
  ];
  const presets = [
    { id: 'few', label: 'Few particles (N = 10)', apply: () => setN(10) },
    { id: 'many', label: 'Many particles (N = 200)', apply: () => setN(200) },
    { id: 'seed', label: 'Next seed', apply: () => setSeed((v) => (v % 200) + 1) },
  ];

  const three = has3D && !flat;
  const tracePlot = (
    <LinePlot width={640} height={240} xLabel="step t" yLabel="particles on the left" xDomain={[0, T]} yDomain={[0, N]} legend="tr" ariaLabel={description}
      hLines={[{ y: (X / 100) * N, label: `${X} %` }, { y: (1 - X / 100) * N, label: `${100 - X} %` }]}
      series={[...traces.slice(0, 30).map((tr) => ({ points: tr.map((n, t) => [t, n] as [number, number]).filter((_, t) => t % Math.max(1, Math.ceil(T / 300)) === 0), color: 'rgba(143,180,255,0.45)' })),
        { points: mean.map((n, t) => [t, n] as [number, number]), color: '#ffd34d', label: 'mean of the trials', width: 2.5 },
        { points: expected.map((n, t) => [t, n] as [number, number]), color: 'var(--text)', dashed: true, label: 'expected ⟨k_t⟩' }]} />
  );
  const flatView = entry === 'trials' ? tracePlot : <FlatBoxes boxes={boxes} label={description} />;
  const tab = (e: Entry, label: string) => <button key={e} className="chip" aria-pressed={entry === e} onClick={() => { clock.pause(); setEntry(e); }} data-testid={`entropy-box-tab-${e}`}>{label}</button>;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="frames" onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Every step one particle, chosen at random from the seed, moves to the other half. The rule is the same in both directions.',
        'Snapshots: compare an early and a later step of the same run; the later one is almost always more mixed.',
        'Reverse: undoing the stored moves always returns to the start; running the rule forward again does not.',
      ]}>
      <div className="csim-tabs" role="group" aria-label="Entry">{tab('urn', 'Two snapshots')}{tab('trials', 'Many trials')}{tab('reverse', 'Backward or forward')}</div>
      <div className="csim-wrap" data-renderer={three ? '3d' : '2d'} data-testid="entropy-box-scene">
        {three ? (
          <Suspense fallback={flatView}>
            <EntropyBox3D description={description} announce={announce} fallback={flatView} mode={entry === 'trials' ? 'traces' : 'boxes'} boxes={boxes} traces={traces} mean={mean} expected={expected} N={N} X={X / 100} />
          </Suspense>
        ) : flatView}
      </div>
      <ul className="csim-legend" aria-label="Colour key">
        <li><span className="csim-dot" style={{ background: '#5aa7f2' }} aria-hidden="true" />left half</li>
        <li><span className="csim-dot" style={{ background: '#f39a4a' }} aria-hidden="true" />right half</li>
        {entry === 'trials' && <li><span className="csim-dot" style={{ background: '#ffd34d' }} aria-hidden="true" />mean of the trials (front line)</li>}
      </ul>

      {entry === 'urn' && (
        <section className="csim-panel" aria-labelledby={HEAD.urn}>
          <h3 id={HEAD.urn} tabIndex={-1}>An early and a later snapshot</h3>
          <dl className="csim-result" data-testid="entropy-box-urn-result">
            <div><dt>Step {tt1}: left / right</dt><dd data-testid="entropy-box-k1">{k1} / {N - k1}</dd></div>
            <div><dt>Step {tt1}: S/k = ln C(N, k)</dt><dd>{entropy(N, k1).toFixed(2)}</dd></div>
            <div><dt>Step {tt2}: left / right</dt><dd data-testid="entropy-box-k2">{k2} / {N - k2}</dd></div>
            <div><dt>Step {tt2}: S/k = ln C(N, k)</dt><dd data-testid="entropy-box-s2">{entropy(N, k2).toFixed(2)}</dd></div>
          </dl>
          <p className="note">The model’s calculation: C(N, k) counts the ways to choose which k particles are on the left. All on one side has one way (S = 0); an even split has the most.</p>
          <ol className="csim-steps"><li>Press Play: the later snapshot moves on; the count drifts towards N/2 and then wanders around it.</li><li>Change the seed: a different run, the same trend.</li><li>Try N = 10: big swings back are common; at N = 200 they are rare.</li></ol>
          <FromConceptPage slug="arrow-of-time" pick={{ body: [1] }} testId="entropy-box-concept-urn" />
        </section>
      )}

      {entry === 'trials' && (
        <section className="csim-panel" aria-labelledby={HEAD.trials}>
          <h3 id={HEAD.trials} tabIndex={-1}>Many trials: how often does a run swing back?</h3>
          <dl className="csim-result" data-testid="entropy-box-trials-result">
            <div><dt>Exact: P(≥ {X} % in one half) at one look, after mixing (Binomial(N, ½))</dt><dd data-testid="entropy-box-peq">{fmtP(pEq)}</dd></div>
            <div><dt>Seeded trials: share of looks at ≥ {X} % from step {relax} on</dt><dd data-testid="entropy-box-psteps">{pct(pSteps)}</dd></div>
            <div><dt>Seeded trials: runs that reached ≥ {X} % at least once from step {relax} on</dt><dd data-testid="entropy-box-ptrials">{Math.round(pTrials * M)} of {M}</dd></div>
          </dl>
          <p className="note">The model’s calculation. Step {relax} = 2N is where the page starts counting: by then the expected excess over N/2 has fallen to (1 − 2/N)^(2N) of its start, below 2 %.</p>
          <ol className="csim-steps"><li>Lower the level to 60 %: swings that far are frequent.</li><li>Raise it to 90 % or 100 %: they become rare, and rarer still with more particles.</li></ol>
          <FromConceptPage slug="second-law-of-thermodynamics" pick={{ misconceptions: true }} testId="entropy-box-concept-trials" />
        </section>
      )}

      {entry === 'reverse' && rev && (
        <section className="csim-panel" aria-labelledby={HEAD.reverse}>
          <h3 id={HEAD.reverse} tabIndex={-1}>Replay backward, or carry on forward?</h3>
          <p className="note">Both runs start from the same state, after {TR} forward steps from all-left. A undoes the stored moves one by one. B applies the forward rule again with fresh random choices.</p>
          <dl className="csim-result" data-testid="entropy-box-reverse-result">
            <div><dt>A (stored moves undone): left</dt><dd data-testid="entropy-box-ka">{kA} of {N}</dd></div>
            <div><dt>B (forward rule again): left</dt><dd data-testid="entropy-box-kb">{kB} of {N}</dd></div>
            <div><dt>A back at the start?</dt><dd>{ss === TR ? (kA === N ? 'yes, exactly' : 'no') : `after ${TR - ss} more steps`}</dd></div>
            <div><dt>B entropy S/k</dt><dd>{entropy(N, kB).toFixed(2)} of {Smax.toFixed(2)}</dd></div>
          </dl>
          <LinePlot width={640} height={200} xLabel="steps after the turn" yLabel="particles on the left" xDomain={[0, TR]} yDomain={[0, N]} legend="br" ariaLabel={`A against B over ${TR} steps after the turn.`}
            vLines={[{ x: ss, label: 'now' }]}
            series={[{ points: rev.back.map((n, t) => [t, n] as [number, number]), color: '#5aa7f2', label: 'A: replay backward' }, { points: rev.onward.map((n, t) => [t, n] as [number, number]), color: '#f39a4a', label: 'B: carry on forward' }]} />
          <ol className="csim-steps"><li>Press Play or drag the steps to {TR}: A arrives back at all-left exactly; B stays mixed.</li><li>Change the seed: always the same outcome.</li></ol>
          <FromConceptPage slug="time-reversal-symmetry" pick={{ body: [0], misconceptions: true }} testId="entropy-box-concept-reverse" />
          <FromConceptPage slug="arrow-of-time" pick={{ misconceptions: true }} />
        </section>
      )}
    </SimShell>
  );
}
