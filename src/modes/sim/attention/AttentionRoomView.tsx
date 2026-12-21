/**
 * attention-room view (Phase 32, Stage 7). #/perception/attention-room, #/time/attention-room, #/sim/attention-room
 *
 * Entries (`do=`), read once when the view mounts; the entry buttons switch in place and keep the address in step:
 *   track     (default) follow the orange ball and count its wall bounces while shelf objects change; mark what changed,
 *             then reveal and replay on the same clock with the changed objects ringed
 *   illusion  two rods in a corridor; move the viewpoint; true lengths against projected lengths
 *   reveal    a screen slides away from an object in stages; guess the shape before each stage
 *   hick      1, 2, 4 or 8 response pads; your mean times against log2(N + 1)
 *   interval  watch an interval (seeded 2 to 8 s), reproduce it by holding a button, overlay both on one time axis
 *   cue       the same interval plain and with a busy room plus a counting task; compare the two estimates
 *   replay    after a tracking run: a timeline of when each shelf change happened, missed ones first
 *
 * Address (shareable, nothing personal): do, seed, n (other balls), c (changes), v (viewpoint %), rods, busy, nt (pads).
 * Every personal count, mark, guess, time and estimate is React state inside `data-private`; nothing is stored or sent.
 */
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { linearFit, mean } from '../time/perceptionStats';
import { SPECS } from './specs';
import {
  BALL_R, CORRIDOR, HICK_SIZES, MAX_CHANGES, MAX_DISTRACTORS, MIN_CHANGES, MIN_DISTRACTORS, REVEAL_SHAPES, REVEAL_STAGES, ROOM_X, ROOM_Z,
  TRACK_DT, TRACK_T, VIEW_H, ballAt, blinkTimes, busyMovers, changeText, colourHex, compareEstimate, compareGuesses, corridorLines,
  hickX, hiddenShape, illusionReadout, intervalSeconds, makeTrack, missedTimeline, objectsAt, project, rodEnds, screenEdge,
  scoreNoticed, targetBounces, viewpoint, type Mark, type RodSet, type Shape, type ShelfObject,
} from './attentionModel';
import { ConceptQuote } from './ConceptQuote';
import type { RoomScene } from './AttentionRoom3D';
import './attention.css';

const spec = SPECS.find((s) => s.slug === 'attention-room')!;
const AttentionRoom3D = lazy(() => import('./AttentionRoom3D'));

const ENTRIES = ['track', 'illusion', 'reveal', 'hick', 'interval', 'cue', 'replay'] as const;
type Entry = (typeof ENTRIES)[number];
const ENTRY_LABEL: Record<Entry, string> = {
  track: 'Follow one ball', illusion: 'Two rods in a corridor', reveal: 'Guess before the reveal', hick: 'More pads to choose from',
  interval: 'Watch, then reproduce', cue: 'Plain or busy room', replay: 'When did the changes happen?',
};
const DEFAULT_SEED = seedFromString('attention-room');
const DEF = { do: 'track', seed: DEFAULT_SEED, n: 4, c: 3, v: 0, rods: 'equalScreen', busy: false, nt: 1 } as const;
const PER_BLOCK = 8;
const ANTICIPATION_MS = 100;
const RODS: { value: RodSet; label: string }[] = [
  { value: 'equalScreen', label: 'Equal on screen from the corridor' },
  { value: 'equal3d', label: 'Equal in the room' },
];
const fmt = (s: number) => s.toFixed(1);

// ───────────────────────────── 2D drawings (fallback and "Flat view"): the same state as the 3D scene

function glyph(shape: Shape, x: number, y: number, s: number, fill: string, key?: string | number) {
  switch (shape) {
    case 'cube': return <rect key={key} x={x - s / 2} y={y - s / 2} width={s} height={s} fill={fill} />;
    case 'sphere': return <circle key={key} cx={x} cy={y} r={s / 2} fill={fill} />;
    case 'cylinder': return <rect key={key} x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s / 2.2} fill={fill} />;
    case 'cone': return <polygon key={key} points={`${x},${y - s / 2} ${x + s / 2},${y + s / 2} ${x - s / 2},${y + s / 2}`} fill={fill} />;
    case 'pyramid': return <polygon key={key} points={`${x},${y - s / 2} ${x + s / 2},${y} ${x},${y + s / 2} ${x - s / 2},${y}`} fill={fill} />;
  }
}

