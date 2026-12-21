/**
 * memory-room view (Phase 32, Stage 4). Three entries (`do=`):
 *
 *  - rebuild (default): Study → Hide → Rebuild → Overlay → Clear. Study a seeded room of original geometric objects,
 *    hide it, put objects back from memory (cell picker + shape, colour and turn), then overlay the original and read
 *    the differences (roomModel.diffRoom).
 *  - duration: a room fills one object at a time for 6–12 s (the length comes from the seed). Estimate how long it
 *    lasted, then replay the same sequence with the clock showing.
 *  - density: two scenes of exactly the same length, one with few objects and one with many. Estimate each.
 *
 * Privacy: the room seed, object count and entry are in the address (they are safe to share). Everything the user
 * does (placements, estimates, differences) is React state only: never in the address, never stored or sent, and
 * inside `data-private`, which the notebook snapshot skips (src/ui/Snapshot.tsx). Nothing here is a clinical test.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { setQuery } from '@/shared/router';
import { SPECS } from './specs';
import {
  COLOURS, COLOUR_HEX, GRID, MAX_OBJECTS, MIN_OBJECTS, SHAPES, SHAPE_LABEL, SYMMETRY, TURN_STEP,
  cellAt, densityScenes, describeItem, diffRoom, durationScenes, identity, makeRoom, normTurn, place, removeAt, sameCell, visibleAt,
  type Cell, type Colour, type DiffKind, type RoomObject, type Shape, type TimingScene,
} from './roomModel';
import type { RoomMark } from './MemoryRoom3D';
import './memoryRoom.css';

const spec = SPECS.find((s) => s.slug === 'memory-room')!;
const MemoryRoom3D = lazy(() => import('./MemoryRoom3D'));
type Entry = 'rebuild' | 'duration' | 'density';
const ENTRIES: { id: Entry; label: string }[] = [
  { id: 'rebuild', label: 'Rebuild a room' },
  { id: 'duration', label: 'How long was it?' },
  { id: 'density', label: 'Busy or quiet' },
];
const MARK: Record<DiffKind, string> = { exact: '#4cc38a', turned: '#f5c76b', moved: '#f5c76b', mixup: '#ef6f6f', added: '#ef6f6f', missed: '#ef6f6f' };
const at = (c: Cell) => `row ${c.row + 1}, column ${c.col + 1}`;

// ------------------------------------------------------------------ 2D top view (fallback and "Flat view")
function Glyph({ o, ghost }: { o: RoomObject; ghost?: boolean }) {
  const c = COLOUR_HEX[o.colour];
  const st = ghost ? { fill: 'none', stroke: c, strokeWidth: 0.04, strokeDasharray: '0.08 0.06' } : { fill: c, stroke: '#0b0d14', strokeWidth: 0.03 };
  const shape = ((): ReactNode => {
    switch (o.shape) {
      case 'cube': return <rect x={-0.27} y={-0.27} width={0.54} height={0.54} {...st} />;
      case 'sphere': return <circle r={0.3} {...st} />;
      case 'cylinder': return <><circle r={0.27} {...st} /><circle r={0.14} fill="none" stroke={ghost ? c : '#0b0d14'} strokeWidth={0.03} /></>;
      case 'cone': return <><circle r={0.3} {...st} /><circle r={0.05} fill={ghost ? c : '#0b0d14'} /></>;
      case 'pyramid': return <><rect x={-0.27} y={-0.27} width={0.54} height={0.54} {...st} /><path d="M-0.27-0.27L0.27 0.27M0.27-0.27L-0.27 0.27" stroke={ghost ? c : '#0b0d14'} strokeWidth={0.03} /></>;
      case 'wedge': return <path d="M-0.32-0.3L0.32-0.3L-0.32 0.3Z" {...st} />;
      case 'lblock': return <path d="M-0.24-0.3H0V0H0.24V0.3H-0.24Z" {...st} />;
    }
  })();
  return <g transform={`translate(${o.cell.col + 0.5} ${o.cell.row + 0.5}) rotate(${o.turn})`}>{shape}</g>;
}

function RoomPlan({ solid, ghosts = [], links = [], marks = [], selected, label }: { solid: RoomObject[]; ghosts?: RoomObject[]; links?: { from: Cell; to: Cell }[]; marks?: RoomMark[]; selected?: Cell | null; label: string }) {
  return (
    <svg className="room-plan" viewBox={`-0.1 -0.1 ${GRID + 0.2} ${GRID + 0.2}`} role="img" aria-label={label}>
      {Array.from({ length: GRID * GRID }, (_, i) => cellAt(i)).map((c) => (
        <rect key={`${c.col}-${c.row}`} x={c.col + 0.03} y={c.row + 0.03} width={0.94} height={0.94} rx={0.04}
          fill={selected && sameCell(selected, c) ? '#33506e' : (c.col + c.row) % 2 ? '#1b2030' : '#222838'} />
      ))}
      {marks.map((m, i) => <circle key={`m${i}`} cx={m.cell.col + 0.5} cy={m.cell.row + 0.5} r={0.43} fill="none" stroke={m.color} strokeWidth={0.06} />)}
      {solid.map((o) => <Glyph key={`s${o.cell.col}-${o.cell.row}`} o={o} />)}
      {ghosts.map((o) => <Glyph key={`g${o.cell.col}-${o.cell.row}`} o={o} ghost />)}
      {links.map((l, i) => <line key={`l${i}`} x1={l.from.col + 0.5} y1={l.from.row + 0.5} x2={l.to.col + 0.5} y2={l.to.row + 0.5} stroke="#f5c76b" strokeWidth={0.05} />)}
    </svg>
  );
}

/** one scene, 3D when available, the top view otherwise; both draw the same props */
function RoomScene(p: { solid: RoomObject[]; ghosts?: RoomObject[]; links?: { from: Cell; to: Cell }[]; marks?: RoomMark[]; selected?: Cell | null; onPick?: (c: Cell) => void; description: string; flat: boolean; overlay?: ReactNode }) {
  const has3D = use3DAvailable();
  const plan = <RoomPlan solid={p.solid} ghosts={p.ghosts} links={p.links} marks={p.marks} selected={p.selected} label={p.description} />;
  const three = has3D && !p.flat;
  return (
    <div className="room-wrap" data-renderer={three ? '3d' : '2d'}>
      {three ? (
        <Suspense fallback={plan}>
          <MemoryRoom3D description={p.description} fallback={plan} solid={p.solid} ghosts={p.ghosts} links={p.links} marks={p.marks} selected={p.selected} onPick={p.onPick} />
        </Suspense>
      ) : plan}
      {p.overlay}
    </div>
  );
}

