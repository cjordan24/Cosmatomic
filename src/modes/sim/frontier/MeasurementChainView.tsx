/**
 * measurement-chain view (Phase 32, Stage 7, dimensions/interpretations): "One experiment, several accounts".
 * #/dimensions/measurement-chain (and #/sim/measurement-chain)
 *
 * Entries (`do=`): chain (default: step through what the formalism assigns), overlay (swap interpretation overlays on
 * the same apparatus), branch (a hypothetical branching diagram), box (the nested apparatus of Schrödinger's cat),
 * friend (Wigner's friend: who can read which record).
 *
 * Address (shareable, nothing personal): do, st, r, i, n, rec, bl, t, hl, obs, ask, seed. Every statement about an
 * interpretation or a thought experiment is pulled from its concept page at runtime (FromConcept).
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactElement } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { getConcept } from '@/shared/knowledge';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { findStatement, findStatements } from './registryText';
import { FromConcept } from './FromConcept';
import {
  BOX_LEVELS, BOX_PARTS, CHAIN, FRIEND_RECORDS, INTERPS, INTERP_IDS, LAST_STAGE, MAX_LEVELS, accessCount, assignment, branchCount, branchRecords,
  branchWeight, canAccess, catRun, drawOutcome, getInterp, partRecord, pilotArm, pilotStart, type InterpId, type Observer,
} from './measurementModel';
import type { ChainMode } from './MeasurementChain3D';
import './frontier.css';

const spec = SPECS.find((s) => s.slug === 'measurement-chain')!;
const MeasurementChain3D = lazy(() => import('./MeasurementChain3D'));
const MODES: { id: ChainMode; label: string }[] = [
  { id: 'chain', label: 'Step through the chain' },
  { id: 'overlay', label: 'Swap interpretations' },
  { id: 'branch', label: 'Branching (hypothetical)' },
  { id: 'box', label: 'Open the cat’s box' },
  { id: 'friend', label: 'Wigner’s friend' },
];
const MODE_IDS = MODES.map((m) => m.id);
const DEFAULT_SEED = seedFromString('measurement');
const D = { r: 50, n: 2, bl: 0, t: 60, hl: 60, obs: 'friend' as Observer };
const stageDefault = (m: ChainMode) => (m === 'chain' ? 0 : LAST_STAGE);
const pct = (x: number) => `${(100 * x).toFixed(1)}%`;

type V2 = [number, number];
/** top view (fallback and "Flat view"): same state as the 3D scene */
function FlatScene(p: { mode: ChainMode; stage: number; pA: number; pB: number; interpId: InterpId; outcome: 'A' | 'B'; pilot: 'A' | 'B'; levels: number; leaf: string; boxLevel: number; decayed: boolean; observer: Observer; asked: boolean; label: string }) {
  const X = (x: number) => 300 + x * 60, Z = (z: number) => 160 + z * 55;
  const interp = getInterp(p.interpId);
  const line = (a: V2, b: V2, col: string, w: number, op = 1, dash?: string) => <line x1={X(a[0])} y1={Z(a[1])} x2={X(b[0])} y2={Z(b[1])} stroke={col} strokeWidth={w} strokeOpacity={op} strokeDasharray={dash} />;
  let body: ReactElement;
  if (p.mode === 'chain' || p.mode === 'overlay') {
    const SRC: V2 = [-4.4, 0], SPL: V2 = [-2.4, 0], DA: V2 = [0, 1.3], DB: V2 = [0, -1.3], PTR: V2 = [2.2, 0], REC: V2 = [4.2, 0];
    const single = p.mode === 'overlay' ? interp.singleAt : null;
    const chosen = interp.trajectory && p.mode === 'overlay' ? p.pilot : p.outcome;
    const keep = (b: 'A' | 'B', at: number) => (p.mode === 'overlay' && interp.trajectory) || single === null || at < single || b === chosen;
    const two = p.mode === 'overlay' && interp.records === 2;
    body = (
      <g>
        {line(SRC, SPL, '#d6e2ff', 6)}
        {p.stage >= 1 && keep('A', 1) && line(SPL, DA, '#6fc3ff', 2 + 8 * p.pA)}
        {p.stage >= 1 && keep('B', 1) && line(SPL, DB, '#ff9f6b', 2 + 8 * p.pB)}
        {p.mode === 'overlay' && interp.trajectory && p.stage >= 1 && line(SPL, chosen === 'A' ? DA : DB, '#fff', 2)}
        {p.stage >= 3 && keep('A', 3) && line(DA, PTR, '#6fc3ff', 2)}
        {p.stage >= 3 && keep('B', 3) && line(DB, PTR, '#ff9f6b', 2)}
        {p.stage >= 4 && line(PTR, REC, '#f2efe6', 2, 1, p.mode === 'chain' ? '6 4' : undefined)}
        {([['source', SRC], ['splitter', SPL], ['detector A', DA], ['detector B', DB], ['pointer', PTR]] as [string, V2][]).map(([t, c], i) => (
          <g key={t} opacity={p.stage >= [0, 1, 2, 2, 3][i] ? 1 : 0.35}><circle cx={X(c[0])} cy={Z(c[1])} r={14} fill="#2d3654" stroke="#9aa7c7" /><text x={X(c[0])} y={Z(c[1]) - 20} fontSize={12} fill="#e6ecff" textAnchor="middle">{t}</text></g>
        ))}
        {two ? (['A', 'B'] as const).map((k, i) => (
          <g key={k} opacity={p.stage >= 4 ? 1 : 0.3}><rect x={X(REC[0]) - 20} y={Z(i ? -0.8 : 0.8) - 12} width={40} height={24} fill={k === 'A' ? '#6fc3ff' : '#ff9f6b'} /><text x={X(REC[0])} y={Z(i ? -0.8 : 0.8) + 4} fontSize={12} textAnchor="middle">“{k}”</text></g>
        )) : (
          <g opacity={p.stage >= 4 ? 1 : 0.3}><rect x={X(REC[0]) - 20} y={Z(0) - 16} width={40} height={32} fill="#f2efe6" /><text x={X(REC[0])} y={Z(0) + 4} fontSize={12} textAnchor="middle">{p.mode === 'overlay' && p.stage >= 4 ? `“${chosen}”` : 'record'}</text></g>
        )}
        {p.mode === 'chain' && p.stage >= 4 && <g><circle cx={X(3.2)} cy={Z(-0.9)} r={13} fill="none" stroke="#ff6b6b" strokeWidth={3} /><text x={X(3.2)} y={Z(-0.9) + 5} fontSize={16} fill="#ff8a8a" textAnchor="middle">?</text><text x={X(3.2)} y={Z(-0.9) - 20} fontSize={12} fill="#ff8a8a" textAnchor="middle">unresolved inference</text></g>}
        {single !== null && (() => { const c = [SRC, SPL, chosen === 'A' ? DA : DB, PTR, REC][single]; return <circle cx={X(c[0])} cy={Z(c[1])} r={22} fill="none" stroke="#ffd34d" strokeWidth={3} />; })()}
        {p.mode === 'overlay' && <text x={300} y={20} fontSize={13} fill="#ffd34d" textAnchor="middle">{interp.label}: {interp.marker}</text>}
      </g>
    );
  } else if (p.mode === 'branch') {
    const n = Math.max(1, p.levels), recs: string[] = [];
    for (let k = 0; k <= n; k++) recs.push(...branchRecords(k));
    const pos = (r: string): V2 => { const k = r.length, i = k ? parseInt(r.replace(/A/g, '0').replace(/B/g, '1'), 2) : 0; return [-3.5 + (7 * k) / n, ((i + 0.5) / 2 ** k - 0.5) * 5]; };
    body = (
      <g>
        <text x={300} y={18} fontSize={13} fill="#ffb347" textAnchor="middle">HYPOTHETICAL: branching has never been observed</text>
        {recs.filter((r) => r).map((r) => line(pos(r.slice(0, -1)), pos(r), p.leaf.startsWith(r) ? '#ffd34d' : r.endsWith('A') ? '#6fc3ff' : '#ff9f6b', p.leaf.startsWith(r) ? 4 : 1.5))}
        {recs.map((r) => <circle key={r || 'root'} cx={X(pos(r)[0])} cy={Z(pos(r)[1])} r={p.leaf.startsWith(r) ? 6 : 4} fill={p.leaf.startsWith(r) ? '#ffd34d' : '#9aa7c7'} />)}
        {recs.filter((r) => r.length === n && (n <= 3 || r === p.leaf)).map((r) => <text key={`t${r}`} x={X(pos(r)[0]) + 10} y={Z(pos(r)[1]) + 4} fontSize={11} fill={r === p.leaf ? '#ffd34d' : '#cfd8f0'}>{r}</text>)}
      </g>
    );
  } else if (p.mode === 'box') {
    body = (
      <g>
        <rect x={110} y={50} width={380} height={220} fill={p.boxLevel ? 'none' : '#7a5a3a'} stroke="#c7a27a" strokeWidth={3} />
        {BOX_PARTS.map((part, i) => (
          <g key={part.id} transform={`translate(${150 + i * 72}, 160)`}>
            <rect x={-30} y={-30} width={60} height={60} fill={p.boxLevel > i ? '#2d3654' : '#4a5168'} stroke="#9aa7c7" opacity={p.boxLevel >= 1 || i === 0 ? 1 : 0} />
            <text y={-38} fontSize={10} fill="#e6ecff" textAnchor="middle" opacity={p.boxLevel >= 1 ? 1 : 0}>{part.id}</text>
            <text y={4} fontSize={10} fill={p.boxLevel > i ? '#ffd34d' : '#cfd8f0'} textAnchor="middle">{p.boxLevel > i ? partRecord(i, p.decayed) : p.boxLevel >= 1 ? 'closed' : ''}</text>
          </g>
        ))}
        {p.boxLevel === 0 && <text x={300} y={165} fontSize={14} fill="#fff" textAnchor="middle">closed box</text>}
      </g>
    );
  } else {
    const inside = p.observer === 'friend';
    body = (
      <g>
        <rect x={130} y={60} width={220} height={200} fill={inside ? 'none' : '#6c7aa6'} stroke="#9aa7c7" strokeWidth={3} />
        <text x={240} y={50} fontSize={12} fill="#e6ecff" textAnchor="middle">{inside ? 'lab (seen from inside)' : 'lab (opaque from outside)'}</text>
        {inside && <g><circle cx={180} cy={160} r={14} fill="#7ee2a8" stroke="#ffd34d" strokeWidth={3} /><text x={180} y={190} fontSize={11} fill="#e6ecff" textAnchor="middle">friend</text>
          <rect x={270} y={110} width={30} height={22} fill="#58627f" stroke="#ffd34d" strokeWidth={3} /><text x={285} y={104} fontSize={11} fill="#e6ecff" textAnchor="middle">detector</text>
          <rect x={240} y={200} width={36} height={22} fill="#f2efe6" stroke="#ffd34d" strokeWidth={3} /><text x={258} y={238} fontSize={11} fill="#e6ecff" textAnchor="middle">notebook</text></g>}
        <circle cx={480} cy={160} r={14} fill="#c79bff" stroke={inside ? 'none' : '#ffd34d'} strokeWidth={3} /><text x={480} y={190} fontSize={11} fill="#e6ecff" textAnchor="middle">Wigner</text>
        {p.asked && <line x1={350} y1={160} x2={466} y2={160} stroke="#ffd34d" strokeWidth={2} strokeDasharray="6 4" />}
        {p.asked && <text x={408} y={150} fontSize={11} fill="#ffd34d" textAnchor="middle">report</text>}
      </g>
    );
  }
  return <svg className="fr-flat" viewBox="0 0 600 320" role="img" aria-label={p.label}><rect width={600} height={320} fill="#1b2030" />{body}</svg>;
}