function FlatRoom({ scene, label }: { scene: RoomScene; label: string }) {
  const S = 50, W = 11 * S, H = 8 * S, X = (x: number) => W / 2 + x * S, Z = (z: number) => H / 2 + 0.6 * S + z * S;
  const floor = <rect x={X(-ROOM_X - BALL_R)} y={Z(-ROOM_Z - BALL_R)} width={(ROOM_X + BALL_R) * 2 * S} height={(ROOM_Z + BALL_R) * 2 * S} fill="#1b2030" stroke="#6f7fae" strokeWidth={2} />;
  if (scene.kind === 'track') {
    return (
      <svg className="att-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <rect width={W} height={H} fill="#141927" />{floor}
        {scene.ghosts.map((o) => <rect key={`g${o.id}`} x={X(o.pos[0]) - 12} y={Z(o.pos[2]) - 12} width={24} height={24} fill="none" stroke={colourHex(o.colour)} strokeDasharray="4 3" />)}
        {scene.objects.map((o) => (
          <g key={o.id}>
            {glyph(o.shape, X(o.pos[0]), Z(o.pos[2]), 22, colourHex(o.colour))}
            {scene.ringed.includes(o.id) && <circle cx={X(o.pos[0])} cy={Z(o.pos[2])} r={19} fill="none" stroke="#ffd34d" strokeWidth={3} />}
            <text x={X(o.pos[0])} y={Z(o.pos[2]) + 28} fontSize={11} fill="#9aa6c8" textAnchor="middle">shelf {o.id + 1}</text>
          </g>
        ))}
        {scene.balls.map((b, i) => <circle key={i} cx={X(b.x)} cy={Z(b.z)} r={BALL_R * S} fill={b.target ? '#f39a4a' : '#7d8db8'} />)}
      </svg>
    );
  }
  if (scene.kind === 'illusion') {
    // the same pinhole projection the readouts use, drawn at the reference image size
    const cam = viewpoint(scene.v), ends = rodEnds(scene.rods), VW = VIEW_H * 4 / 3;
    const P = (p: [number, number] | null) => (p ? [VW / 2 + p[0], VIEW_H / 2 - p[1]] : null);
    const seg = (a: [number, number, number], b: [number, number, number], colour: string, w: number, key: string | number) => {
      const pa = P(project(a, cam)), pb = P(project(b, cam));
      return pa && pb ? <line key={key} x1={pa[0]} y1={pa[1]} x2={pb[0]} y2={pb[1]} stroke={colour} strokeWidth={w} strokeLinecap="round" /> : null;
    };
    return (
      <svg className="att-flat" viewBox={`0 0 ${VW} ${VIEW_H}`} role="img" aria-label={label}>
        <rect width={VW} height={VIEW_H} fill="#141927" />
        {corridorLines().map((l, i) => {
          // clip segments that pass behind the camera to the part in front of it
          const f = (t: number): [number, number, number] => [l[0][0] + (l[1][0] - l[0][0]) * t, l[0][1] + (l[1][1] - l[0][1]) * t, l[0][2] + (l[1][2] - l[0][2]) * t];
          let t0 = 0; while (t0 < 1 && !project(f(t0), cam)) t0 += 0.02;
          return t0 < 1 ? seg(f(t0), l[1], '#6f7fae', 1.5, i) : null;
        })}
        {seg(...ends.near, '#f39a4a', 7, 'near')}
        {seg(...ends.far, '#5aa7f2', 7, 'far')}
        {scene.showTruth && (
          <>
            {seg([CORRIDOR.halfWidth + 0.3, 0, ends.near[0][2]], [CORRIDOR.halfWidth + 0.3, ends.near[1][0] - ends.near[0][0], ends.near[0][2]], '#f39a4a', 3, 'tn')}
            {seg([CORRIDOR.halfWidth + 0.3, 0, ends.far[0][2]], [CORRIDOR.halfWidth + 0.3, ends.far[1][0] - ends.far[0][0], ends.far[0][2]], '#5aa7f2', 3, 'tf')}
          </>
        )}
      </svg>
    );
  }
  if (scene.kind === 'reveal') {
    const C = W / 2, base = H - 80, s = 220, edge = scene.uncovered ? 2 : screenEdge(scene.stage);
    return (
      <svg className="att-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <rect width={W} height={H} fill="#141927" />
        {glyph(scene.shape, C, base - s / 2, s, '#5fd09a')}
        <rect x={C + edge * (s / 2)} y={40} width={W} height={H - 60} fill="#3a4566" />
      </svg>
    );
  }
  if (scene.kind === 'hick') {
    return (
      <svg className="att-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        <rect width={W} height={H} fill="#141927" />
        {Array.from({ length: scene.n }, (_, i) => {
          const a = scene.n === 1 ? 0 : -0.9 + (1.8 * i) / (scene.n - 1);
          const x = W / 2 + Math.sin(a) * 3 * S, y = H - 60 - Math.cos(a) * 3 * S + 60;
          return <g key={i}><circle cx={x} cy={y} r={22} fill={i === scene.lit ? '#7df9ff' : '#3a4566'} /><text x={x} y={y + 5} textAnchor="middle" fontSize={14} fill={i === scene.lit ? '#04101a' : '#e6ecff'}>{i + 1}</text></g>;
        })}
      </svg>
    );
  }
  return (
    <svg className="att-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <rect width={W} height={H} fill="#141927" />{floor}
      {scene.visible && <rect x={X(0) - 22} y={Z(-0.4) - 22} width={44} height={44} fill="#f39a4a" />}
      {scene.busy && scene.movers.map((m, i) => <circle key={i} cx={X(m.x)} cy={Z(m.z)} r={BALL_R * S} fill="#7d8db8" />)}
      {scene.busy && <circle cx={X(3)} cy={Z(-3.4)} r={12} fill={scene.blink ? '#5aa7f2' : '#2a3350'} />}
    </svg>
  );
}

// ───────────────────────────── a time axis shared by the interval, cue and replay results

function TimeBars({ rows, max, label, testId }: { rows: { name: string; seconds: number; colour: string }[]; max: number; label: string; testId: string }) {
  const W = 560, L = 150, R = 20, rowH = 26, H = rows.length * rowH + 30;
  const x = (s: number) => L + (s / max) * (W - L - R);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="att-flat" role="img" aria-label={label} data-testid={testId}>
      {Array.from({ length: Math.floor(max) + 1 }, (_, s) => <g key={s}><line x1={x(s)} x2={x(s)} y1={4} y2={H - 22} stroke="var(--line)" /><text x={x(s)} y={H - 8} fontSize={11} textAnchor="middle" fill="var(--text-dim)">{s} s</text></g>)}
      {rows.map((r, i) => (
        <g key={r.name}>
          <text x={L - 8} y={i * rowH + 22} fontSize={12} textAnchor="end" fill="var(--text)">{r.name}</text>
          <rect x={x(0)} y={i * rowH + 9} width={Math.max(0, x(r.seconds) - x(0))} height={16} fill={r.colour} />
          <text x={x(r.seconds) + 4} y={i * rowH + 22} fontSize={11} fill="var(--text)">{fmt(r.seconds)} s</text>
        </g>
      ))}
    </svg>
  );
}

// ───────────────────────────── watch-then-hold runner (interval and cue)

type RunPhase = 'idle' | 'show' | 'ready' | 'hold' | 'done';
function useIntervalRunner(onDone: (shownS: number, heldS: number) => void) {
  const [phase, setPhase] = useState<RunPhase>('idle');
  const [elapsed, setElapsed] = useState(0);
  const ref = useRef({ t0: 0, shown: 0, h0: 0, timer: 0, raf: 0, phase: 'idle' as RunPhase });
  const set = (p: RunPhase) => { ref.current.phase = p; setPhase(p); };
  const stop = useCallback(() => { window.clearTimeout(ref.current.timer); cancelAnimationFrame(ref.current.raf); set('idle'); setElapsed(0); }, []);
  const start = useCallback((seconds: number) => {
    stop();
    const r = ref.current;
    r.t0 = performance.now(); set('show');
    const tick = () => { setElapsed((performance.now() - r.t0) / 1000); r.raf = requestAnimationFrame(tick); };
    r.raf = requestAnimationFrame(tick);
    r.timer = window.setTimeout(() => {
      cancelAnimationFrame(r.raf);
      r.shown = (performance.now() - r.t0) / 1000; // the measured duration, not the requested one
      set('ready');
    }, seconds * 1000);
  }, [stop]);
  const down = useCallback(() => { const r = ref.current; if (r.phase !== 'ready') return; r.h0 = performance.now(); set('hold'); }, []);
  const up = useCallback(() => {
    const r = ref.current; if (r.phase !== 'hold') return;
    const held = (performance.now() - r.h0) / 1000;
    set('done'); onDone(r.shown, held);
  }, [onDone]);
  useEffect(() => () => { window.clearTimeout(ref.current.timer); cancelAnimationFrame(ref.current.raf); }, []);
  return { phase, elapsed, start, down, up, stop };
}