const roomWords = (objs: RoomObject[]) => (objs.length ? objs.map((o) => `${identity(o)} at ${at(o.cell)}${SYMMETRY[o.shape] ? `, turned ${o.turn}°` : ''}`).join('; ') : 'empty');

function EntryChips({ entry }: { entry: Entry }) {
  return (
    <div className="chip-row" role="group" aria-label="Experiment">
      {ENTRIES.map((e) => <button key={e.id} className={`chip ${e.id === entry ? 'active' : ''}`} aria-pressed={e.id === entry} onClick={() => setQuery({ do: e.id === 'rebuild' ? null : e.id })}>{e.label}</button>)}
    </div>
  );
}

// ------------------------------------------------------------------ rebuild
type RPhase = 'study' | 'hidden' | 'rebuild' | 'overlay';
const STEPS: { id: RPhase | 'clear'; label: string }[] = [
  { id: 'study', label: 'Study' }, { id: 'hidden', label: 'Hide' }, { id: 'rebuild', label: 'Rebuild' }, { id: 'overlay', label: 'Overlay' }, { id: 'clear', label: 'Clear' },
];

function Rebuild({ seed, setSeed, n, setN, entry }: { seed: number; setSeed: (s: number) => void; n: number; setN: (n: number) => void; entry: Entry }) {
  const room = useMemo(() => makeRoom(seed, n), [seed, n]);
  const [phase, setPhase] = useState<RPhase>('study');
  const [placed, setPlaced] = useState<RoomObject[]>([]);
  const [sel, setSel] = useState<Cell | null>(null);
  const [shape, setShape] = useState<Shape>('cube');
  const [colour, setColour] = useState<Colour>('blue');
  const [turn, setTurn] = useState(0);
  const [flat, setFlat] = useState(false);
  const clear = () => { setPhase('study'); setPlaced([]); setSel(null); setShape('cube'); setColour('blue'); setTurn(0); };
  useEffect(clear, [seed, n]);

  const diff = useMemo(() => (phase === 'overlay' ? diffRoom(room, placed) : null), [phase, room, placed]);
  const atSel = sel ? placed.find((o) => sameCell(o.cell, sel)) ?? null : null;
  const pick = (c: Cell) => {
    setSel(c);
    const o = placed.find((x) => sameCell(x.cell, c));
    if (o) { setShape(o.shape); setColour(o.colour); setTurn(o.turn); }
  };
  const turnBy = (d: number) => {
    const t = normTurn(turn + d); setTurn(t);
    if (atSel) setPlaced((ps) => place(ps, { ...atSel, turn: t }));
  };

  const msg = {
    study: `Study the room: ${n} objects. Turn the view if you like. Press “Hide the room” when you are ready.`,
    hidden: 'The room is hidden. Wait as long as you like, then rebuild it from memory.',
    rebuild: `Pick a cell, choose a shape, colour and turn, and press “Place here”. ${placed.length} placed so far.`,
    overlay: 'The original is drawn as wireframes over your room. Green: same cell and turn. Amber: moved or turned (the line joins them). Red: mixed up, added or missed.',
  }[phase];

  const solid = phase === 'study' ? room : phase === 'hidden' ? [] : placed;
  const description = phase === 'study' ? `The room to study: ${roomWords(room)}.`
    : phase === 'hidden' ? 'The room is hidden: an empty floor.'
    : phase === 'rebuild' ? `Your room so far: ${roomWords(placed)}.${sel ? ` Selected cell: ${at(sel)}.` : ''}`
    : `Overlay. ${diff!.items.map(describeItem).join(' ')}`;
  const links = diff ? diff.items.filter((it) => it.kind === 'moved').map((it) => ({ from: it.placed!.cell, to: it.original!.cell })) : [];
  const marks: RoomMark[] = diff ? diff.items.map((it) => ({ cell: (it.placed ?? it.original!).cell, color: MARK[it.kind] })) : [];

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'n', label: 'Objects in the room', min: MIN_OBJECTS, max: MAX_OBJECTS, step: 1, value: n, onChange: (v) => setN(v), hint: 'Changing it makes a new room and clears your trial.' },
    { kind: 'toggle', id: 'flat', label: 'Flat view (top-down plan)', value: flat, onChange: setFlat },
  ];
  const readouts: Readout[] = [
    { label: 'Step', value: STEPS.find((s) => s.id === phase)!.label },
    { label: 'Objects in the room', value: String(n) },
    { label: 'Room number (seed)', value: String(seed) },
  ];

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} onReset={clear}
      annotations={[
        'Your placements and the differences stay in this tab only: they are not put in the address, stored, sent or included in notebook snapshots. “Clear” wipes them.',
        'The objects are plain geometric shapes made for this page. A sphere, cylinder and cone look the same at every turn, a cube and a pyramid repeat every 90°, a wedge and an L-block only after a full turn; turn differences take that into account.',
        'This is a puzzle for exploring how recall rebuilds a scene. It is not a memory test and diagnoses nothing.',
      ]}>
      <EntryChips entry={entry} />
      <ol className="room-steps" aria-label="Steps">
        {STEPS.map((s) => <li key={s.id} aria-current={s.id === phase ? 'step' : undefined} className={s.id === phase ? 'on' : ''}>{s.label}</li>)}
      </ol>
      <p className="note" aria-live="polite">{msg}</p>
      <div data-private="" className="room-private">
        <RoomScene solid={solid} ghosts={phase === 'overlay' ? room : undefined} links={links} marks={marks} selected={phase === 'rebuild' ? sel : null}
          onPick={phase === 'rebuild' ? pick : undefined} description={description} flat={flat} />

        {phase === 'rebuild' && (
          <div className="room-editor">
            <div className="room-grid" role="group" aria-label="Floor plan: choose a cell" style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}>
              {Array.from({ length: GRID * GRID }, (_, i) => cellAt(i)).map((c) => {
                const o = placed.find((x) => sameCell(x.cell, c));
                const on = !!sel && sameCell(sel, c);
                return (
                  <button key={`${c.col}-${c.row}`} className={`room-cell ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => pick(c)}
                    aria-label={`Row ${c.row + 1}, column ${c.col + 1}: ${o ? `${identity(o)}${SYMMETRY[o.shape] ? `, turned ${o.turn}°` : ''}` : 'empty'}`}>
                    {o && <span style={{ color: COLOUR_HEX[o.colour] }}>{SHAPE_LABEL[o.shape][0].toUpperCase()}</span>}
                  </button>
                );
              })}
            </div>
            <div className="room-palette">
              <label>Shape <select value={shape} onChange={(e) => setShape(e.target.value as Shape)}>{SHAPES.map((s) => <option key={s} value={s}>{SHAPE_LABEL[s]}</option>)}</select></label>
              <label>Colour <select value={colour} onChange={(e) => setColour(e.target.value as Colour)}>{COLOURS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
              <div className="chip-row">
                <button className="chip" onClick={() => turnBy(-TURN_STEP)} aria-label={`Turn ${TURN_STEP}° anticlockwise`}>⟲ {TURN_STEP}°</button>
                <span className="note">turn {turn}°</span>
                <button className="chip" onClick={() => turnBy(TURN_STEP)} aria-label={`Turn ${TURN_STEP}° clockwise`}>⟳ {TURN_STEP}°</button>
              </div>
              <div className="chip-row">
                <button className="chip" disabled={!sel} onClick={() => sel && setPlaced((ps) => place(ps, { cell: sel, shape, colour, turn }))}>Place here</button>
                <button className="chip" disabled={!atSel} onClick={() => sel && setPlaced((ps) => removeAt(ps, sel))}>Remove</button>
              </div>
            </div>
          </div>
        )}

        {diff && (
          <>
            <dl className="kv room-result" aria-label="Your reconstruction (this tab only)">
              <dt>Objects placed</dt><dd>{placed.length} of {room.length}</dd>
              <dt>Same cell and turn</dt><dd>{diff.counts.exact}</dd>
              <dt>Same cell, turned</dt><dd>{diff.counts.turned}</dd>
              <dt>Moved</dt><dd>{diff.counts.moved}</dd>
              <dt>Mixed up (right cell, other shape or colour)</dt><dd>{diff.counts.mixup}</dd>
              <dt>Added (not in the room)</dt><dd>{diff.counts.added}</dd>
              <dt>Missed</dt><dd>{diff.counts.missed}</dd>
              <dt>Mean distance of paired objects</dt><dd>{diff.meanDistance === null ? '—' : `${diff.meanDistance.toFixed(2)} cells`}</dd>
              <dt>Mean turn difference</dt><dd>{diff.meanTurn === null ? '—' : `${diff.meanTurn.toFixed(0)}°`}</dd>
            </dl>
            <ul className="room-diffs" aria-label="Differences">
              {diff.items.map((it, i) => <li key={i} style={{ borderLeftColor: MARK[it.kind] }}>{describeItem(it)}</li>)}
            </ul>
          </>
        )}
      </div>

      <div className="chip-row room-actions">
        {phase === 'study' && <button className="chip primary" onClick={() => setPhase('hidden')}>Hide the room</button>}
        {phase === 'hidden' && <button className="chip primary" onClick={() => setPhase('rebuild')}>Rebuild from memory</button>}
        {phase === 'rebuild' && <button className="chip primary" onClick={() => { setSel(null); setPhase('overlay'); }}>Overlay the original</button>}
        {phase === 'overlay' && <button className="chip" onClick={() => setPhase('rebuild')}>Back to my room</button>}
        {(phase === 'rebuild' || phase === 'overlay') && <button className="chip" onClick={clear}>Clear</button>}
        <button className="chip" onClick={() => setSeed((seed % 999_983) + 1)}>New room</button>
      </div>
      <p className="note">Related: <a href="#/time/time-reproduction">reproduce a short interval</a> (felt time) · <a href="#/perception/game-of-life?p=perception-memory">mask and rebuild a Life board</a>.</p>
    </SimShell>
  );
}

// ------------------------------------------------------------------ timing (duration and density)
type TPhase = 'ready' | 'playing' | 'estimate' | 'done' | 'replay';

function Timing({ seed, setSeed, entry }: { seed: number; setSeed: (s: number) => void; entry: Exclude<Entry, 'rebuild'> }) {
  const scenes: TimingScene[] = useMemo(() => (entry === 'duration' ? durationScenes(seed) : densityScenes(seed)), [entry, seed]);
  const [phase, setPhase] = useState<TPhase>('ready');
  const [idx, setIdx] = useState(0);
  const [t, setT] = useState(0);
  const [guess, setGuess] = useState(15);
  const [estimates, setEstimates] = useState<number[]>([]);
  const [flat, setFlat] = useState(false);
  const t0 = useRef(0);
  const clear = () => { setPhase('ready'); setIdx(0); setT(0); setGuess(15); setEstimates([]); };
  useEffect(clear, [seed, entry]);

  const scene = scenes[idx];
  useEffect(() => {
    if (phase !== 'playing' && phase !== 'replay') return;
    t0.current = performance.now();
    const id = window.setInterval(() => {
      const now = (performance.now() - t0.current) / 1000;
      if (now >= scene.duration) {
        window.clearInterval(id);
        setT(scene.duration);
        setPhase((p) => (p === 'playing' ? 'estimate' : 'done'));
      } else setT(now);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, scene]);

  const play = (i: number, mode: 'playing' | 'replay') => { setIdx(i); setT(0); setPhase(mode); };
  const submit = () => {
    const next = [...estimates, guess];
    setEstimates(next);
    if (next.length < scenes.length) { setIdx(next.length); setT(0); setGuess(15); setPhase('ready'); }
    else setPhase('done');
  };

  const showing = phase === 'playing' || phase === 'replay' ? visibleAt(scene, t) : phase === 'done' ? scene.room : [];
  const many = scenes.length > 1;
  const msg = {
    ready: estimates.length === 0
      ? (many ? 'Two scenes will play, one after the other. After each, estimate how long it lasted. No clock is shown while they play.' : 'Objects will appear in the room one at a time. Afterwards, estimate how long the scene lasted. No clock is shown.')
      : 'Ready for the second scene.',
    playing: `Watch${many ? ` scene ${idx + 1} of ${scenes.length}` : ''}…`,
    estimate: `How long did ${many ? `scene ${idx + 1}` : 'the scene'} last? Set your estimate and press “Submit estimate”.`,
    done: many ? 'Both scenes lasted exactly the same time. Compare your two estimates below, and replay either with the clock showing.' : 'Compare your estimate with the clock below, and replay the same sequence with the clock showing.',
    replay: `Replaying${many ? ` scene ${idx + 1}` : ''} with the clock.`,
  }[phase];

  const controls: ControlDef[] = [{ kind: 'toggle', id: 'flat', label: 'Flat view (top-down plan)', value: flat, onChange: setFlat }];
  const readouts: Readout[] = [
    { label: 'Step', value: { ready: 'Ready', playing: 'Watching', estimate: 'Estimating', done: 'Compare', replay: 'Replay with clock' }[phase] },
    { label: 'Scenes', value: String(scenes.length) },
    { label: 'Room number (seed)', value: String(seed) },
  ];
  const clockShown = phase === 'replay' || phase === 'done';

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} onReset={clear}
      annotations={[
        'Your estimates stay in this tab only: they are not put in the address, stored, sent or included in notebook snapshots. “Clear” wipes them.',
        many ? 'The two scenes have the same length; only the number of objects differs. Which one is shown first comes from the room number.' : 'The scene lasts 6, 8, 10 or 12 seconds; which one comes from the room number, so press “New scene” for a different length.',
        'Felt duration depends on attention, the task and when you are asked; one person’s estimates are not a measurement of anyone’s time sense. This diagnoses nothing.',
      ]}>
      <EntryChips entry={entry} />
      <p className="note" aria-live="polite">{msg}</p>
      <div data-private="" className="room-private">
        <RoomScene solid={showing} flat={flat}
          description={`${phase === 'playing' ? `Scene playing: ${showing.length} objects so far.` : phase === 'replay' ? `Replay at ${t.toFixed(1)} s: ${showing.length} objects.` : 'The room.'}`}
          overlay={clockShown ? <div className="room-clock" aria-live="off">Clock {t.toFixed(1)} s</div> : null} />

        {phase === 'estimate' && (
          <div className="room-estimate">
            <label>Your estimate: <strong>{guess.toFixed(1)} s</strong>
              <input type="range" min={1} max={30} step={0.5} value={guess} onChange={(e) => setGuess(Number(e.target.value))} aria-label="Your estimate of the scene length (seconds)" />
            </label>
            <button className="chip primary" onClick={submit}>Submit estimate</button>
          </div>
        )}

        {phase === 'done' || phase === 'replay' ? (
          <dl className="kv room-result" aria-label="Your estimates (this tab only)">
            {scenes.map((s, i) => (
              <div key={i} className="room-result-group">
                <dt>{many ? `${s.label}: your estimate` : 'Your estimate'}</dt><dd>{estimates[i]?.toFixed(1) ?? '—'} s</dd>
                <dt>{many ? `${s.label}: clock` : 'Clock'}</dt><dd>{s.duration.toFixed(1)} s</dd>
                <dt>{many ? `${s.label}: estimate ÷ clock` : 'Estimate ÷ clock'}</dt><dd>{estimates[i] === undefined ? '—' : (estimates[i] / s.duration).toFixed(2)}</dd>
              </div>
            ))}
            {many && estimates.length === 2 && <><dt>Busy scene minus quiet scene (your estimates)</dt><dd>{(estimates[scenes.findIndex((s) => s.room.length > 3)] - estimates[scenes.findIndex((s) => s.room.length === 3)]).toFixed(1)} s</dd></>}
          </dl>
        ) : null}
      </div>

      <div className="chip-row room-actions">
        {phase === 'ready' && <button className="chip primary" onClick={() => play(idx, 'playing')}>{estimates.length ? 'Play the next scene' : 'Start'}</button>}
        {phase === 'done' && scenes.map((s, i) => <button key={i} className="chip" onClick={() => play(i, 'replay')}>Replay {many ? s.label.toLowerCase() : 'the scene'} with the clock</button>)}
        {phase !== 'ready' && <button className="chip" onClick={clear}>Clear</button>}
        <button className="chip" onClick={() => setSeed((seed % 999_983) + 1)}>New scene</button>
      </div>
      <p className="note">Related: <a href="#/time/time-reproduction">reproduce a short interval</a> · <a href="#/perception/memory-room">rebuild a room from memory</a>.</p>
    </SimShell>
  );
}

// ------------------------------------------------------------------ entry
export default function MemoryRoomView() {
  const q = useSimQuery();
  const entry = q.str('do', 'rebuild', ['rebuild', 'duration', 'density']) as Entry;
  const [seed, setSeed] = useState(() => Math.round(q.num('seed', 1, 1, 999_983)));
  const [n, setN] = useState(() => Math.round(q.num('n', 6, MIN_OBJECTS, MAX_OBJECTS)));
  // only the room description goes in the address; never anything the user did
  useEffect(() => { q.write({ seed, n: entry === 'rebuild' ? n : null }, { seed: 1, n: 6 }); }, [seed, n, entry]); // eslint-disable-line react-hooks/exhaustive-deps
  return entry === 'rebuild'
    ? <Rebuild key="rebuild" seed={seed} setSeed={setSeed} n={n} setN={setN} entry={entry} />
    : <Timing key={entry} seed={seed} setSeed={setSeed} entry={entry} />;
}
