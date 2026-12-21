/**
 * pattern-evidence view (Phase 32, Stage 7). #/perception/pattern-evidence, #/sim/pattern-evidence
 *
 * Entries (`do=`), read once when the view mounts; the entry buttons switch in place and keep the address in step:
 *   cluster   (default) a dot cloud on a plane, random or clustered (seeded, hidden); look from several angles, guess,
 *             then reveal the Clark–Evans ratio with its expectation under complete spatial randomness
 *   select    a hidden grid of evidence cards and a toy rule; uncover a few; compare their tally with the whole grid
 *   placebo   a study-design diagram: three arms, blinding, and what each comparison leaves standing
 *   motion    two motion displays (a chasing pair, two independent walkers); guess which chases, then reveal the rule
 *   imitate   change the conformity coefficient and compare final variant shares across seeded groups (3D bars)
 *
 * Address (shareable, nothing personal): do, seed, n (dots), view, budget, blind, cmp, noise, D, p0.
 * Guesses and choices are React state inside `data-private`; nothing is stored or sent.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import type { Pt } from '@/modes/sim/perception/clusteringModel';
import { ARENA, DT, DURATION, RULE_LABEL, STEPS, ruleText, type Frame, type Mover } from '@/modes/sim/traditions/agencyModel';
import { SPECS } from './specs';
import {
  ARMS, ARM_LABEL, COMPARISONS, COMPARISON_ARMS, DECK_COLS, DECK_SIZE, GENERATIONS, GROUPS, PARTS, PART_LABEL,
  chaseCloseness, clarkEvansResult, classify, imitationRuns, leftStanding, makeDeck, makeDisplays, makePattern, meanSeparation,
  presence, runDisplays, tally, type Comparison, type Side,
} from './patternModel';
import { ConceptQuote } from './ConceptQuote';
import { CLUSTER_VIEWS, PART_COLOUR, type ClusterView, type PatternScene } from './patternScene';
import './attention.css';

const spec = SPECS.find((s) => s.slug === 'pattern-evidence')!;
const PatternEvidence3D = lazy(() => import('./PatternEvidence3D'));

const ENTRIES = ['cluster', 'select', 'placebo', 'motion', 'imitate'] as const;
type Entry = (typeof ENTRIES)[number];
const ENTRY_LABEL: Record<Entry, string> = {
  cluster: 'Random or clustered?', select: 'Uncover the evidence', placebo: 'Take a study design apart', motion: 'Which display chases?', imitate: 'Copy the majority',
};
const DEFAULT_SEED = seedFromString('pattern-evidence');
const DEF = { do: 'cluster', seed: DEFAULT_SEED, n: 80, view: 'oblique', budget: 6, blind: true, cmp: 'tp', noise: 0, D: 0, p0: 50 } as const;
const COMPARISON_LABEL: Record<Comparison, string> = { tp: 'Treatment vs placebo', pn: 'Placebo vs no treatment', tn: 'Treatment vs no treatment' };
const TRAIL = Math.round(3 / DT);
const POP_N = 50;

function nearestLinks(pts: Pt[]): [number, number][] {
  return pts.map((p, i) => {
    let best = Infinity, bi = i;
    pts.forEach((q, j) => { if (j !== i) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) { best = d; bi = j; } } });
    return [i, bi] as [number, number];
  });
}

// ───────────────────────────── 2D drawings (fallback and "Flat view"): the same state as the 3D scene

function FlatDesk({ scene, label }: { scene: PatternScene; label: string }) {
  const W = 560, H = 420;
  const svg = (children: ReactNode, vb = `0 0 ${W} ${H}`) => <svg className="att-flat" viewBox={vb} role="img" aria-label={label}><rect width="100%" height="100%" fill="#141927" />{children}</svg>;
  if (scene.kind === 'cluster') {
    const S = 380, ox = (W - S) / 2, oy = (H - S) / 2, P = (p: Pt) => [ox + p[0] * S, oy + p[1] * S];
    return svg(<>
      <rect x={ox} y={oy} width={S} height={S} fill="#1b2030" stroke="#6f7fae" />
      {scene.links.map(([a, b], i) => { const pa = P(scene.pts[a]), pb = P(scene.pts[b]); return <line key={`l${i}`} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke="#7df9ff" />; })}
      {scene.pts.map((p, i) => { const q = P(p); return <circle key={i} cx={q[0]} cy={q[1]} r={3} fill="#e6ecff" />; })}
    </>);
  }
  if (scene.kind === 'select') {
    const cw = 80, ch = 90;
    return svg(scene.cards.map((c) => {
      const x = 20 + (c.id % DECK_COLS) * (cw + 8), y = 20 + Math.floor(c.id / DECK_COLS) * (ch + 8);
      const open = scene.open.includes(c.id) || scene.showAll, k = classify(c);
      return (
        <g key={c.id}>
          <rect x={x} y={y} width={cw} height={ch} rx={6} fill={open ? (k === 'supports' ? '#2f6b52' : k === 'contradicts' ? '#7a3431' : '#3a4566') : '#3a4566'} stroke={scene.open.includes(c.id) ? '#fff' : 'none'} strokeWidth={2} />
          {c.front === 'circle' ? <circle cx={x + cw / 2} cy={y + 25} r={12} fill="#e6ecff" /> : <rect x={x + cw / 2 - 11} y={y + 14} width={22} height={22} fill="#e6ecff" />}
          {open && <text x={x + cw / 2} y={y + 70} textAnchor="middle" fontSize={c.back === 'star' ? 24 : 12} fill="#ffd34d">{c.back === 'star' ? '★' : 'blank'}</text>}
        </g>
      );
    }));
  }
  if (scene.kind === 'placebo') {
    return svg(ARMS.map((arm, i) => {
      const x = 50 + i * 170, on = scene.compared.includes(arm);
      return (
        <g key={arm}>
          <rect x={x - 6} y={40} width={132} height={330} fill="none" stroke={on ? '#fff' : '#3a4566'} strokeWidth={on ? 2 : 1} />
          {PARTS.map((p, j) => {
            const pr = presence(arm, p, scene.blinded); if (pr === 'no') return null;
            const glow = on && scene.standing.includes(p);
            return <rect key={p} x={x + 6} y={320 - j * 90} width={108} height={70} fill={pr === 'differs' ? 'none' : PART_COLOUR[p]} stroke={PART_COLOUR[p]} strokeDasharray={pr === 'differs' ? '6 4' : undefined} strokeWidth={glow ? 4 : 1} opacity={on ? 1 : 0.45} />;
          })}
          <text x={x + 60} y={395} textAnchor="middle" fontSize={13} fill="#e6ecff">{ARM_LABEL[arm]}</text>
          {scene.blinded && arm !== 'none' && <text x={x + 60} y={30} textAnchor="middle" fontSize={12} fill="#e6ecff">blinded</text>}
        </g>
      );
    }));
  }
  if (scene.kind === 'motion') {
    const S = 24, side = (d: { movers: Mover[]; frame: Frame; trail: Frame[] }, ox: number, key: string) => (
      <g key={key}>
        <rect x={ox} y={20} width={ARENA * 2 * S} height={ARENA * 2 * S} fill="#1b2030" stroke="#3a4566" />
        {d.movers.map((m) => (
          <g key={m.id}>
            <polyline points={d.trail.map((f) => `${ox + (f.x[m.id] + ARENA) * S},${20 + (f.z[m.id] + ARENA) * S}`).join(' ')} fill="none" stroke={m.look.colour} strokeOpacity={0.55} strokeWidth={2} />
            <circle cx={ox + (d.frame.x[m.id] + ARENA) * S} cy={20 + (d.frame.z[m.id] + ARENA) * S} r={7} fill={m.look.colour} />
          </g>
        ))}
      </g>
    );
    const line = scene.targetLine ? (scene.targetLine === 'left' ? { ox: 10, d: scene.left } : { ox: 10 + ARENA * 2 * S + 20, d: scene.right }) : null;
    return svg(<>
      {side(scene.left, 10, 'l')}{side(scene.right, 10 + ARENA * 2 * S + 20, 'r')}
      <text x={10 + ARENA * S} y={14} textAnchor="middle" fontSize={12} fill="#e6ecff">Left display</text>
      <text x={30 + ARENA * 3 * S} y={14} textAnchor="middle" fontSize={12} fill="#e6ecff">Right display</text>
      {line && <line x1={line.ox + (line.d.frame.x[0] + ARENA) * S} y1={20 + (line.d.frame.z[0] + ARENA) * S} x2={line.ox + (line.d.frame.x[1] + ARENA) * S} y2={20 + (line.d.frame.z[1] + ARENA) * S} stroke="#ffd34d" strokeWidth={2.5} strokeDasharray="7 5" />}
    </>, `0 0 ${ARENA * 4 * S + 40} ${ARENA * 2 * S + 30}`);
  }
  const n = scene.finals.length, bw = (W - 60) / n;
  return svg(<>
    <line x1={40} x2={W - 10} y1={360} y2={360} stroke="#6f7fae" />
    {scene.finals.map((p, i) => {
      const x = 44 + i * bw, h = 300;
      return (
        <g key={i}>
          <rect x={x} y={360 - p * h} width={bw / 2 - 4} height={p * h} fill="#f39a4a" />
          <rect x={x + bw / 2} y={360 - (1 - p) * h} width={bw / 2 - 4} height={(1 - p) * h} fill="#5aa7f2" />
          <rect x={x} y={360 - scene.baseline[i] * h} width={bw / 2 - 4} height={scene.baseline[i] * h} fill="none" stroke="#fff" strokeOpacity={0.5} strokeDasharray="3 3" />
          <text x={x + bw / 2} y={378} textAnchor="middle" fontSize={11} fill="#9aa6c8">group {i + 1}</text>
        </g>
      );
    })}
  </>);
}

export default function PatternEvidenceView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry, setEntry] = useState<Entry>(() => q.str('do', DEF.do, ENTRIES) as Entry);
  const [seed, setSeed] = useState(() => q.num('seed', DEF.seed, 0, 0xffffffff));
  const [n, setN] = useState(() => Math.round(q.num('n', DEF.n, 30, 200)));
  const [view, setView] = useState<ClusterView>(() => q.str('view', DEF.view, ['top', 'oblique', 'low']) as ClusterView);
  const [budget, setBudget] = useState(() => Math.round(q.num('budget', DEF.budget, 2, 12)));
  const [blind, setBlind] = useState(() => q.flag('blind', DEF.blind));
  const [cmp, setCmp] = useState<Comparison>(() => q.str('cmp', DEF.cmp, COMPARISONS) as Comparison);
  const [noise, setNoise] = useState(() => Math.round(q.num('noise', DEF.noise, 0, 100)));
  const [D, setD] = useState(() => Math.round(q.num('D', DEF.D, -100, 90)) / 100);
  const [p0, setP0] = useState(() => Math.round(q.num('p0', DEF.p0, 5, 95)));
  const [flat, setFlat] = useState(false);

  useEffect(() => { q.write({ do: entry, seed, n, view, budget, blind, cmp, noise, D: Math.round(D * 100), p0 }, DEF); }, [entry, seed, n, view, budget, blind, cmp, noise, D, p0]); // eslint-disable-line react-hooks/exhaustive-deps
  const firstEntry = useRef(entry);
  useEffect(() => {
    if (firstEntry.current === 'cluster') return;
    const el = document.getElementById(`pe-${firstEntry.current}-h`);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, []);

  // ── cluster
  const pattern = useMemo(() => makePattern(n, seed), [n, seed]);
  const [clusterGuess, setClusterGuess] = useState<'random' | 'clustered' | null>(null);
  const [clusterShown, setClusterShown] = useState(false);
  const ce = useMemo(() => (clusterShown ? clarkEvansResult(pattern.pts) : null), [clusterShown, pattern]);
  const links = useMemo(() => (clusterShown ? nearestLinks(pattern.pts) : []), [clusterShown, pattern]);

  // ── select
  const deck = useMemo(() => makeDeck(seed), [seed]);
  const [open, setOpen] = useState<number[]>([]);
  const [showAll, setShowAll] = useState(false);
  const mine = tally(deck, open), all = tally(deck);

  // ── placebo
  const standing = leftStanding(cmp, blind);

  // ── motion
  const pair = useMemo(() => makeDisplays(seed), [seed]);
  const runs = useMemo(() => runDisplays(pair, seed, noise / 100), [pair, seed, noise]);
  const [step, setStep] = useState(0);
  const clock = useSimClock({ dt: DT, rate: 1, autoplay: false, onStep: () => setStep((s) => (s >= STEPS ? 0 : s + 1)) });
  const [motionGuess, setMotionGuess] = useState<Side | null>(null);
  const [motionShown, setMotionShown] = useState(false);
  const sepL = meanSeparation(runs.left), sepR = meanSeparation(runs.right);
  const chaseFrames = pair.chaseSide === 'left' ? runs.left : runs.right;
  const chaseMovers = pair.chaseSide === 'left' ? pair.left : pair.right;
  const closeness = chaseCloseness(chaseMovers, chaseFrames)[0];

  // ── imitate
  const imit = useMemo(() => imitationRuns(p0 / 100, D, POP_N, seed), [p0, D, seed]);
  const base = useMemo(() => imitationRuns(p0 / 100, 0, POP_N, seed), [p0, seed]);

  const clearPrivate = () => { setClusterGuess(null); setClusterShown(false); setOpen([]); setShowAll(false); setMotionGuess(null); setMotionShown(false); };
  const restart = () => { clock.pause(); clock.reset(); setStep(0); };
  const newSeed = () => { restart(); setSeed((s) => (s + 1) >>> 0); clearPrivate(); };
  const switchEntry = (e: Entry) => { clock.pause(); setEntry(e); };
  const reset = () => {
    restart(); clearPrivate();
    setSeed(DEF.seed); setN(DEF.n); setView(DEF.view); setBudget(DEF.budget); setBlind(DEF.blind); setCmp(DEF.cmp); setNoise(DEF.noise); setD(DEF.D); setP0(DEF.p0); setFlat(false);
  };

  const frameOf = (f: Frame[]) => f[Math.min(step, STEPS)];
  const trailOf = (f: Frame[]) => f.slice(Math.max(0, step - TRAIL), step + 1);
  const scene: PatternScene = useMemo(() => {
    switch (entry) {
      case 'cluster': return { kind: 'cluster', pts: pattern.pts, view, links };
      case 'select': return { kind: 'select', cards: deck, open, showAll };
      case 'placebo': return { kind: 'placebo', blinded: blind, compared: COMPARISON_ARMS[cmp], standing };
      case 'motion': return { kind: 'motion', left: { movers: pair.left, frame: frameOf(runs.left), trail: trailOf(runs.left) }, right: { movers: pair.right, frame: frameOf(runs.right), trail: trailOf(runs.right) }, targetLine: motionShown ? pair.chaseSide : null };
      case 'imitate': return { kind: 'imitate', finals: imit.finals, baseline: base.finals };
    }
  }, [entry, pattern, view, links, deck, open, showAll, blind, cmp, standing.join(), pair, runs, step, motionShown, imit, base]); // eslint-disable-line react-hooks/exhaustive-deps

  const description = (() => {
    switch (scene.kind) {
      case 'cluster': return `${n} dots on a square plane, seen ${CLUSTER_VIEWS[view].label.toLowerCase()}.${links.length ? ' Each dot is joined to its nearest neighbour.' : ''}`;
      case 'select': return `A grid of ${DECK_SIZE} cards; ${deck.filter((c) => c.front === 'circle').length} show a circle and the rest a square. ${open.length} uncovered by you${showAll ? '; every card is now shown' : ''}.`;
      case 'placebo': return `Three study arms: ${ARMS.map((a) => `${ARM_LABEL[a]} with ${PARTS.filter((p) => presence(a, p, blind) !== 'no').map((p) => `${p}${presence(a, p, blind) === 'differs' ? ' (may differ)' : ''}`).join(', ')}`).join('; ')}. ${blind ? 'Blinded.' : 'Not blinded.'} Compared: ${COMPARISON_LABEL[cmp]}.`;
      case 'motion': return `Two displays of two movers each at ${(step * DT).toFixed(1)} of ${DURATION} s. Random turning added: ${noise}%.${motionShown ? ` The chase is in the ${pair.chaseSide} display.` : ''}`;
      case 'imitate': return `Bars for ${GROUPS} groups after ${GENERATIONS} generations: share of variant A (orange) and B (blue). Conformity coefficient D = ${D.toFixed(2)}; outlines show D = 0 for the same seeds.`;
    }
  })();
  const three = has3D && !flat;
  const flatView = <FlatDesk scene={scene} label={description} />;

  const flatToggle: ControlDef = { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat };
  const controls: ControlDef[] = (() => {
    switch (entry) {
      case 'cluster': return [
        { kind: 'slider', id: 'n', label: 'Dots', min: 30, max: 200, step: 10, value: n, onChange: (x) => { setN(x); setClusterGuess(null); setClusterShown(false); }, hint: 'A new count makes a new pattern and clears your guess.' },
        { kind: 'select', id: 'view', label: 'Look from', value: view, options: (Object.keys(CLUSTER_VIEWS) as ClusterView[]).map((k) => ({ value: k, label: CLUSTER_VIEWS[k].label })), onChange: (x) => setView(x as ClusterView) },
        flatToggle,
      ];
      case 'select': return [{ kind: 'slider', id: 'budget', label: 'Cards you may uncover', min: 2, max: 12, step: 1, value: budget, onChange: (x) => { setBudget(x); setOpen((o) => o.slice(0, x)); } }, flatToggle];
      case 'placebo': return [
        { kind: 'select', id: 'cmp', label: 'Comparison', value: cmp, options: COMPARISONS.map((c) => ({ value: c, label: COMPARISON_LABEL[c] })), onChange: (x) => setCmp(x as Comparison) },
        { kind: 'toggle', id: 'blind', label: 'Blinded (nobody knows who got the look-alike)', value: blind, onChange: setBlind },
        flatToggle,
      ];
      case 'motion': return [
        { kind: 'slider', id: 't', label: 'Time', min: 0, max: STEPS, step: 1, value: step, onChange: (x) => { clock.pause(); setStep(x); }, hint: `${(step * DT).toFixed(1)} s of ${DURATION} s` },
        { kind: 'slider', id: 'noise', label: 'Random turning added to every mover', min: 0, max: 100, step: 5, value: noise, unit: '%', onChange: setNoise },
        flatToggle,
      ];
      case 'imitate': return [
        { kind: 'slider', id: 'D', label: 'Conformity coefficient D', min: -1, max: 0.9, step: 0.05, value: D, onChange: (x) => setD(Math.round(x * 100) / 100), hint: '0 unbiased copying, > 0 copy the majority more than its share, < 0 favour the minority.' },
        { kind: 'slider', id: 'p0', label: 'Starting share of variant A', min: 5, max: 95, step: 5, value: p0, unit: '%', onChange: setP0 },
        flatToggle,
      ];
    }
  })();
  const readouts: Readout[] = (() => {
    switch (entry) {
      case 'cluster': return [{ label: 'Dots', value: String(n) }, { label: 'Points per unit area λ', value: String(n), unit: '(unit square)' }, { label: 'Seed', value: String(seed) }];
      case 'select': return [{ label: 'Cards', value: String(DECK_SIZE) }, { label: 'Circles in the grid', value: String(deck.filter((c) => c.front === 'circle').length) }, { label: 'You may uncover', value: String(budget) }];
      case 'placebo': return [{ label: 'Compared', value: COMPARISON_LABEL[cmp] }, { label: 'Blinded', value: blind ? 'yes' : 'no' }, { label: 'Parts left standing', value: standing.length === 1 ? 'one' : `${standing.length}` }];
      case 'motion': return [{ label: 'Time', value: (step * DT).toFixed(1), unit: 's' }, { label: 'Random turning', value: `${noise}%` }, { label: 'Seed', value: String(seed) }];
      case 'imitate': return [
        { label: 'Groups all A', value: `${imit.fixedA} of ${GROUPS}` },
        { label: 'Groups all B', value: `${imit.fixedB} of ${GROUPS}` },
        { label: 'Spread of final share A (sd)', value: imit.spread.toFixed(3), hint: 'The model’s calculation, over the seeded groups.' },
        { label: 'Same, with D = 0', value: base.spread.toFixed(3) },
      ];
    }
  })();
  const presets: Preset[] = (() => {
    switch (entry) {
      case 'cluster': return [{ id: 'new', label: 'New pattern (next seed)', apply: newSeed }, { id: 'top', label: 'Look from above', apply: () => setView('top') }, { id: 'low', label: 'Look low along the plane', apply: () => setView('low') }];
      case 'placebo': return [{ id: 'tp', label: 'Blinded: treatment vs placebo', apply: () => { setBlind(true); setCmp('tp'); } }, { id: 'open', label: 'Not blinded: treatment vs placebo', apply: () => { setBlind(false); setCmp('tp'); } }, { id: 'pn', label: 'Placebo vs no treatment', apply: () => setCmp('pn') }];
      case 'imitate': return [{ id: 'unbiased', label: 'Unbiased (D = 0)', apply: () => setD(0) }, { id: 'conformist', label: 'Conformist (D = 0.5)', apply: () => setD(0.5) }, { id: 'anti', label: 'Anti-conformist (D = −0.5)', apply: () => setD(-0.5) }, { id: 'new', label: 'New seeds', apply: newSeed }];
      default: return [{ id: 'new', label: 'New seed', apply: newSeed }, { id: 'noisy', label: 'Much random turning', apply: () => setNoise(70) }];
    }
  })();
  const annotations: Record<Entry, string[]> = {
    cluster: ['Turn the plane or pick a viewpoint. Decide: random or clustered?', 'Then reveal the nearest-neighbour statistic. Not a test: your guess stays on this page.'],
    select: [`Toy rule: every card with a circle on the front has a star on the back. Uncover up to ${budget} cards.`, 'Then compare what your cards say with the whole grid.'],
    placebo: ['Pick a comparison and switch blinding on or off.', 'The glowing blocks are what a difference between the two arms could come from. Blocks show presence, not size.'],
    motion: ['Press Play. One display has a chaser; in the other both movers wander on their own.', 'Choose a display, then reveal the rules.'],
    imitate: ['Change D and compare the bars across the seeded groups.', 'Outlines show the same groups with unbiased copying (D = 0).'],
  };

  return (
    <SimShell spec={spec} clock={entry === 'motion' ? clock : undefined} onReset={reset} controls={controls} readouts={readouts} presets={presets} annotations={annotations[entry]}>
      <div className="chip-row att-entries" role="group" aria-label="Desk">
        {ENTRIES.map((e) => <button key={e} type="button" className={`chip${e === entry ? ' active' : ''}`} aria-pressed={e === entry} data-testid={`pattern-evidence-do-${e}`} onClick={() => switchEntry(e)}>{ENTRY_LABEL[e]}</button>)}
      </div>
      <div className="att-wrap" data-renderer={three ? '3d' : '2d'} data-testid="pattern-evidence-scene" data-entry={entry}>
        {three ? (
          <Suspense fallback={flatView}>
            <PatternEvidence3D description={description} fallback={flatView} scene={scene} />
          </Suspense>
        ) : flatView}
      </div>

      {entry === 'cluster' && (
        <section className="att-panel" data-private aria-labelledby="pe-cluster-h">
          <h3 id="pe-cluster-h" tabIndex={-1}>Random or clustered?</h3>
          <ol className="att-steps"><li>Look from above, at an angle and low along the plane.</li><li>Choose your answer (it stays on this page).</li><li>Reveal the statistic and the nearest-neighbour links.</li></ol>
          <fieldset className="att-field">
            <legend>Your guess</legend>
            {(['random', 'clustered'] as const).map((k) => <label key={k}><input type="radio" name="cluster-guess" checked={clusterGuess === k} onChange={() => setClusterGuess(k)} data-testid={`pattern-evidence-guess-${k}`} />{k === 'random' ? 'random (placed independently)' : 'clustered (in clumps)'}</label>)}
          </fieldset>
          <div className="chip-row">
            <button type="button" className="chip" data-testid="pattern-evidence-cluster-reveal" onClick={() => setClusterShown((x) => !x)}>{clusterShown ? 'Hide the answer' : 'Reveal the statistic'}</button>
            <button type="button" className="chip" onClick={newSeed}>New pattern</button>
          </div>
          <div role="status" data-testid="pattern-evidence-cluster-result">
            {ce ? (
              <>
                <p>This pattern was made <strong>{pattern.kind === 'random' ? 'at random (complete spatial randomness)' : 'in clumps (dots scattered round a few hidden centres)'}</strong>. Your guess: {clusterGuess ?? 'none given'}.</p>
                <table className="att-table">
                  <tbody>
                    <tr><th scope="row">Mean nearest-neighbour distance</th><td>{ce.observed.toFixed(4)} (side of the square = 1)</td></tr>
                    <tr><th scope="row">Expected if random, 0.5/√λ (no edge correction)</th><td>{ce.expected.toFixed(4)}</td></tr>
                    <tr><th scope="row">Clark–Evans R</th><td><strong>{ce.R.toFixed(2)}</strong> (z = {ce.z.toFixed(1)})</td></tr>
                    <tr><th scope="row">Expected if random, Monte Carlo in this square (edges included)</th><td>{ce.mcExpected.toFixed(4)} → R = {ce.mcR.toFixed(2)}</td></tr>
                  </tbody>
                </table>
                <p className="note">The model’s calculation. R near 1 fits randomness, below 1 clumping, above 1 regular spacing. The textbook value ignores the edges, where neighbours are farther away, so a random pattern in a square tends to give R a little above 1 against it; the Monte Carlo column corrects for that.</p>
              </>
            ) : <p className="note">Hidden until you reveal.</p>}
          </div>
          <ConceptQuote slug="apophenia-and-the-clustering-illusion" parts={['summary', 'body', 'misconceptions']} />
        </section>
      )}

      {entry === 'select' && (
        <section className="att-panel" data-private aria-labelledby="pe-select-h">
          <h3 id="pe-select-h" tabIndex={-1}>Uncover the evidence</h3>
          <p>Toy rule (about these cards only): <strong>every card with a circle on the front has a star on the back.</strong> Uncover up to {budget} cards; your choice stays on this page.</p>
          <div className="att-cards" role="group" aria-label="Cards">
            {deck.map((c) => {
              const isOpen = open.includes(c.id) || showAll, k = classify(c);
              return (
                <button key={c.id} type="button" aria-pressed={open.includes(c.id)} data-testid={`pattern-evidence-card-${c.id}`}
                  className={isOpen && k !== 'irrelevant' ? (k === 'supports' ? 'sup' : 'con') : ''}
                  disabled={!open.includes(c.id) && (open.length >= budget || showAll)}
                  onClick={() => setOpen((o) => (o.includes(c.id) ? o : [...o, c.id]))}>
                  {c.front === 'circle' ? '● circle' : '■ square'}{isOpen ? ` · ${c.back === 'star' ? '★' : 'blank'}` : ''}
                </button>
              );
            })}
          </div>
          <div className="chip-row">
            <button type="button" className="chip" data-testid="pattern-evidence-show-all" onClick={() => setShowAll((x) => !x)}>{showAll ? 'Hide the rest' : 'Show the whole grid'}</button>
            <button type="button" className="chip" onClick={() => { setOpen([]); setShowAll(false); }}>Cover them again</button>
            <button type="button" className="chip" onClick={newSeed}>New grid</button>
          </div>
          <div role="status" data-testid="pattern-evidence-select-result">
            <table className="att-table">
              <thead><tr><th scope="col"></th><th scope="col">Support the rule</th><th scope="col">Contradict it</th><th scope="col">Say nothing (squares)</th><th scope="col">Share of circles with a star</th></tr></thead>
              <tbody>
                <tr><th scope="row">Your {mine.total} card{mine.total === 1 ? '' : 's'}</th><td>{mine.supports}</td><td>{mine.contradicts}</td><td>{mine.irrelevant}</td><td>{Number.isFinite(mine.shareSupporting) ? `${Math.round(mine.shareSupporting * 100)}%` : '—'}</td></tr>
                {showAll && <tr><th scope="row">Whole grid ({all.total})</th><td>{all.supports}</td><td>{all.contradicts}</td><td>{all.irrelevant}</td><td>{Math.round(all.shareSupporting * 100)}%</td></tr>}
              </tbody>
            </table>
            {showAll ? <p className="note">Only a circle with a blank back can contradict the rule; a square cannot, whatever is on its back.</p> : <p className="note">Show the whole grid to compare.</p>}
          </div>
          <ConceptQuote slug="confirmation-bias-and-belief-formation" parts={['summary', 'body', 'misconceptions']} />
        </section>
      )}

      {entry === 'placebo' && (
        <section className="att-panel" aria-labelledby="pe-placebo-h">
          <h3 id="pe-placebo-h" tabIndex={-1}>Take a study design apart</h3>
          <ul className="att-steps" style={{ listStyle: 'none', marginLeft: 0 }}>
            {PARTS.map((p) => <li key={p}><span className="att-dot" style={{ background: PART_COLOUR[p] }} aria-hidden="true" />{PART_LABEL[p]}</li>)}
          </ul>
          <div className="chip-row" role="group" aria-label="Comparison">
            {COMPARISONS.map((c) => <button key={c} type="button" className={`chip${c === cmp ? ' active' : ''}`} aria-pressed={c === cmp} data-testid={`pattern-evidence-cmp-${c}`} onClick={() => setCmp(c)}>{COMPARISON_LABEL[c]}</button>)}
            <button type="button" className="chip" aria-pressed={blind} data-testid="pattern-evidence-blind" onClick={() => setBlind((b) => !b)}>{blind ? 'Blinded: on' : 'Blinded: off'}</button>
          </div>
          <p role="status" data-testid="pattern-evidence-placebo-result">
            In this diagram, a difference between <strong>{ARM_LABEL[COMPARISON_ARMS[cmp][0]].toLowerCase()}</strong> and <strong>{ARM_LABEL[COMPARISON_ARMS[cmp][1]].toLowerCase()}</strong> could come from: {standing.map((p) => PART_LABEL[p]).join(' and ')}.{' '}
            {standing.length === 1 ? 'Only one part differs, so this comparison isolates it.' : 'More than one part differs, so this comparison cannot separate them.'}
          </p>
          <p className="note">Bookkeeping of the design only: the blocks show which parts are present, not how large any effect is.</p>
          <ConceptQuote slug="placebo-and-nocebo-effects" parts={['summary', 'body', 'misconceptions']} testId="pattern-evidence-placebo-quote" />
        </section>
      )}

      {entry === 'motion' && (
        <section className="att-panel" data-private aria-labelledby="pe-motion-h">
          <h3 id="pe-motion-h" tabIndex={-1}>Which display chases?</h3>
          <p className="note">Press Play (or drag Time). One display has a mover that turns toward the other; in the other display both movers turn at random. Your choice stays on this page.</p>
          <fieldset className="att-field">
            <legend>The chase is in the…</legend>
            {(['left', 'right'] as const).map((s) => <label key={s}><input type="radio" name="motion-guess" checked={motionGuess === s} onChange={() => setMotionGuess(s)} data-testid={`pattern-evidence-motion-${s}`} />{s} display</label>)}
          </fieldset>
          <button type="button" className="chip" data-testid="pattern-evidence-motion-reveal" onClick={() => setMotionShown((x) => !x)}>{motionShown ? 'Hide the rules' : 'Reveal the rules'}</button>
          <div role="status" data-testid="pattern-evidence-motion-result">
            {motionShown ? (
              <>
                <p>The chase is in the <strong>{pair.chaseSide}</strong> display (your choice: {motionGuess ?? 'none'}). {(['left', 'right'] as const).map((s) => `${s === 'left' ? 'Left' : 'Right'}: ${(s === 'left' ? pair.left : pair.right).map((m) => `${m.look.name} ${RULE_LABEL[m.rule].toLowerCase()}`).join(', ')}.`).join(' ')}</p>
                <p>{ruleText(chaseMovers[0], chaseMovers)}</p>
                <p className="note">Mean distance between the two movers over the run: left {sepL.toFixed(2)}, right {sepR.toFixed(2)} units (chaser to its target: {closeness.toTarget.toFixed(2)}). The model’s calculation at {noise}% random turning.</p>
              </>
            ) : <p className="note">The rules are hidden.</p>}
          </div>
          <ConceptQuote slug="agency-detection-and-magical-thinking" parts={['summary', 'misconceptions']} />
        </section>
      )}

      {entry === 'imitate' && (
        <section className="att-panel" aria-labelledby="pe-imitate-h">
          <h3 id="pe-imitate-h" tabIndex={-1}>Copy the majority</h3>
          <p className="note">{GROUPS} seeded groups of {POP_N} learners each start with {p0}% variant A and copy for {GENERATIONS} generations by p′ = p + D·p(1 − p)(2p − 1) with chance sampling (reused from the cultural-transmission page).</p>
          <div className="chip-row" role="group" aria-label="Conformity">
            {[-0.5, 0, 0.5].map((x) => <button key={x} type="button" className={`chip${D === x ? ' active' : ''}`} aria-pressed={D === x} data-testid={`pattern-evidence-D-${x}`} onClick={() => setD(x)}>D = {x}</button>)}
          </div>
          <div role="status" data-testid="pattern-evidence-imitate-result">
            <table className="att-table">
              <thead><tr><th scope="col">Group</th>{imit.finals.map((_, i) => <th key={i} scope="col">{i + 1}</th>)}</tr></thead>
              <tbody>
                <tr><th scope="row">Final A, D = {D.toFixed(2)}</th>{imit.finals.map((p, i) => <td key={i}>{Math.round(p * 100)}%</td>)}</tr>
                <tr><th scope="row">Final A, D = 0</th>{base.finals.map((p, i) => <td key={i}>{Math.round(p * 100)}%</td>)}</tr>
              </tbody>
            </table>
            <p>All A: {imit.fixedA}, all B: {imit.fixedB} of {GROUPS} groups; spread {imit.spread.toFixed(3)} (D = 0: {base.spread.toFixed(3)}). The model’s calculation.</p>
          </div>
          <ConceptQuote slug="social-learning-and-cultural-transmission" parts={['summary', 'body']} />
        </section>
      )}
    </SimShell>
  );
}