function HoldButton({ phase, down, up, testId }: { phase: RunPhase; down: () => void; up: () => void; testId: string }) {
  const label = phase === 'hold' ? 'Holding: release when the same time has passed' : phase === 'ready' ? 'Press and hold for as long as the cube was shown' : 'Hold to reproduce (after the cube goes)';
  return (
    <button type="button" className="chip att-hold" data-testid={testId} disabled={phase !== 'ready' && phase !== 'hold'} aria-pressed={phase === 'hold'}
      onPointerDown={(e) => { e.preventDefault(); down(); }} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => phase === 'hold' && up()}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); down(); } }}
      onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } }}>
      {label}
    </button>
  );
}

// ───────────────────────────── the view

interface HickTrial { n: number; rt: number }
interface IntervalTrial { k: number; requested: number; shown: number; held: number }

export default function AttentionRoomView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry, setEntry] = useState<Entry>(() => q.str('do', DEF.do, ENTRIES) as Entry);
  const [seed, setSeed] = useState(() => q.num('seed', DEF.seed, 0, 0xffffffff));
  const [n, setN] = useState(() => Math.round(q.num('n', DEF.n, MIN_DISTRACTORS, MAX_DISTRACTORS)));
  const [c, setC] = useState(() => Math.round(q.num('c', DEF.c, MIN_CHANGES, MAX_CHANGES)));
  const [v, setV] = useState(() => Math.round(q.num('v', DEF.v, 0, 100)));
  const [rods, setRods] = useState<RodSet>(() => q.str('rods', DEF.rods, ['equalScreen', 'equal3d']) as RodSet);
  const [busy, setBusy] = useState(() => q.flag('busy', DEF.busy));
  const [nt, setNt] = useState(() => { const x = Math.round(q.num('nt', DEF.nt, 1, 8)); return (HICK_SIZES as readonly number[]).includes(x) ? x : 1; });
  const [flat, setFlat] = useState(false);
  const [showTruth, setShowTruth] = useState(false);

  useEffect(() => { q.write({ do: entry, seed, n, c, v, rods, busy, nt }, DEF); }, [entry, seed, n, c, v, rods, busy, nt]); // eslint-disable-line react-hooks/exhaustive-deps
  const firstEntry = useRef(entry);
  useEffect(() => {
    if (firstEntry.current === 'track') return;
    const el = document.getElementById(`attn-${firstEntry.current}-h`);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, []);

  // ── track / replay
  const track = useMemo(() => makeTrack(seed, n, c), [seed, n, c]);
  const [time, setTime] = useState(0);
  const [finished, setFinished] = useState(false);
  const clock = useSimClock({ dt: TRACK_DT, rate: 1, autoplay: false, onStep: (dt) => setTime((t) => Math.min(TRACK_T, t + dt)) });
  useEffect(() => { if (time >= TRACK_T) { clock.pause(); setFinished(true); } }, [time]); // eslint-disable-line react-hooks/exhaustive-deps
  const [count, setCount] = useState('');
  const [marks, setMarks] = useState<Record<number, Mark | undefined>>({});
  const [revealed, setRevealed] = useState(false);
  const clearTrack = () => { clock.pause(); clock.reset(); setTime(0); setFinished(false); setCount(''); setMarks({}); setRevealed(false); };
  const score = useMemo(() => scoreNoticed(track, marks), [track, marks]);
  const timeline = useMemo(() => missedTimeline(track, marks), [track, marks]);
  const objectsNow = useMemo(() => objectsAt(track, time), [track, time]);
  const bouncesTrue = targetBounces(track);
  const bouncesSoFar = ballAt(track.balls[0], time).bounces;

  // ── reveal
  const shape = useMemo(() => hiddenShape(seed), [seed]);
  const [stage, setStage] = useState(0);
  const [uncovered, setUncovered] = useState(false);
  const [guesses, setGuesses] = useState<(Shape | undefined)[]>([]);
  const clearReveal = () => { setStage(0); setUncovered(false); setGuesses([]); };
  const guessCmp = useMemo(() => compareGuesses(shape, guesses), [shape, guesses]);

  // ── hick
  const [hickPhase, setHickPhase] = useState<'idle' | 'wait' | 'go'>('idle');
  const [lit, setLit] = useState(-1);
  const [hickTrials, setHickTrials] = useState<HickTrial[]>([]);
  const [hickMsg, setHickMsg] = useState('Choose how many pads, then press Start block.');
  const [hickDone, setHickDone] = useState(0);
  const [discarded, setDiscarded] = useState(0);
  const hr = useRef({ phase: 'idle' as 'idle' | 'wait' | 'go', target: -1, n: nt, done: 0, t0: 0, timer: 0 });
  const hickStop = useCallback(() => { window.clearTimeout(hr.current.timer); hr.current.target = -1; setLit(-1); hr.current.phase = 'idle'; setHickPhase('idle'); }, []);
  const hickSchedule = useCallback(() => {
    window.clearTimeout(hr.current.timer);
    hr.current.target = -1; setLit(-1); hr.current.phase = 'wait'; setHickPhase('wait');
    hr.current.timer = window.setTimeout(() => {
      const k = Math.floor(Math.random() * hr.current.n);
      hr.current.target = k; setLit(k); hr.current.t0 = performance.now(); hr.current.phase = 'go'; setHickPhase('go');
    }, 800 + Math.random() * 1200);
  }, []);
  const hickStart = () => { hr.current.n = nt; hr.current.done = 0; setHickDone(0); setHickMsg(`Block with ${nt} pad${nt > 1 ? 's' : ''}: wait for one to light, then press it (or its number key).`); hickSchedule(); };
  const hickRespond = useCallback((i: number) => {
    const s = hr.current;
    if (s.phase === 'idle') return;
    if (s.phase === 'wait') { setDiscarded((d) => d + 1); setHickMsg('Too early: not counted. Wait for a pad to light.'); hickSchedule(); return; }
    const rt = performance.now() - s.t0;
    if (rt < ANTICIPATION_MS || i !== s.target) { setDiscarded((d) => d + 1); setHickMsg(i !== s.target ? 'Another pad: not counted.' : 'Faster than 100 ms: not counted.'); }
    else { setHickTrials((t) => [...t, { n: s.n, rt }]); s.done += 1; setHickDone(s.done); setHickMsg(`${Math.round(rt)} ms`); }
    if (s.done >= PER_BLOCK) { hickStop(); setHickMsg(`Block with ${s.n} pad${s.n > 1 ? 's' : ''} done. Choose another number of pads.`); }
    else hickSchedule();
  }, [hickSchedule, hickStop]);
  useEffect(() => {
    if (entry !== 'hick') return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || (el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))) return;
      const k = Number(e.key);
      if (Number.isInteger(k) && k >= 1 && k <= 8 && hr.current.phase !== 'idle') { e.preventDefault(); hickRespond(k - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entry, hickRespond]);
  useEffect(() => () => window.clearTimeout(hr.current.timer), []);
  const hickGroups = useMemo(() => HICK_SIZES.map((k) => { const v2 = hickTrials.filter((t) => t.n === k).map((t) => t.rt); return { n: k, mean: mean(v2), count: v2.length }; }).filter((g) => g.count > 0), [hickTrials]);
  const hickFit = useMemo(() => (hickGroups.length >= 2 ? linearFit(hickTrials.map((t) => hickX(t.n)), hickTrials.map((t) => t.rt)) : null), [hickTrials, hickGroups.length]);

  // ── interval
  const [k, setK] = useState(0);
  const requested = intervalSeconds(seed, k);
  const [intervalTrials, setIntervalTrials] = useState<IntervalTrial[]>([]);
  const onIntervalDone = useCallback((shown: number, held: number) => setIntervalTrials((t) => [...t, { k, requested, shown, held }]), [k, requested]);
  const intervalRun = useIntervalRunner(onIntervalDone);

  // ── cue: one interval for both conditions
  const cueSeconds = intervalSeconds(seed, 100);
  const blinks = useMemo(() => blinkTimes(seed, cueSeconds), [seed, cueSeconds]);
  const [cueResults, setCueResults] = useState<{ plain?: { shown: number; held: number }; busy?: { shown: number; held: number } }>({});
  const [blinkAnswer, setBlinkAnswer] = useState('');
  const onCueDone = useCallback((shown: number, held: number) => setCueResults((r) => ({ ...r, [busy ? 'busy' : 'plain']: { shown, held } })), [busy]);
  const cueRun = useIntervalRunner(onCueDone);

  const stopAll = () => { hickStop(); intervalRun.stop(); cueRun.stop(); clock.pause(); };
  const switchEntry = (e: Entry) => { stopAll(); setEntry(e); };
  const newSeed = () => { stopAll(); setSeed((s) => (s + 1) >>> 0); clearTrack(); clearReveal(); setK(0); setCueResults({}); setBlinkAnswer(''); };
  const reset = () => {
    stopAll(); clearTrack(); clearReveal();
    setSeed(DEF.seed); setN(DEF.n); setC(DEF.c); setV(DEF.v); setRods(DEF.rods); setBusy(DEF.busy); setNt(DEF.nt); setFlat(false); setShowTruth(false);
    setHickTrials([]); setDiscarded(0); setHickDone(0); setHickMsg('Choose how many pads, then press Start block.');
    setK(0); setIntervalTrials([]); setCueResults({}); setBlinkAnswer('');
  };

  // ── the scene for the current entry
  const illus = illusionReadout(rods, v / 100);
  const run = entry === 'cue' ? cueRun : intervalRun;
  const scene: RoomScene = useMemo(() => {
    if (entry === 'track' || entry === 'replay') {
      const ringed = entry === 'replay'
        ? timeline.filter((e) => e.kind === 'change' && e.missed).map((e) => track.changes[e.changeId!].objectId)
        : revealed ? track.changes.map((x) => x.objectId) : [];
      const ghosts: ShelfObject[] = (revealed || entry === 'replay') ? track.changes.filter((x) => x.kind === 'position' && time >= x.t).map((x) => ({ ...track.objects[x.objectId], ...x.from })) : [];
      return { kind: 'track', balls: track.balls.map((b) => ({ ...ballAt(b, time), target: b.target })), objects: objectsNow, ringed, ghosts };
    }
    if (entry === 'illusion') return { kind: 'illusion', v: v / 100, rods, showTruth };
    if (entry === 'reveal') return { kind: 'reveal', shape, stage, uncovered };
    if (entry === 'hick') return { kind: 'hick', n: nt, lit };
    const isBusy = entry === 'cue' && busy && run.phase === 'show';
    return { kind: 'interval', visible: run.phase === 'show', busy: isBusy, movers: isBusy ? busyMovers(seed, run.elapsed) : [], blink: isBusy && blinks.some((b) => run.elapsed >= b && run.elapsed < b + 0.18) };
  }, [entry, track, time, objectsNow, revealed, timeline, v, rods, showTruth, shape, stage, uncovered, nt, lit, busy, run.phase, run.elapsed, seed, blinks]);

  const description = (() => {
    switch (scene.kind) {
      case 'track': return `A room seen from above and in front at ${fmt(time)} of ${TRACK_T} s. One orange ball and ${n} grey balls move in straight lines and bounce off the low walls. Six objects stand on shelves: ${scene.objects.map((o) => `shelf ${o.id + 1} a ${o.colour} ${o.shape}`).join('; ')}.${scene.ringed.length ? ` Ringed: shelves ${scene.ringed.map((i) => i + 1).join(', ')}.` : ''}`;
      case 'illusion': return `A corridor seen from ${v === 0 ? 'inside, at eye height' : v === 100 ? 'high up to the side' : `a viewpoint ${v}% of the way from inside the corridor to high up at the side`}. An orange rod lies near, a blue rod far. True lengths ${illus.trueNear.toFixed(2)} and ${illus.trueFar.toFixed(2)} units; on the reference image ${illus.screenNear.toFixed(0)} and ${illus.screenFar.toFixed(0)} px.`;
      case 'reveal': return uncovered ? `The screen is gone: the object is a green ${shape}.` : `A grey screen hides all but ${Math.round(REVEAL_STAGES[stage] * 100)}% of the width of a green object, from its left edge.`;
      case 'hick': return `${nt} response pad${nt > 1 ? 's' : ''} on the floor; ${lit >= 0 ? `pad ${lit + 1} is lit` : 'none lit'}.`;
      case 'interval': return scene.visible ? `An orange cube is shown${scene.busy ? ', with grey balls moving and a blue light that blinks' : ''}.` : 'The room is empty.';
    }
  })();
  const announce = scene.kind === 'track' ? `${fmt(time)} s` : undefined;
  const three = has3D && !flat;
  const flatView = <FlatRoom scene={scene} label={description} />;

  // ── controls, readouts, presets per entry
  const flatToggle: ControlDef = { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat };
  const controls: ControlDef[] = (() => {
    switch (entry) {
      case 'track': case 'replay': return [
        { kind: 'slider', id: 't', label: 'Time', min: 0, max: TRACK_T, step: 0.1, value: Math.round(time * 10) / 10, unit: 's', onChange: (x) => { clock.pause(); setTime(x); } },
        { kind: 'slider', id: 'n', label: 'Other balls', min: MIN_DISTRACTORS, max: MAX_DISTRACTORS, step: 1, value: n, onChange: (x) => { setN(x); clearTrack(); }, hint: 'A new number of balls starts a new run and clears your marks.' },
        { kind: 'slider', id: 'c', label: 'Shelf changes', min: MIN_CHANGES, max: MAX_CHANGES, step: 1, value: c, onChange: (x) => { setC(x); clearTrack(); } },
        flatToggle,
      ];
      case 'illusion': return [
        { kind: 'slider', id: 'v', label: 'Viewpoint: in the corridor → high at the side', min: 0, max: 100, step: 5, value: v, unit: '%', onChange: setV },
        { kind: 'select', id: 'rods', label: 'Rods', value: rods, options: RODS, onChange: (x) => setRods(x as RodSet) },
        { kind: 'toggle', id: 'truth', label: 'Stand each rod’s true length up beside the corridor', value: showTruth, onChange: setShowTruth },
        flatToggle,
      ];
      case 'hick': return [flatToggle];
      case 'cue': return [{ kind: 'toggle', id: 'busy', label: 'Busy room with a counting task', value: busy, onChange: (x) => { cueRun.stop(); setBusy(x); } }, flatToggle];
      default: return [flatToggle];
    }
  })();
  const readouts: Readout[] = (() => {
    switch (entry) {
      case 'track': case 'replay': return [
        { label: 'Time', value: fmt(time), unit: `s of ${TRACK_T}` },
        { label: 'Balls', value: `1 orange + ${n} grey` },
        { label: 'Shelf changes in this run', value: String(c) },
        { label: 'Seed', value: String(seed) },
      ];
      case 'illusion': return [
        { label: 'True length, near rod', value: illus.trueNear.toFixed(2), unit: 'scene units' },
        { label: 'True length, far rod', value: illus.trueFar.toFixed(2), unit: 'scene units' },
        { label: 'On the image, near rod', value: illus.screenNear.toFixed(0), unit: 'px (reference image)' },
        { label: 'On the image, far rod', value: illus.screenFar.toFixed(0), unit: 'px (reference image)' },
        { label: 'Far ÷ near, true', value: illus.trueRatio.toFixed(2) },
        { label: 'Far ÷ near, on the image', value: illus.screenRatio.toFixed(2), hint: 'The model’s calculation: pinhole projection from the chosen viewpoint.' },
      ];
      case 'reveal': return [
        { label: 'Stage', value: uncovered ? 'uncovered' : `${stage + 1} of ${REVEAL_STAGES.length}` },
        { label: 'Visible share of the width', value: uncovered ? '100' : String(Math.round(REVEAL_STAGES[stage] * 100)), unit: '%' },
      ];
      case 'hick': return [
        { label: 'Pads', value: String(nt) },
        { label: 'log₂(N + 1)', value: hickX(nt).toFixed(2) },
      ];
      case 'interval': return [{ label: 'Interval number', value: String(k + 1) }, { label: 'Seed', value: String(seed) }];
      case 'cue': return [{ label: 'Room', value: busy ? 'busy, with counting' : 'plain' }, { label: 'Seed', value: String(seed) }];
    }
  })();
  const presets: Preset[] = (() => {
    switch (entry) {
      case 'track': case 'replay': return [
        { id: 'new', label: 'New run (next seed)', apply: newSeed },
        { id: 'busy', label: 'Crowded: 8 other balls, 4 changes', apply: () => { setN(8); setC(4); clearTrack(); } },
        { id: 'calm', label: 'Calm: 2 other balls, 1 change', apply: () => { setN(2); setC(1); clearTrack(); } },
      ];
      case 'illusion': return [
        { id: 'inside', label: 'In the corridor', apply: () => setV(0) },
        { id: 'side', label: 'High at the side', apply: () => setV(100) },
        { id: 'equal', label: 'Rods equal in the room', apply: () => setRods('equal3d') },
      ];
      default: return [{ id: 'new', label: 'New seed', apply: newSeed }, { id: 'reset', label: 'Defaults', apply: reset }];
    }
  })();
  const annotations: Record<Entry, string[]> = {
    track: ['Press Play and follow the orange ball. Count its bounces off the low walls in your head.', 'At 16 s it stops. Type your count, mark each shelf object, then reveal.', 'Not a test: nothing is scored against anyone or kept.'],
    replay: ['Run the tracking first (Follow one ball), or replay a run without marks: every change then counts as missed.', 'The timeline puts each shelf change and each bounce on the same clock as the scene. Go to an event to see it happen.'],
    illusion: ['Move the viewpoint from inside the corridor to high at the side.', 'The readouts give the true lengths and the lengths on the image, computed by a pinhole camera.'],
    reveal: ['Choose the shape you expect, then slide the screen one stage. Guess again at each stage.', 'Turning the view is off here, so the screen hides what it hides.'],
    hick: ['Choose 1, 2, 4 or 8 pads, start a block, press the lit pad (or its number key).', `${PER_BLOCK} counted presses per block. Early presses and wrong pads are not counted.`],
    interval: ['Press Watch. Hold the button for as long as the cube was shown.', 'Both times go on one axis. Next interval gives a new seeded length (2 to 8 s).'],
    cue: ['Run the same interval twice: once plain, once with the busy room on (count the blue blinks).', 'Then compare your two reproductions with the measured duration.'],
  };

  const entryButtons = (
    <div className="chip-row att-entries" role="group" aria-label="Set-up">
      {ENTRIES.map((e) => <button key={e} type="button" className={`chip${e === entry ? ' active' : ''}`} aria-pressed={e === entry} data-testid={`attention-room-do-${e}`} onClick={() => switchEntry(e)}>{ENTRY_LABEL[e]}</button>)}
    </div>
  );

  return (
    <SimShell spec={spec} clock={entry === 'track' || entry === 'replay' ? clock : undefined} onReset={reset} controls={controls} readouts={readouts} presets={presets} annotations={annotations[entry]}>
      {entryButtons}
      <div className="att-wrap" data-renderer={three ? '3d' : '2d'} data-testid="attention-room-scene" data-entry={entry}>
        {three ? (
          <Suspense fallback={flatView}>
            <AttentionRoom3D description={description} announce={announce} fallback={flatView} scene={scene} />
          </Suspense>
        ) : flatView}
      </div>

      {entry === 'track' && (
        <section className="att-panel" data-private aria-labelledby="attn-track-h">
          <h3 id="attn-track-h" tabIndex={-1}>Follow the orange ball</h3>
          <ol className="att-steps">
            <li>Press Play. Count how often the orange ball meets a wall (in your head).</li>
            <li>When the run stops at {TRACK_T} s, type your count and mark each shelf object.</li>
            <li>Reveal: changed objects are ringed; drag Time or press Play again to replay the run on the same clock.</li>
          </ol>
          <p className="note" data-testid="attention-room-track-status">{finished ? 'The run is over.' : time > 0 ? 'Run in progress.' : 'Not started.'} Not a test: your count and marks stay on this page.</p>
          <label>Your bounce count <input type="number" min={0} max={99} value={count} onChange={(e) => setCount(e.target.value)} data-testid="attention-room-count" style={{ width: 70 }} /></label>
          <div className="att-grid">
            {track.objects.map((o) => (
              <fieldset key={o.id} className="att-field">
                <legend>Shelf {o.id + 1}</legend>
                {(['changed', 'same'] as Mark[]).map((m) => (
                  <label key={m}><input type="radio" name={`mark-${o.id}`} checked={marks[o.id] === m} onChange={() => setMarks((x) => ({ ...x, [o.id]: m }))} data-testid={`attention-room-mark-${o.id}-${m}`} />{m === 'changed' ? 'something changed' : 'stayed the same'}</label>
                ))}
              </fieldset>
            ))}
          </div>
          <div className="chip-row">
            <button type="button" className="chip" data-testid="attention-room-reveal" onClick={() => setRevealed((x) => !x)}>{revealed ? 'Hide the answer' : 'Reveal what happened'}</button>
            <button type="button" className="chip" onClick={() => { clock.pause(); setTime(0); clock.play(); }}>Replay from 0 s</button>
            <button type="button" className="chip" onClick={clearTrack}>Clear my count and marks</button>
          </div>
          <div role="status" data-testid="attention-room-track-result">
            {revealed ? (
              <>
                <p>The orange ball met a wall <strong>{bouncesTrue}</strong> times (your count: {count === '' ? 'none given' : count}). So far on the clock: {bouncesSoFar}.</p>
                <p>Changes you marked: <strong>{score.hits} of {track.changes.length}</strong>; marked as changed but unchanged: {score.falseAlarms}; not marked: {score.unmarked}.</p>
                <table className="att-table">
                  <thead><tr><th scope="col">Time</th><th scope="col">What changed</th><th scope="col">Your mark</th></tr></thead>
                  <tbody>{track.changes.map((x) => <tr key={x.id}><td>{fmt(x.t)} s</td><td>{changeText(x)}</td><td>{marks[x.objectId] === 'changed' ? 'noticed' : marks[x.objectId] === 'same' ? 'marked same' : 'not marked'}</td></tr>)}</tbody>
                </table>
              </>
            ) : <p className="note">Hidden until you reveal.</p>}
          </div>
          <ConceptQuote slug="attention-and-inattentional-blindness" parts={['summary', 'misconceptions']} />
        </section>
      )}

      {entry === 'replay' && (
        <section className="att-panel" data-private aria-labelledby="attn-replay-h">
          <h3 id="attn-replay-h" tabIndex={-1}>When did the changes happen?</h3>
          <p className="note">Uses your marks from Follow one ball (on this page only). Changes you did not mark as noticed are red and ringed in the scene; each orange tick is a bounce of the orange ball.</p>
          <ReplayTimeline events={timeline} time={time} />
          <ul data-testid="attention-room-replay-list">
            {timeline.filter((e) => e.kind === 'change').map((e) => (
              <li key={e.changeId}>
                <strong>{fmt(e.t)} s</strong> {e.text} — {e.missed ? 'missed' : 'noticed'}{' '}
                <button type="button" className="chip" data-testid={`attention-room-goto-${e.changeId}`} onClick={() => { clock.pause(); setTime(Math.max(0, e.t - 0.5)); }}>Go to {fmt(Math.max(0, e.t - 0.5))} s</button>
              </li>
            ))}
          </ul>
          <p className="note">Nearest bounce of the orange ball to each change: {timeline.filter((e) => e.kind === 'change').map((e) => {
            const b = timeline.filter((x) => x.kind === 'bounce'); if (!b.length) return `${fmt(e.t)} s: none`;
            const near = b.reduce((p, x) => (Math.abs(x.t - e.t) < Math.abs(p.t - e.t) ? x : p));
            return `${fmt(e.t)} s → ${fmt(near.t)} s`;
          }).join('; ')}.</p>
          <ConceptQuote slug="attention-and-inattentional-blindness" parts={['body']} />
        </section>
      )}

      {entry === 'illusion' && (
        <section className="att-panel" aria-labelledby="attn-illusion-h">
          <h3 id="attn-illusion-h" tabIndex={-1}>Two rods in a corridor</h3>
          <p data-testid="attention-room-illusion-result">
            The far rod is <strong>{illus.trueRatio.toFixed(2)}×</strong> the near one in the room and <strong>{illus.screenRatio.toFixed(2)}×</strong> on the image from this viewpoint.{' '}
            {rods === 'equalScreen'
              ? (v === 0 ? 'From inside the corridor the two images are the same length; the far rod is longer in the room.' : 'Away from the corridor viewpoint the images no longer match.')
              : 'The rods are the same length in the room; the far one makes a shorter image whenever it is farther from the camera.'}
          </p>
          <PrivateLooks illus={illus} />
          <ConceptQuote slug="visual-illusions" parts={['summary', 'body', 'openQuestions']} />
        </section>
      )}

      {entry === 'reveal' && (
        <section className="att-panel" data-private aria-labelledby="attn-reveal-h">
          <h3 id="attn-reveal-h" tabIndex={-1}>What is behind the screen?</h3>
          <p className="note">Choose before each stage. Your guesses stay on this page.</p>
          <fieldset className="att-field">
            <legend>Your guess at stage {stage + 1} ({Math.round(REVEAL_STAGES[stage] * 100)}% visible)</legend>
            <div className="chip-row">
              {REVEAL_SHAPES.map((s) => (
                <label key={s}><input type="radio" name="reveal-guess" disabled={uncovered} checked={guesses[stage] === s} onChange={() => setGuesses((g) => { const x = [...g]; x[stage] = s; return x; })} data-testid={`attention-room-guess-${s}`} />{s}</label>
              ))}
            </div>
          </fieldset>
          <div className="chip-row">
            <button type="button" className="chip" data-testid="attention-room-slide" disabled={uncovered || !guesses[stage] || stage >= REVEAL_STAGES.length - 1} onClick={() => setStage((s) => s + 1)}>Slide the screen one stage</button>
            <button type="button" className="chip" data-testid="attention-room-uncover" disabled={!guesses[0]} onClick={() => setUncovered(true)}>Take the screen away</button>
            <button type="button" className="chip" onClick={clearReveal}>Start again</button>
            <button type="button" className="chip" onClick={newSeed}>New object</button>
          </div>
          {!guesses[0] && <p className="note">Make a first guess before anything moves.</p>}
          <div role="status" data-testid="attention-room-reveal-result">
            {uncovered ? (
              <>
                <p>The object is a <strong>{shape}</strong>. {guessCmp.firstRight === null ? 'Your last guess was not it.' : `Your guesses were right from stage ${guessCmp.firstRight + 1} on (${Math.round(REVEAL_STAGES[guessCmp.firstRight] * 100)}% visible).`}</p>
                <table className="att-table">
                  <thead><tr><th scope="col">Stage</th><th scope="col">Visible</th><th scope="col">Your guess</th><th scope="col">Match</th></tr></thead>
                  <tbody>{guessCmp.rows.map((r) => <tr key={r.stage}><td>{r.stage + 1}</td><td>{Math.round(r.visible * 100)}%</td><td>{r.guess ?? '—'}</td><td>{r.match === null ? '—' : r.match ? 'yes' : 'no'}</td></tr>)}</tbody>
                </table>
              </>
            ) : <p className="note">Guesses so far: {guesses.filter(Boolean).length}.</p>}
          </div>
          <ConceptQuote slug="predictive-processing" parts={['summary', 'body', 'misconceptions']} />
        </section>
      )}

      {entry === 'hick' && (
        <section className="att-panel" data-private aria-labelledby="attn-hick-h">
          <h3 id="attn-hick-h" tabIndex={-1}>More pads to choose from</h3>
          <div className="chip-row" role="group" aria-label="Number of pads">
            {HICK_SIZES.map((x) => <button key={x} type="button" className={`chip${x === nt ? ' active' : ''}`} aria-pressed={x === nt} data-testid={`attention-room-pads-${x}`} onClick={() => { hickStop(); setNt(x); setHickMsg(`${x} pad${x > 1 ? 's' : ''} chosen. Press Start block.`); }}>{x} pad{x > 1 ? 's' : ''}</button>)}
            <button type="button" className="chip" data-testid="attention-room-hick-start" disabled={hickPhase !== 'idle'} onClick={hickStart}>Start block</button>
            <button type="button" className="chip" onClick={() => { hickStop(); setHickTrials([]); setDiscarded(0); setHickDone(0); setHickMsg('Your times are cleared.'); }}>Clear my times</button>
          </div>
          <div className="att-pads" style={{ gridTemplateColumns: `repeat(${Math.min(nt, 4)}, 1fr)` }}>
            {Array.from({ length: nt }, (_, i) => (
              <button key={i} type="button" className={i === lit ? 'lit' : ''} aria-label={`Pad ${i + 1}${i === lit ? ', lit' : ''}`} data-testid={`attention-room-pad-${i}`} onPointerDown={(e) => { e.preventDefault(); hickRespond(i); }}>{i + 1}</button>
            ))}
          </div>
          <p className="note" aria-live="polite">{hickMsg} {hickPhase !== 'idle' && `(${hickDone}/${PER_BLOCK})`}</p>
          <div data-testid="attention-room-hick-result">
            <p>Counted presses: {hickTrials.length}; not counted: {discarded}.</p>
            {hickGroups.length ? (
              <>
                <table className="att-table">
                  <thead><tr><th scope="col">Pads N</th><th scope="col">log₂(N + 1)</th><th scope="col">Your mean</th><th scope="col">Presses</th></tr></thead>
                  <tbody>{hickGroups.map((g) => <tr key={g.n}><td>{g.n}</td><td>{hickX(g.n).toFixed(2)}</td><td>{g.mean.toFixed(0)} ms</td><td>{g.count}</td></tr>)}</tbody>
                </table>
                <LinePlot width={560} height={220} xLabel="log₂(N + 1)" yLabel="your mean time (ms)" xDomain={[0.8, 3.3]} legend="tl"
                  ariaLabel={`Your mean times against log₂(N + 1): ${hickGroups.map((g) => `${g.n} pads ${g.mean.toFixed(0)} ms`).join('; ')}${hickFit ? `; fitted slope ${hickFit.slope.toFixed(0)} ms per unit` : ''}.`}
                  series={hickFit ? [{ points: [[1, hickFit.intercept + hickFit.slope], [hickX(8), hickFit.intercept + hickFit.slope * hickX(8)]], color: 'var(--text-dim)', dashed: true, label: 'your straight line' }] : []}
                  markers={hickGroups.map((g) => ({ x: hickX(g.n), y: g.mean, label: `N=${g.n}` }))} />
                <p className="note">{hickFit ? `Your straight line: ${hickFit.intercept.toFixed(0)} ms + ${hickFit.slope.toFixed(0)} ms × log₂(N + 1) (r² ${hickFit.r2.toFixed(2)}, ${hickFit.n} presses). A line through one person’s few presses; it says nothing beyond them.` : 'Run blocks with at least two pad counts to fit a line.'}</p>
              </>
            ) : <p className="note">No presses yet. With 1 pad this is a simple reaction-time task.</p>}
          </div>
          <ConceptQuote slug="reaction-time-and-hicks-law" parts={['summary', 'body']} />
        </section>
      )}

      {entry === 'interval' && (
        <section className="att-panel" data-private aria-labelledby="attn-interval-h">
          <h3 id="attn-interval-h" tabIndex={-1}>Watch an interval, then reproduce it</h3>
          <ol className="att-steps"><li>Press Watch: an orange cube appears and later disappears.</li><li>Then hold the button for as long as you think the cube was shown.</li><li>Compare both on one time axis.</li></ol>
          <div className="chip-row">
            <button type="button" className="chip" data-testid="attention-room-watch" disabled={intervalRun.phase === 'show' || intervalRun.phase === 'hold'} onClick={() => intervalRun.start(requested)}>Watch interval {k + 1}</button>
            <HoldButton phase={intervalRun.phase} down={intervalRun.down} up={intervalRun.up} testId="attention-room-hold" />
            <button type="button" className="chip" data-testid="attention-room-next" onClick={() => { intervalRun.stop(); setK((x) => x + 1); }}>Next interval</button>
          </div>
          <p className="note" aria-live="polite">{intervalRun.phase === 'show' ? 'Watching…' : intervalRun.phase === 'ready' ? 'The cube is gone. Hold the button now.' : intervalRun.phase === 'hold' ? 'Holding…' : intervalRun.phase === 'done' ? 'Recorded on this page.' : 'Ready.'}</p>
          <IntervalResults trials={intervalTrials} />
          <ConceptQuote slug="subjective-time-perception" parts={['summary', 'body', 'misconceptions']} />
        </section>
      )}

      {entry === 'cue' && (
        <section className="att-panel" data-private aria-labelledby="attn-cue-h">
          <h3 id="attn-cue-h" tabIndex={-1}>The same interval, plain and busy</h3>
          <ol className="att-steps"><li>With the busy room off, press Watch, then hold to reproduce.</li><li>Switch the busy room on (control panel, or the button below). Watch again and count the blue blinks; then hold to reproduce.</li><li>Compare the two reproductions with the measured duration.</li></ol>
          <div className="chip-row">
            <button type="button" className="chip" aria-pressed={busy} data-testid="attention-room-busy" onClick={() => { cueRun.stop(); setBusy((b) => !b); }}>{busy ? 'Busy room: on' : 'Busy room: off'}</button>
            <button type="button" className="chip" data-testid="attention-room-cue-watch" disabled={cueRun.phase === 'show' || cueRun.phase === 'hold'} onClick={() => cueRun.start(cueSeconds)}>Watch ({busy ? 'busy' : 'plain'})</button>
            <HoldButton phase={cueRun.phase} down={cueRun.down} up={cueRun.up} testId="attention-room-cue-hold" />
            <button type="button" className="chip" onClick={() => { cueRun.stop(); setCueResults({}); setBlinkAnswer(''); }}>Clear my estimates</button>
          </div>
          {busy && <label>Blue blinks you counted <input type="number" min={0} max={99} value={blinkAnswer} onChange={(e) => setBlinkAnswer(e.target.value)} data-testid="attention-room-blinks" style={{ width: 70 }} /></label>}
          <div role="status" data-testid="attention-room-cue-result">
            {cueResults.plain || cueResults.busy ? (
              <>
                <TimeBars max={Math.ceil(Math.max(cueSeconds, cueResults.plain?.held ?? 0, cueResults.busy?.held ?? 0)) + 1} testId="attention-room-cue-bars"
                  label={`Measured duration ${fmt((cueResults.plain ?? cueResults.busy)!.shown)} s; plain reproduction ${cueResults.plain ? `${fmt(cueResults.plain.held)} s` : 'not yet'}; busy reproduction ${cueResults.busy ? `${fmt(cueResults.busy.held)} s` : 'not yet'}.`}
                  rows={[
                    { name: 'measured', seconds: (cueResults.plain ?? cueResults.busy)!.shown, colour: '#f39a4a' },
                    ...(cueResults.plain ? [{ name: 'you, plain', seconds: cueResults.plain.held, colour: '#5aa7f2' }] : []),
                    ...(cueResults.busy ? [{ name: 'you, busy', seconds: cueResults.busy.held, colour: '#b48cf2' }] : []),
                  ]} />
                {cueResults.plain && cueResults.busy && <p>Busy minus plain: <strong>{(cueResults.busy.held - cueResults.plain.held >= 0 ? '+' : '') + fmt(cueResults.busy.held - cueResults.plain.held)} s</strong>. One pair of presses from one person; it shows your two reproductions, nothing more.</p>}
                {cueResults.busy && <p>Blue blinks: {blinks.length} (your count: {blinkAnswer === '' ? 'none given' : blinkAnswer}).</p>}
              </>
            ) : <p className="note">No reproductions yet.</p>}
          </div>
          <ConceptQuote slug="influences-on-felt-time" parts={['body', 'misconceptions']} />
        </section>
      )}
    </SimShell>
  );
}