export default function MeasurementChainView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'chain', MODE_IDS) as ChainMode);
  const [mode, setMode] = useState<ChainMode>(entry);
  const [stage, setStage] = useState(() => Math.round(q.num('st', stageDefault(entry), 0, LAST_STAGE)));
  const [r, setR] = useState(() => Math.round(q.num('r', D.r, 0, 100)));
  const [interpId, setInterpId] = useState(() => q.str('i', 'copenhagen', INTERP_IDS) as InterpId);
  const [levels, setLevels] = useState(() => Math.round(q.num('n', D.n, 1, MAX_LEVELS)));
  const [leaf, setLeaf] = useState(() => q.str('rec', 'A'.repeat(levels)));
  const [boxLevel, setBoxLevel] = useState(() => Math.round(q.num('bl', D.bl, 0, BOX_LEVELS)));
  const [t, setT] = useState(() => Math.round(q.num('t', D.t, 0, 300)));
  const [half, setHalf] = useState(() => Math.round(q.num('hl', D.hl, 5, 120)));
  const [observer, setObserver] = useState<Observer>(() => q.str('obs', 'friend', ['friend', 'wigner']) as Observer);
  const [asked, setAsked] = useState(() => q.flag('ask'));
  const [seed, setSeed] = useState(() => q.num('seed', DEFAULT_SEED, 0, 0xffffffff));
  const [flat, setFlat] = useState(false);

  // keep the tracked record valid for the number of levels
  const records = useMemo(() => branchRecords(levels), [levels]);
  const tracked = records.includes(leaf) ? leaf : records[0];

  useEffect(() => {
    q.write({ do: mode, st: stage, r, i: interpId, n: levels, rec: tracked, bl: boxLevel, t, hl: half, obs: observer, ask: asked, seed },
      { do: 'chain', st: stageDefault(mode), r: D.r, i: 'copenhagen', n: D.n, rec: 'A'.repeat(levels), bl: D.bl, t: D.t, hl: D.hl, obs: D.obs, ask: false, seed: DEFAULT_SEED });
  }, [mode, stage, r, interpId, levels, tracked, boxLevel, t, half, observer, asked, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry === 'chain') return;
    const el = document.getElementById(`mc-${entry}-h`);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const R = r / 100;
  const asg = assignment(stage, R);
  const pA = R, pB = 1 - R;
  const outcome = drawOutcome(seed, R);
  const pilot = pilotArm(pilotStart(seed), R);
  const interp = getInterp(interpId);
  const run = catRun(seed, t, half);
  const concepts = useMemo(() => Object.fromEntries(
    ['quantum-measurement-problem', 'interpretations-of-quantum-mechanics', 'everett-many-worlds', 'quantum-decoherence', 'schrodingers-cat', 'wigners-friend'].map((s) => [s, getConcept(s)]),
  ), []);

  const switchMode = (m: ChainMode) => { setMode(m); if (m === 'chain' || m === 'overlay') setStage(stageDefault(m)); };
  const reset = () => {
    setMode('chain'); setStage(0); setR(D.r); setInterpId('copenhagen'); setLevels(D.n); setLeaf('AA'); setBoxLevel(D.bl); setT(D.t); setHalf(D.hl);
    setObserver(D.obs); setAsked(false); setSeed(DEFAULT_SEED); setFlat(false);
  };

  // ------------------------------------------------------------ words for the scene
  const description = (() => {
    switch (mode) {
      case 'chain': return `Measurement chain at stage ${stage + 1} of 5, ${CHAIN[stage].label}. The formalism assigns ${asg.components.map((c) => `${c.label} with amplitude ${c.amp.toFixed(3)} (probability ${pct(c.prob)})`).join(' and ')}.${asg.unresolved ? ' The step from these amplitudes to one written record is marked as an unresolved inference.' : ''}`;
      case 'overlay': return `${interp.label} overlay on the same apparatus at stage ${stage + 1}. ${interp.singleAt === null ? 'No single result is marked.' : `A single result is marked at ${CHAIN[interp.singleAt].label}.`} Records drawn: ${interp.records}. ${interp.marker}.${interp.interpretation ? '' : ' Labelled: not an interpretation.'}`;
      case 'branch': return `Hypothetical branching diagram, never observed: ${levels} measurements, ${branchCount(levels)} branches. Tracked observer record ${tracked}, Born weight ${branchWeight(tracked, R).toFixed(4)}.`;
      case 'box': return boxLevel === 0 ? 'The box is closed. Possible outcomes are listed; nothing is recorded yet on this page.' : `Opened ${boxLevel} of ${BOX_LEVELS} layers. Recorded run: ${BOX_PARTS.slice(0, boxLevel).map((_, i) => partRecord(i, run.decayed)).join(', ')}.`;
      case 'friend': return `${observer === 'friend' ? 'Inside the lab, as the friend: the walls are see-through' : 'Outside, as Wigner: the lab walls are opaque'}. Records this observer can read: ${accessCount(observer, asked)} of ${FRIEND_RECORDS.length}.${asked ? ' Wigner has asked the friend for a report.' : ''}`;
    }
  })();

  // ------------------------------------------------------------ controls, readouts, presets
  const controls: ControlDef[] = [
    { kind: 'slider', id: 'r', label: 'Splitter: share sent to path A (reflectivity R)', min: 0, max: 100, step: 5, value: r, unit: '%', onChange: setR, hint: 'Amplitudes √R and √(1 − R); probabilities R and 1 − R (Born rule).' },
  ];
  if (mode === 'chain' || mode === 'overlay') controls.push({ kind: 'slider', id: 'st', label: 'Stage along the chain', min: 0, max: LAST_STAGE, step: 1, value: stage, onChange: setStage, hint: CHAIN[stage].label });
  if (mode === 'branch') controls.push({ kind: 'slider', id: 'n', label: 'Measurements in a row', min: 1, max: MAX_LEVELS, step: 1, value: levels, onChange: (v) => { setLevels(v); setLeaf((l) => (l + 'A'.repeat(4)).slice(0, v)); } });
  if (mode === 'box') {
    controls.push(
      { kind: 'slider', id: 'bl', label: 'Layers opened', min: 0, max: BOX_LEVELS, step: 1, value: boxLevel, onChange: setBoxLevel, hint: boxLevel ? BOX_PARTS[boxLevel - 1].label : 'closed' },
      { kind: 'slider', id: 't', label: 'Time the box stays closed', min: 0, max: 300, step: 5, value: t, unit: 'min', onChange: setT },
      { kind: 'slider', id: 'hl', label: 'Half-life (illustrative)', min: 5, max: 120, step: 5, value: half, unit: 'min', onChange: setHalf },
    );
  }
  controls.push({ kind: 'toggle', id: 'flat', label: 'Flat view (from above)', value: flat || !has3D, onChange: setFlat });

  const readouts: Readout[] = (() => {
    switch (mode) {
      case 'chain': return [
        { label: 'Stage', value: `${stage + 1}. ${CHAIN[stage].label}` },
        { label: 'Terms the formalism assigns', value: String(asg.components.length) },
        { label: 'P(A) = |√R|²', value: stage ? pct(pA) : '—' },
        { label: 'P(B) = |√(1 − R)|²', value: stage ? pct(pB) : '—' },
        { label: 'One record from the formalism alone?', value: asg.unresolved ? 'no: unresolved inference' : stage >= 3 ? 'not yet: two pointer terms' : 'not yet' },
      ];
      case 'overlay': return [
        { label: 'Account', value: interp.label },
        { label: 'Single result marked at', value: interp.singleAt === null ? 'nowhere' : CHAIN[interp.singleAt].label },
        { label: 'Written records drawn', value: String(interp.records) },
        { label: 'Seeded illustrative outcome', value: interp.records === 2 ? 'both (A and B)' : interp.trajectory ? pilot : outcome },
      ];
      case 'branch': return [
        { label: 'Measurements', value: String(levels) },
        { label: 'Branches 2ⁿ (hypothetical)', value: String(branchCount(levels)) },
        { label: 'Tracked record', value: tracked },
        { label: 'Born weight of the tracked branch', value: branchWeight(tracked, R).toFixed(4) },
      ];
      case 'box': return [
        { label: 'Layers opened', value: `${boxLevel} of ${BOX_LEVELS}` },
        { label: 'P(decayed by t) = 1 − 2^(−t/T½)', value: run.p.toFixed(3) },
        { label: 'Elapsed half-lives', value: (t / half).toFixed(2) },
        { label: 'Recorded run (seeded draw)', value: boxLevel ? (run.decayed ? 'decayed' : 'not decayed') : 'not looked at yet' },
      ];
      case 'friend': return [
        { label: 'Observer', value: observer === 'friend' ? 'Friend (inside)' : 'Wigner (outside)' },
        { label: 'Records this observer can read', value: `${accessCount(observer, asked)} of ${FRIEND_RECORDS.length}` },
        { label: 'Report asked for', value: asked ? 'yes' : 'no' },
      ];
    }
  })();

  const presets: Preset[] = [
    { id: 'even', label: 'Even split (R = 50%)', apply: () => setR(50) },
    { id: 'uneven', label: 'Uneven split (R = 80%)', apply: () => setR(80) },
    { id: 'whole', label: 'Whole chain at once', apply: () => { if (mode !== 'chain' && mode !== 'overlay') setMode('chain'); setStage(LAST_STAGE); } },
    { id: 'draw', label: 'New seeded draw', apply: () => setSeed((s) => (s + 1) >>> 0) },
  ];

  const three = has3D && !flat;
  const flatView = <FlatScene mode={mode} stage={stage} pA={pA} pB={pB} interpId={interpId} outcome={outcome} pilot={pilot} levels={levels} leaf={tracked} boxLevel={boxLevel} decayed={run.decayed} observer={observer} asked={asked} label={description} />;
  const qmp = concepts['quantum-measurement-problem'], qi = concepts['interpretations-of-quantum-mechanics'];
  const testLines = interp.test.flatMap((x) => findStatements(concepts[x.concept], x.find).map((s) => ({ s, slug: x.concept })));

  return (
    <SimShell spec={spec} onReset={reset} controls={controls} readouts={readouts} presets={presets}
      stages={mode === 'chain' || mode === 'overlay' ? { list: CHAIN.map((c, i) => ({ id: c.id, label: c.label, description: assignment(i, R).components.map((x) => x.label).join(' + ') })), current: stage, onSelect: setStage } : undefined}
      annotations={[
        'Step along the chain with Next ▸ or the stage slider: the beam thickness follows |amplitude|².',
        'Move the splitter slider: both terms keep their amplitudes all the way to the pointer.',
        'At the last stage the page marks the step from two amplitudes to one written record as an unresolved inference.',
        'Then swap interpretations on the same apparatus, or open the branching, box and friend views.',
      ]}>
      <div className="fr-modes" role="group" aria-label="Views of the same experiment">
        {MODES.map((m) => <button key={m.id} className="chip" aria-pressed={mode === m.id} data-testid={`mc-mode-${m.id}`} onClick={() => switchMode(m.id)}>{m.label}</button>)}
      </div>
      <div className="fr-wrap" data-renderer={three ? '3d' : '2d'} data-testid="measurement-chain-scene" data-mode={mode}>
        {three ? (
          <Suspense fallback={flatView}>
            <MeasurementChain3D description={description} announce={description.slice(0, 160)} fallback={flatView} mode={mode} stage={stage} pA={pA} pB={pB}
              interp={mode === 'overlay' ? interp : null} outcome={outcome} pilot={pilot} levels={levels} leaf={tracked} boxLevel={boxLevel} decayed={run.decayed} observer={observer} asked={asked} />
          </Suspense>
        ) : flatView}
      </div>

      {mode === 'chain' && (
        <section className="fr-panel" aria-labelledby="mc-chain-h">
          <h3 id="mc-chain-h" tabIndex={-1}>What the formalism assigns at stage {stage + 1}: {CHAIN[stage].label}</h3>
          <table className="fr-table" data-testid="mc-assignment">
            <thead><tr><th scope="col">Term</th><th scope="col">Amplitude</th><th scope="col">|amplitude|²</th></tr></thead>
            <tbody>{asg.components.map((c) => <tr key={c.label}><th scope="row">{c.label}</th><td>{c.amp.toFixed(3)}</td><td>{pct(c.prob)}</td></tr>)}</tbody>
          </table>
          <div className="chip-row">
            <button className="chip" disabled={stage <= 0} onClick={() => setStage(stage - 1)}>◂ Previous stage</button>
            <button className="chip primary" disabled={stage >= LAST_STAGE} data-testid="mc-next" onClick={() => setStage(stage + 1)}>Next stage ▸</button>
          </div>
          <p data-testid="mc-unresolved" className={asg.unresolved ? 'fr-unresolved' : 'note'}>
            {asg.unresolved
              ? 'Unresolved inference: the formalism, applied to the whole chain, still assigns both terms. This page does not supply the step from these amplitudes to one written record; the concept page says why that step is disputed.'
              : asg.macroscopic ? 'Both pointer positions now carry an amplitude. The next stage is the written record.' : 'Amplitudes only so far. Step on to the detectors and the pointer.'}
          </p>
          {stage >= 3 && <FromConcept slug="quantum-measurement-problem" testid="mc-chain-quote" text={[findStatement(qmp, /linear way quantum states evolve/), findStatement(qmp, /nobody has said/)].filter((s): s is string => !!s)} />}
        </section>
      )}

      {mode === 'overlay' && (
        <section className="fr-panel" aria-labelledby="mc-overlay-h">
          <h3 id="mc-overlay-h" tabIndex={-1}>One apparatus, several accounts</h3>
          <fieldset className="fr-row">
            <legend>Overlay</legend>
            {INTERPS.map((x) => <label key={x.id}><input type="radio" name="mc-interp" checked={interpId === x.id} onChange={() => setInterpId(x.id)} data-testid={`mc-interp-${x.id}`} />{x.label}</label>)}
          </fieldset>
          {!interp.interpretation && <p className="fr-hypo" data-testid="mc-not-interp">Not an interpretation</p>}
          <p className="note" data-testid="mc-overlay-scene">In the scene: {interp.marker}{interp.singleAt !== null ? ` (marked at ${CHAIN[interp.singleAt].label})` : ''}; {interp.records === 2 ? 'two records drawn' : 'one record drawn'}{interp.trajectory ? '; the white line is the one particle path, the wide translucent tubes the wave' : ''}{interp.environment ? '; small green dots are environment particles' : ''}. The scene is a drawing of the account, not a measurement.</p>
          <FromConcept slug={interp.concept} testid="mc-overlay-quote" text={findStatement(concepts[interp.concept], interp.find)} />
          <div className="fr-flag" data-testid="mc-testable">
            <strong>Distinct testable predictions?</strong>
            {testLines.length ? testLines.map((x, i) => <FromConcept key={i} slug={x.slug} text={x.s} />)
              : <p className="note">The concept pages hold no sentence about a distinct testable prediction of this account, so this page makes no claim either way.</p>}
          </div>
          <FromConcept slug="interpretations-of-quantum-mechanics" text={findStatement(qi, /differ in what they say is real/)} />
        </section>
      )}

      {mode === 'branch' && (
        <section className="fr-panel" aria-labelledby="mc-branch-h">
          <h3 id="mc-branch-h" tabIndex={-1}>Branching: a hypothetical diagram <span className="fr-hypo">never observed</span></h3>
          <div className="fr-row">
            <label>Track the observer record
              <select value={tracked} onChange={(e) => setLeaf(e.target.value)} data-testid="mc-leaf">
                {records.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </label>
          </div>
          <p data-testid="mc-branch-count">{levels} measurement{levels > 1 ? 's' : ''} → <strong>{branchCount(levels)}</strong> branches in this diagram (2<sup>{levels}</sup>). The tracked observer’s record reads <strong>{tracked}</strong>; the formalism’s weight for that branch is {branchWeight(tracked, R).toFixed(4)} (the product of R for each A and 1 − R for each B).</p>
          <FromConcept slug="everett-many-worlds" testid="mc-branch-quote" text={[findStatement(concepts['everett-many-worlds'], /Branching is an interpretation/), findStatement(concepts['everett-many-worlds'], /Probability is arguably/)].filter((s): s is string => !!s)} />
        </section>
      )}

      {mode === 'box' && (
        <section className="fr-panel" aria-labelledby="mc-box-h">
          <h3 id="mc-box-h" tabIndex={-1}>Open the nested apparatus, one layer at a time</h3>
          <div className="chip-row">
            <button className="chip primary" disabled={boxLevel >= BOX_LEVELS} data-testid="mc-open" onClick={() => setBoxLevel(boxLevel + 1)}>{boxLevel ? 'Open the next layer' : 'Open the box'}</button>
            <button className="chip" disabled={boxLevel === 0} onClick={() => setBoxLevel(0)}>Close everything</button>
            <button className="chip" onClick={() => setSeed((s) => (s + 1) >>> 0)}>New seeded run</button>
          </div>
          <table className="fr-table" data-testid="mc-box-table">
            <thead><tr><th scope="col">Part</th><th scope="col">Possible outcomes (model’s calculation)</th><th scope="col">The recorded one</th></tr></thead>
            <tbody>
              {BOX_PARTS.map((part, i) => (
                <tr key={part.id}>
                  <th scope="row">{part.label}</th>
                  <td>{part.outcomes[0]} ({pct(1 - run.p)}) or {part.outcomes[1]} ({pct(run.p)})</td>
                  <td>{boxLevel > i ? <strong>{partRecord(i, run.decayed)}</strong> : <span className="note">not looked at yet</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note">The half-life is illustrative. The recorded run is one seeded draw against the decay probability, so the same address gives the same run. The step-through of the thought experiment itself is in the <a href="#/dimensions/schrodingers-cat">Schrödinger’s cat simulation</a>.</p>
          <FromConcept slug="schrodingers-cat" testid="mc-box-quote" text={[findStatement(concepts['schrodingers-cat'], /imagined scenario/), findStatement(concepts['schrodingers-cat'], /applied to the whole set-up/)].filter((s): s is string => !!s)} />
        </section>
      )}

      {mode === 'friend' && (
        <section className="fr-panel" aria-labelledby="mc-friend-h">
          <h3 id="mc-friend-h" tabIndex={-1}>Who can read which record?</h3>
          <fieldset className="fr-row">
            <legend>See it as</legend>
            <label><input type="radio" name="mc-obs" checked={observer === 'friend'} onChange={() => setObserver('friend')} data-testid="mc-obs-friend" />The friend, inside the lab</label>
            <label><input type="radio" name="mc-obs" checked={observer === 'wigner'} onChange={() => setObserver('wigner')} data-testid="mc-obs-wigner" />Wigner, outside</label>
            <label><input type="checkbox" checked={asked} onChange={(e) => setAsked(e.target.checked)} data-testid="mc-ask" />Wigner asks the friend for a report</label>
          </fieldset>
          <table className="fr-table" data-testid="mc-friend-table">
            <thead><tr><th scope="col">Record</th><th scope="col">Friend</th><th scope="col">Wigner</th></tr></thead>
            <tbody>
              {FRIEND_RECORDS.map((rec) => (
                <tr key={rec.id}>
                  <th scope="row">{rec.label}</th>
                  {(['friend', 'wigner'] as const).map((o) => <td key={o} className={o === observer ? (canAccess(o, rec.id, asked) ? 'fr-hit' : 'fr-miss') : undefined}>{canAccess(o, rec.id, asked) ? 'can read' : 'cannot read'}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="note">The table follows a stated rule of this drawing: the lab is closed, so only what passes through the door reaches Wigner.</p>
          <FromConcept slug="wigners-friend" testid="mc-friend-quote" text={[findStatement(concepts['wigners-friend'], /treats the friend plus/), findStatement(concepts['wigners-friend'], /no-go theorems/)].filter((s): s is string => !!s)} />
        </section>
      )}
    </SimShell>
  );
}