function PrivateLooks({ illus }: { illus: ReturnType<typeof illusionReadout> }) {
  const [looks, setLooks] = useState<'near' | 'far' | 'same' | null>(null);
  return (
    <fieldset className="att-field" data-private>
      <legend>From this viewpoint, which rod looks longer to you? (stays on this page)</legend>
      {(['near', 'far', 'same'] as const).map((x) => <label key={x}><input type="radio" name="looks" checked={looks === x} onChange={() => setLooks(x)} data-testid={`attention-room-looks-${x}`} />{x === 'same' ? 'they look the same' : `the ${x} rod`}</label>)}
      {looks && <p className="note" data-testid="attention-room-looks-result">You chose {looks === 'same' ? '“the same”' : `the ${looks} rod`}. In the room the far rod is {illus.trueRatio.toFixed(2)}× the near one; on the image, {illus.screenRatio.toFixed(2)}×.</p>}
    </fieldset>
  );
}

function ReplayTimeline({ events, time }: { events: ReturnType<typeof missedTimeline>; time: number }) {
  const W = 560, L = 70, R = 14, H = 92, x = (t: number) => L + (t / TRACK_T) * (W - L - R);
  const changes = events.filter((e) => e.kind === 'change'), bounces = events.filter((e) => e.kind === 'bounce');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="att-flat" role="img" data-testid="attention-room-timeline"
      aria-label={`Timeline from 0 to ${TRACK_T} s. Changes: ${changes.map((e) => `${fmt(e.t)} s ${e.missed ? 'missed' : 'noticed'}`).join('; ')}. ${bounces.length} bounces of the orange ball. Clock at ${fmt(time)} s.`}>
      {Array.from({ length: TRACK_T / 2 + 1 }, (_, i) => <g key={i}><line x1={x(i * 2)} x2={x(i * 2)} y1={8} y2={H - 20} stroke="var(--line)" /><text x={x(i * 2)} y={H - 6} fontSize={11} textAnchor="middle" fill="var(--text-dim)">{i * 2} s</text></g>)}
      <text x={L - 6} y={30} fontSize={12} textAnchor="end" fill="var(--text)">changes</text>
      <text x={L - 6} y={58} fontSize={12} textAnchor="end" fill="var(--text)">bounces</text>
      {changes.map((e) => <rect key={e.changeId} x={x(e.t) - 5} y={18} width={10} height={16} fill={e.missed ? '#e8615a' : '#5fd09a'}><title>{`${fmt(e.t)} s: ${e.text}`}</title></rect>)}
      {bounces.map((e, i) => <line key={i} x1={x(e.t)} x2={x(e.t)} y1={48} y2={64} stroke="#f39a4a" strokeWidth={2} />)}
      <line x1={x(time)} x2={x(time)} y1={8} y2={H - 20} stroke="var(--accent)" strokeWidth={2} />
    </svg>
  );
}

function IntervalResults({ trials }: { trials: IntervalTrial[] }) {
  if (!trials.length) return <p className="note" data-testid="attention-room-interval-result">No reproductions yet.</p>;
  const last = trials[trials.length - 1], cmp = compareEstimate(last.shown, last.held);
  return (
    <div role="status" data-testid="attention-room-interval-result">
      <TimeBars max={Math.ceil(Math.max(last.shown, last.held)) + 1} testId="attention-room-interval-bars"
        label={`Interval ${last.k + 1}: shown for ${fmt(last.shown)} s, you held ${fmt(last.held)} s.`}
        rows={[{ name: 'shown (measured)', seconds: last.shown, colour: '#f39a4a' }, { name: 'your hold', seconds: last.held, colour: '#5aa7f2' }]} />
      <p>Interval {last.k + 1}: shown for <strong>{fmt(cmp.shown)} s</strong> (seeded length {fmt(last.requested)} s), you held <strong>{fmt(cmp.held)} s</strong>: {cmp.error >= 0 ? '+' : ''}{fmt(cmp.error)} s, ratio {cmp.ratio.toFixed(2)}.</p>
      {trials.length > 1 && (
        <table className="att-table">
          <thead><tr><th scope="col">Interval</th><th scope="col">Shown</th><th scope="col">Your hold</th><th scope="col">Ratio</th></tr></thead>
          <tbody>{trials.map((t, i) => <tr key={i}><td>{t.k + 1}</td><td>{fmt(t.shown)} s</td><td>{fmt(t.held)} s</td><td>{(t.held / t.shown).toFixed(2)}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  );
}

