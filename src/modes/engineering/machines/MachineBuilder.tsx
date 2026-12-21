/**
 * Build a working machine (Phase 32, Stage 8). Mounted in #/engineering/machines?tab=mechanisms.
 *
 *   #/engineering/machines?tab=mechanisms&do=winch   the geared winch: motor → 12-tooth pinion → 36-tooth gear → drum → 20 kg
 *   #/engineering/machines?tab=mechanisms&do=ring    two meshing gears, ready to try (and fail) to close a ring of three
 *
 * Address (shareable, nothing personal): do, asm (short assembly description), eta (efficiency per mesh, %),
 * tr (trace power), st (guided step). The model is src/core/engineering/assembly.ts; the 3D view is lazy.
 * Nothing is stored or sent.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { SourceLinks } from '@/ui/SourcesView';
import {
  G, GRID_MM, LAYERS, RING_START, RING_THIRD, TEETH, WINCH, addAxle, addBelt, addIdler, addPart, analyse, decode, encode,
  linkageJoints as linkJ, moveAxle, parseDescription, partById, partName, pitchR, placeGearMeshing, remove, removeDrive, rotatePart, setDrive, setLoad, shaftName,
  snapGear, swapGear, toggleLock, type Analysis, type Assembly, type Gear, type Part, type Result,
} from '@/core/engineering/assembly';
import { axleMm, bounds, gearOutline, shaftAngles } from './machineGeometry';
import data from '@datasets/engineering/machines.json';
import './machineBuilder.css';

/* eslint-disable @typescript-eslint/no-explicit-any */
const D = data as any;
const MachineBuilder3D = lazy(() => import('./MachineBuilder3D'));
const ENTRIES = ['winch', 'ring'] as const;
const BASE: Record<string, string> = { winch: WINCH, ring: RING_START, '': '' };
const PATH = '#ffd34d', COL: Record<string, string> = { gear: '#f5c76b', pulley: '#7df9ff', drum: '#b18cff', lever: '#5cf2a6', linkage: '#ff8a65', ramp: '#9aa6c8' };
const f = (x: number, d = 2) => (Number.isFinite(x) ? (Math.abs(x) >= 1000 ? x.toLocaleString('en-US', { maximumFractionDigits: 0 }) : String(Number(x.toFixed(d)))) : '—');

const STEPS = [
  'Overview: the motor on shaft 1 turns a 12-tooth pinion, which drives a 36-tooth gear on shaft 2; behind that gear a drum winds the rope of a 20 kg load. Press “Turn the drive 30°” and watch the shafts.',
  'Trace power: switch on “Trace power”. The highlighted parts are the path the power takes from the drive to the load.',
  'Pick shaft 2 in “Select”. Its row says: anticlockwise (reversed), one third of the speed, three times the torque, the same power.',
  'Swap a part: press “Swap output gear → 24”. Compare the new row with the starting winch in the comparison table.',
  'Losses: move “Efficiency per mesh”. With 24 teeth and 95 % the drum no longer gets enough torque: the ideal column lifts, the “with losses” column stalls.',
  'Undo back to 36 teeth and press “Add an idler”. The speed is the same as before, but the drum now turns the other way and would lower the load.',
  'Try an impossible connection (the “Try” buttons) and read why it is refused. Then build your own machine below.',
];

/** front view of the assembly in SVG: the 2D fallback and the “Flat view” */
export function FlatMachine({ asm, an, driveDeg, trace, sel, label }: { asm: Assembly; an: Analysis; driveDeg: number; trace: boolean; sel: string | null; label: string }) {
  const [x0, y0, x1, y1] = bounds(asm);
  const ang = shaftAngles(asm, an, driveDeg);
  const on = (id: string) => trace && an.pathParts.has(id);
  const selAxle = sel && asm.axles.some((x) => x.id === sel) ? sel : null;
  const stroke = (p: Part) => (on(p.id) ? PATH : COL[p.kind]);
  const width = (p: Part) => (p.id === sel ? 3 : on(p.id) ? 2.6 : 1.4);
  const discs = [...asm.parts].filter((p) => p.kind !== 'ramp').sort((p, q) => ('layer' in q ? q.layer : 0) - ('layer' in p ? p.layer : 0));
  const lift = (() => { const L = asm.load && partById(asm, asm.load.drum); if (!L || L.kind !== 'drum') return 0; const a = ang.get(L.axle) ?? 0; return Math.max(-40, Math.min(40, (-a * Math.PI / 180) * L.radius)); })();
  return (
    <svg className="mb-flat" viewBox={`${x0} ${-y1} ${x1 - x0} ${y1 - y0}`} role="img" aria-label={label} data-testid="engineering-p32-flat">
      <g opacity={0.35}>{Array.from({ length: Math.floor((x1 - x0) / (GRID_MM * 4)) + 1 }, (_, i) => Math.ceil(x0 / 12) * 12 + i * 12).map((x) => Array.from({ length: Math.floor((y1 - y0) / 12) + 1 }, (_, j) => Math.ceil(y0 / 12) * 12 + j * 12).map((y) => <circle key={`${x},${y}`} cx={x} cy={-y} r={0.6} fill="#6d7a9c" />))}</g>
      {asm.belts.map((b) => { const p = partById(asm, b.a), q = partById(asm, b.b); if (!p || !q || p.kind !== 'pulley' || q.kind !== 'pulley') return null; const [ax, ay] = axleMm(asm, p.axle), [bx, by] = axleMm(asm, q.axle); const d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d; return <g key={b.id} stroke={trace && an.pathParts.has(b.id) ? PATH : '#7df9ff'} strokeWidth={1.4}><line x1={ax + nx * p.radius} y1={-(ay + ny * p.radius)} x2={bx + nx * q.radius} y2={-(by + ny * q.radius)} /><line x1={ax - nx * p.radius} y1={-(ay - ny * p.radius)} x2={bx - nx * q.radius} y2={-(by - ny * q.radius)} /></g>; })}
      {discs.map((p) => {
        const [cx, cy] = axleMm(asm, p.axle), a = ang.get(p.axle) ?? 0;
        if (p.kind === 'gear') return <g key={p.id} transform={`translate(${cx} ${-cy}) rotate(${a})`} opacity={'layer' in p && p.layer ? 0.75 : 1}><polygon points={gearOutline(p.teeth, p.module).map(([x, y]) => `${x},${-y}`).join(' ')} fill="rgba(245,199,107,0.12)" stroke={stroke(p)} strokeWidth={width(p)} /><line x1={0} y1={0} x2={pitchR(p) * 0.8} y2={0} stroke={stroke(p)} strokeWidth={1} /><text x={0} y={pitchR(p) * 0.45} fontSize={5} fill="var(--text)" textAnchor="middle" transform={`rotate(${-a})`}>{p.teeth}T</text></g>;
        if (p.kind === 'pulley' || p.kind === 'drum') return <g key={p.id} transform={`translate(${cx} ${-cy}) rotate(${a})`}><circle r={p.radius} fill={p.kind === 'drum' ? 'rgba(177,140,255,0.15)' : 'none'} stroke={stroke(p)} strokeWidth={width(p)} strokeDasharray={'layer' in p && p.layer ? '3 2' : undefined} /><line x1={0} y1={0} x2={p.radius} y2={0} stroke={stroke(p)} /></g>;
        if (p.kind === 'lever') { const t = (p.angle * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t); return <g key={p.id}><line x1={cx - c * p.effort} y1={-(cy - s * p.effort)} x2={cx + c * p.load} y2={-(cy + s * p.load)} stroke={stroke(p)} strokeWidth={width(p) + 1.5} /><polygon points={`${cx},${-cy} ${cx - 5},${-cy + 9} ${cx + 5},${-cy + 9}`} fill={stroke(p)} /><text x={cx - c * p.effort} y={-(cy - s * p.effort) - 4} fontSize={5} fill="var(--text)">effort</text><text x={cx + c * p.load} y={-(cy + s * p.load) - 4} fontSize={5} fill="var(--text)">load</text></g>; }
        if (p.kind === 'linkage') {
          const crank = -(ang.get(p.axle) ?? 0), t = (p.angle * Math.PI) / 180, R = ([x, y]: readonly [number, number]) => [cx + x * Math.cos(t) - y * Math.sin(t), cy + x * Math.sin(t) + y * Math.cos(t)];
          const J = linkJ(p, crank), [O, A, B] = [R(J.O), R(J.A), R(J.B)], C = J.C ? R(J.C) : null;
          return <g key={p.id} stroke={stroke(p)} strokeWidth={width(p) + 0.6} fill="none"><line x1={O[0]} y1={-O[1]} x2={B[0]} y2={-B[1]} strokeDasharray="3 2" opacity={0.6} /><line x1={O[0]} y1={-O[1]} x2={A[0]} y2={-A[1]} />{C && <><line x1={A[0]} y1={-A[1]} x2={C[0]} y2={-C[1]} /><line x1={B[0]} y1={-B[1]} x2={C[0]} y2={-C[1]} /></>}<circle cx={B[0]} cy={-B[1]} r={2} fill={stroke(p)} /></g>;
        }
        return null;
      })}
      {asm.parts.filter((p) => p.kind === 'ramp').map((p) => { if (p.kind !== 'ramp') return null; const x = p.x * GRID_MM, y = p.y * GRID_MM, w = p.length * Math.cos((p.angle * Math.PI) / 180), h = p.length * Math.sin((p.angle * Math.PI) / 180); return <polygon key={p.id} points={`${x},${-y} ${x + w},${-y} ${x + w},${-(y + h)}`} fill="rgba(154,166,200,0.15)" stroke={stroke(p)} strokeWidth={width(p)} />; })}
      {asm.axles.map((x, i) => <g key={x.id}><circle cx={x.x * GRID_MM} cy={-x.y * GRID_MM} r={x.id === selAxle ? 3 : 2} fill={x.locked ? '#ff7a90' : trace && an.path.includes(x.id) ? PATH : '#e6ecff'} /><text x={x.x * GRID_MM + 3} y={-x.y * GRID_MM - 3} fontSize={5} fill="#cfd6ea">{i + 1}{x.locked ? ' locked' : ''}</text></g>)}
      {asm.drives.map((d) => { const [x, y] = axleMm(asm, d.axle); return <text key={d.axle} x={x} y={-y + 12} fontSize={5} fill="#ff8a65" textAnchor="middle">{d.type} {d.dir === 1 ? '↻' : '↺'}</text>; })}
      {asm.load && (() => { const L = partById(asm, asm.load!.drum); if (!L || L.kind !== 'drum') return null; const [x, y] = axleMm(asm, L.axle), top = y, bot = y - 70 + lift; return <g><line x1={x + L.radius} y1={-top} x2={x + L.radius} y2={-bot} stroke={trace && an.pathParts.has(L.id) ? PATH : '#e8e2d0'} strokeWidth={0.8} /><rect x={x + L.radius - 9} y={-bot} width={18} height={14} fill="#55607a" stroke="#e8e2d0" strokeWidth={0.8} /><text x={x + L.radius} y={-bot + 9} fontSize={5} fill="#fff" textAnchor="middle">{asm.load!.mass} kg</text></g>; })()}
    </svg>
  );
}

type Msg = { kind: 'ok' | 'reject' | 'info'; text: string } | null;

export default function MachineBuilder() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry, setEntry] = useState(() => q.str('do', '', ENTRIES as unknown as string[]));
  const baseStr = BASE[entry] ?? '';
  const [msg, setMsg] = useState<Msg>(null);
  const [asmStr, setAsmStr] = useState(() => { const s = q.str('asm', baseStr); return decode(s) && parseOk(s) ? s : baseStr; });
  const [eta, setEta] = useState(() => Math.round(q.num('eta', 95, 50, 100)));
  const [trace, setTrace] = useState(() => q.flag('tr', false));
  const [step, setStep] = useState(() => Math.round(q.num('st', 1, 1, STEPS.length)));
  const [history, setHistory] = useState<string[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [driveDeg, setDriveDeg] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [flat, setFlat] = useState(false);
  const [desc, setDesc] = useState('');
  const headRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => { q.write({ do: entry || null, asm: asmStr, eta, tr: trace, st: step }, { asm: baseStr, eta: 95, tr: false, st: 1 }); }, [entry, asmStr, eta, trace, step]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (entry) { headRef.current?.scrollIntoView({ block: 'start' }); headRef.current?.focus({ preventScroll: true }); } }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const asm = useMemo(() => decode(asmStr) ?? decode('')!, [asmStr]);
  const an = useMemo(() => analyse(asm, eta / 100), [asm, eta]);
  const baseline = useMemo(() => { const s = baseStr || history[history.length - 1]; const b = s !== undefined ? decode(s) : null; return b ? { asm: b, an: analyse(b, eta / 100), label: baseStr ? (entry === 'winch' ? 'the starting winch (12 → 36)' : 'the starting machine') : 'before your last change' } : null; }, [baseStr, history, eta, entry]);
  const selected = sel ? partById(asm, sel) ?? asm.axles.find((x) => x.id === sel) ?? null : null;
  const selAxle = selected ? ('kind' in selected ? (selected.kind === 'ramp' ? null : selected.axle) : selected.id) : null;

  // play: user-started only; display speed is capped so fast drives stay readable
  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const rpm = Math.min(asm.drives[0]?.rpm ?? 0, 30);
    const tick = (t: number) => { setDriveDeg((d) => (d + ((t - last) / 1000) * rpm * 6) % 3600); last = t; raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, asm]);

  const apply = (r: Result) => {
    if (!r.ok) { setMsg({ kind: 'reject', text: `Refused: ${r.reason}` }); return false; }
    setHistory((h) => [...h.slice(-49), asmStr]);
    setAsmStr(encode(r.asm));
    setMsg({ kind: 'ok', text: r.note ?? 'Done.' });
    return true;
  };
  const undo = () => { const h = history; if (!h.length) { setMsg({ kind: 'info', text: 'Nothing to undo.' }); return; } setAsmStr(h[h.length - 1]); setHistory(h.slice(0, -1)); setMsg({ kind: 'info', text: 'Undone.' }); };
  const reset = () => { setAsmStr(baseStr); setHistory([]); setEta(95); setTrace(false); setStep(1); setSel(null); setDriveDeg(0); setPlaying(false); setFlat(false); setMsg({ kind: 'info', text: baseStr ? 'Reset to the starting machine.' : 'Reset to an empty frame.' }); };
  const load = (e: string) => { setEntry(e); setAsmStr(BASE[e]); setHistory([]); setSel(null); setDriveDeg(0); setStep(1); setMsg({ kind: 'info', text: e === 'winch' ? 'Built the geared winch.' : e === 'ring' ? 'Two meshing gears; try “a ring of three”.' : 'Empty frame.' }); };

  // useful handles on the current machine
  const gears = asm.parts.filter((p): p is Gear => p.kind === 'gear');
  const drive = asm.drives[0];
  const drumAxle = an.load.drumAxle;
  const outGear = gears.find((g) => g.axle === drumAxle && an.pathParts.has(g.id));
  const pinion = gears.find((g) => drive && g.axle === drive.axle && an.pathParts.has(g.id)) ?? gears.find((g) => drive && g.axle === drive.axle);

  // builder form state
  const [fx, setFx] = useState(0), [fy, setFy] = useState(0);
  const [kind, setKind] = useState<'gear' | 'pulley' | 'drum' | 'lever' | 'linkage'>('gear');
  const [teeth, setTeeth] = useState(24), [module, setModule] = useState(1), [radius, setRadius] = useState(15), [layer, setLayer] = useState(0), [dir, setDir] = useState(0);
  const [dType, setDType] = useState<'motor' | 'crank'>('motor'), [dRpm, setDRpm] = useState(60), [dTq, setDTq] = useState(1.5), [dDir, setDDir] = useState<1 | -1>(1);
  const [mass, setMass] = useState(20), [beltTo, setBeltTo] = useState('');
  const pulleys = asm.parts.filter((p) => p.kind === 'pulley');

  const addOnShaft = () => {
    if (!selAxle) { setMsg({ kind: 'reject', text: 'Refused: select a shaft (or a part on it) first.' }); return; }
    if (kind === 'gear') apply(addPart(asm, { kind, axle: selAxle, teeth, module, layer }));
    else if (kind === 'pulley' || kind === 'drum') apply(addPart(asm, { kind, axle: selAxle, radius, layer }));
    else if (kind === 'lever') apply(addPart(asm, { kind, axle: selAxle, effort: 120, load: 40, angle: 0 }));
    else apply(addPart(asm, { kind, axle: selAxle, crank: 20, coupler: 70, rocker: 50, ground: 60, angle: 0 }));
  };
  const selGear = selected && 'kind' in selected && selected.kind === 'gear' ? selected : null;
  const tryGap = () => {
    const t = selGear ?? gears[0]; if (!t) { setMsg({ kind: 'info', text: 'Add a gear first.' }); return; }
    const T = asm.axles.find((x) => x.id === t.axle)!;
    apply(placeGearMeshing(asm, t.id, T.x + (pitchR(t) + 6) / GRID_MM + 1, T.y, 12, t.module));
  };
  const trySecondDrive = () => {
    const other = an.rows.find((r) => r.axle !== drive?.axle);
    if (!drive || !other) { setMsg({ kind: 'info', text: 'Needs a driven train of at least two shafts (load the winch).' }); return; }
    apply(setDrive(asm, { axle: other.axle, type: 'crank', rpm: 30, torque: 1, dir: 1 }));
  };
  const tryModule = () => { const t = selGear ?? gears[0]; if (!t) { setMsg({ kind: 'info', text: 'Add a gear first.' }); return; } apply(snapGear(asm, t.id, 12, t.module === 1 ? 2 : 1, 90)); };
  const tryRing = () => {
    const start = decode(RING_START)!;
    setHistory((h) => [...h, asmStr]); setAsmStr(RING_START); setSel(null);
    const r1 = addAxle(start, RING_THIRD.x, RING_THIRD.y);
    const r = r1.ok ? addPart(r1.asm, { kind: 'gear', axle: r1.asm.axles[2].id, teeth: RING_THIRD.teeth, module: 1, layer: 0 }) : r1;
    setMsg(r.ok ? { kind: 'info', text: 'Unexpectedly accepted.' } : { kind: 'reject', text: `Loaded two meshing gears (24 and 12 teeth) and tried to add a 36-tooth gear touching both. Refused: ${r.reason}` });
  };

  const picks: { id: string; label: string }[] = [
    ...asm.axles.map((x) => ({ id: x.id, label: `${shaftName(asm, x.id)} at (${x.x}, ${x.y})${x.locked ? ', locked' : ''}${drive?.axle === x.id ? `, ${drive.type}` : ''}` })),
    ...asm.parts.map((p) => ({ id: p.id, label: `${partName(asm, p)}${p.kind !== 'ramp' ? ` on ${shaftName(asm, p.axle)}${'layer' in p ? `, plane ${p.layer + 1}` : ''}` : ''}` })),
  ];
  const row = (axle: string | null | undefined, a: Analysis = an) => a.rows.find((r) => r.axle === axle);
  const loadRow = row(drumAxle);
  const description = [
    `Front view of a machine on a ${GRID_MM} mm grid: ${asm.axles.length} shafts, ${asm.parts.length} parts.`,
    drive ? `A ${drive.type} turns ${shaftName(asm, drive.axle)} ${drive.dir === 1 ? 'clockwise' : 'anticlockwise'} at ${drive.rpm} rpm with ${drive.torque} N·m.` : 'No drive.',
    an.problems.length ? `Problem: ${an.problems[0].message}` : '',
    an.rows.map((r) => `${r.name}: ${r.dir}, ${f(r.rpm)} rpm, ${f(r.torque)} N·m ideal.`).join(' '),
    an.load.text,
    trace && an.path.length ? `Power path: ${an.path.map((x) => shaftName(asm, x)).join(' → ')}.` : '',
  ].filter(Boolean).join(' ');
  const announce = `${an.load.status === 'no-load' ? '' : `Load: ${an.load.status}. `}${loadRow ? `Load shaft ${loadRow.dir}, ${f(loadRow.rpm)} rpm, ${f(loadRow.torque)} N·m ideal.` : ''}`;
  const three = has3D && !flat;
  const flatView = <FlatMachine asm={asm} an={an} driveDeg={driveDeg} trace={trace} sel={sel} label={description} />;

  return (
    <section className="mb" aria-labelledby="mb-h" data-testid="engineering-p32">
      <h2 id="mb-h" ref={headRef} tabIndex={-1}>Build a working machine</h2>
      <p className="note"><strong>Idealised model</strong>: rigid parts, teeth and belts that never slip, no friction. The “with losses” column applies one efficiency per mesh or belt, an <em>assumption</em> you set, not a measured value. Front view, schematic teeth; lengths in mm, grid step {GRID_MM} mm. Rankine (1869): “{D.gears.quote}” <SourceLinks ids={[D.gears.source]} /></p>
      <div className="chip-row" role="group" aria-label="Start from">
        <button className={`chip${entry === 'winch' ? ' active' : ''}`} onClick={() => load('winch')} data-testid="engineering-p32-entry-winch">Geared winch</button>
        <button className={`chip${entry === 'ring' ? ' active' : ''}`} onClick={() => load('ring')}>Two gears (ring test)</button>
        <button className={`chip${entry === '' ? ' active' : ''}`} onClick={() => load('')}>Empty frame</button>
      </div>

      <ol className="mb-steps" aria-label="Guided path">
        {STEPS.map((s, i) => <li key={i} aria-current={step === i + 1 ? 'step' : undefined} className={step === i + 1 ? 'current' : ''}>{s}</li>)}
      </ol>
      <div className="chip-row"><button className="chip" data-testid="engineering-p32-next" onClick={() => setStep((s) => (s % STEPS.length) + 1)}>Next step ({step} of {STEPS.length})</button></div>

      <div className="mb-scene" data-testid="engineering-p32-scene" data-renderer={three ? '3d' : '2d'}>
        {three ? (
          <Suspense fallback={flatView}>
            <MachineBuilder3D description={description} announce={announce} fallback={flatView} asm={asm} an={an} driveDeg={driveDeg} trace={trace} sel={sel} onPick={setSel} />
          </Suspense>
        ) : flatView}
      </div>
      <div className="chip-row" role="group" aria-label="Run and view">
        <button className="chip" data-testid="engineering-p32-play" onClick={() => setPlaying((p) => !p)} disabled={!drive || !!an.jammedBy || an.problems.length > 0}>{playing ? 'Pause' : 'Turn continuously'}</button>
        <button className="chip" data-testid="engineering-p32-turn" onClick={() => { setPlaying(false); setDriveDeg((d) => d + 30); }} disabled={!drive}>Turn the drive 30°</button>
        <label className="chip"><input type="checkbox" checked={trace} onChange={(e) => setTrace(e.target.checked)} data-testid="engineering-p32-trace" /> Trace power</label>
        <label className="chip"><input type="checkbox" checked={flat || !has3D} disabled={!has3D} onChange={(e) => setFlat(e.target.checked)} /> Flat view</label>
        <span className="note">Drive turned {f(driveDeg % 360, 0)}° (display speed capped at 30 rpm).</span>
      </div>

      <div className="mb-grid">
        <div>
          <label className="mb-field">Select <select data-testid="engineering-p32-pick" value={sel ?? ''} onChange={(e) => setSel(e.target.value || null)}>
            <option value="">— nothing —</option>{picks.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select></label>
          <label className="slider-row"><span style={{ minWidth: 150 }}>Efficiency per mesh (assumption)</span><input type="range" min={50} max={100} step={1} value={eta} aria-label="Efficiency per mesh" data-testid="engineering-p32-eta" onChange={(e) => setEta(Number(e.target.value))} /><span>{eta} %</span></label>
        </div>
        <div className="chip-row" role="group" aria-label="Swap a part">
          <button className="chip" data-testid="engineering-p32-swap24" disabled={!outGear || outGear.teeth === 24} onClick={() => outGear && apply(swapGear(asm, outGear.id, 24))}>Swap output gear → 24</button>
          <button className="chip" data-testid="engineering-p32-swap36" disabled={!outGear || outGear.teeth === 36} onClick={() => outGear && apply(swapGear(asm, outGear.id, 36))}>Swap output gear → 36</button>
          <button className="chip" data-testid="engineering-p32-idler" disabled={!pinion} onClick={() => pinion && apply(addIdler(asm, pinion.id))}>Add an idler</button>
          <button className="chip" data-testid="engineering-p32-undo" onClick={undo} disabled={!history.length}>Undo</button>
          <button className="chip" data-testid="engineering-p32-reset" onClick={reset}>Reset</button>
        </div>
      </div>

      <div role="status" aria-live="polite" data-testid="engineering-p32-message" className={`mb-msg ${msg?.kind ?? ''}`}>{msg?.text ?? (an.problems.length ? `Problem: ${an.problems[0].message}` : '')}</div>

      <table className="tsim-table mb-table" data-testid="engineering-p32-table" aria-label="Each shaft">
        <thead><tr><th scope="col">Shaft</th><th scope="col">Parts</th><th scope="col">Direction</th><th scope="col">Speed (rpm)</th><th scope="col">Torque, ideal (N·m)</th><th scope="col">Power, ideal (W)</th><th scope="col">Work per drive turn, ideal (J)</th><th scope="col" className="mb-loss">Torque with losses (N·m)</th><th scope="col" className="mb-loss">Power with losses (W)</th></tr></thead>
        <tbody>
          {an.rows.length ? an.rows.map((r) => (
            <tr key={r.axle} className={`${trace && r.onPath ? 'on-path' : ''} ${selAxle === r.axle ? 'selected' : ''}`} data-testid={`engineering-p32-row-${asm.axles.findIndex((x) => x.id === r.axle) + 1}`}>
              <th scope="row">{r.name}{drive?.axle === r.axle ? ' (drive)' : ''}{drumAxle === r.axle ? ' (load)' : ''}</th>
              <td>{r.parts.join(', ')}</td><td>{r.dir}</td><td>{f(r.rpm)}</td><td>{f(r.torque)}</td><td>{f(r.power, 1)}</td><td>{f(r.workPerTurn)}</td>
              <td className="mb-loss">{f(r.torqueLoss)}</td><td className="mb-loss">{f(r.powerLoss, 1)}</td>
            </tr>)) : <tr><td colSpan={9}>{an.problems.length ? 'The machine has a problem (see above).' : 'No driven shafts yet: add a drive.'}</td></tr>}
        </tbody>
      </table>
      <p className="note">Ideal columns: power τω is the same at every shaft; a mesh reverses the direction and trades speed for torque by the tooth ratio; a belt keeps the direction. With losses: power × {eta} % for each mesh or belt between the drive and that shaft (assumption). Work per turn of the drive = τ × 2π.</p>

      <div data-testid="engineering-p32-load" className={`mb-load ${an.load.status}`}>
        <strong>Load: {an.load.status.replace('-', ' ')}.</strong> {an.load.text}
        {an.load.mass > 0 && an.load.drumRadius > 0 && <> Torque needed m g r = {an.load.mass} × {G} × {an.load.drumRadius / 1000} = {f(an.load.torqueNeeded, 3)} N·m (g = {G} m/s², assumed). {an.load.liftPower > 0 && <>Lifting power m g v = {f(an.load.liftPower, 1)} W; lifting it 1 m takes {f(an.load.mass * G, 1)} J of work.</>}</>}
      </div>

      {baseline && loadRow && (() => { const b = row(baseline.an.load.drumAxle, baseline.an); return b ? (
        <table className="tsim-table" data-testid="engineering-p32-compare" aria-label="Compare the load shaft">
          <caption>Load shaft now compared with {baseline.label}</caption>
          <thead><tr><th scope="col"></th><th scope="col">Direction</th><th scope="col">Speed (rpm)</th><th scope="col">Torque, ideal</th><th scope="col">Torque with losses</th><th scope="col">Power with losses (W)</th><th scope="col">Load</th></tr></thead>
          <tbody>
            <tr><th scope="row">Before</th><td>{b.dir}</td><td>{f(b.rpm)}</td><td>{f(b.torque)}</td><td>{f(b.torqueLoss)}</td><td>{f(b.powerLoss, 1)}</td><td>{baseline.an.load.status}</td></tr>
            <tr><th scope="row">Now</th><td>{loadRow.dir}</td><td>{f(loadRow.rpm)}</td><td>{f(loadRow.torque)}</td><td>{f(loadRow.torqueLoss)}</td><td>{f(loadRow.powerLoss, 1)}</td><td>{an.load.status}</td></tr>
          </tbody>
        </table>) : null; })()}

      {(an.levers.length > 0 || an.ramps.length > 0 || an.linkages.length > 0) && (
        <ul className="mb-other" aria-label="Other parts">
          {an.levers.map((l) => <li key={l.id}>{l.name}: mechanical advantage effort arm ÷ load arm = {f(l.ma)}; holding {asm.load?.mass ?? 10} kg on the load arm takes {f(l.effortN, 1)} N at the effort end (Archimedes <SourceLinks ids={[D.lever.source]} />).</li>)}
          {an.ramps.map((r) => <li key={r.id}>{r.name}: pushing {asm.load?.mass ?? 10} kg up the slope takes m g sin θ = {f(r.forceN, 1)} N (advantage {f(r.ma)}); over the whole slope that is {f(r.workJ, 2)} J, the same as lifting it {f(r.heightMm, 0)} mm straight up.</li>)}
          {an.linkages.map((k) => <li key={k.id}>{k.name}: the crank turns all the way round; the rocker swings {f(k.swingDeg, 0)}° ({f(k.minDeg, 0)}° to {f(k.maxDeg, 0)}°){k.driven ? `, ${f(k.swingsPerMin, 1)} times a minute` : ' (not driven)'}.</li>)}
        </ul>
      )}

      <details className="mb-build" open={entry === ''}>
        <summary>Build or change the machine</summary>
        <div className="mb-form" role="group" aria-label="Place">
          <label>x <input type="number" value={fx} min={-40} max={40} onChange={(e) => setFx(Math.round(Number(e.target.value)))} aria-label="Grid x" /></label>
          <label>y <input type="number" value={fy} min={-40} max={40} onChange={(e) => setFy(Math.round(Number(e.target.value)))} aria-label="Grid y" /></label>
          <button className="chip" data-testid="engineering-p32-add-axle" onClick={() => apply(addAxle(asm, fx, fy))}>Add a shaft here</button>
          <button className="chip" onClick={() => apply(addPart(asm, { kind: 'ramp', x: fx, y: fy, angle: 20, length: 120 }))}>Add a ramp here</button>
        </div>
        <div className="mb-form" role="group" aria-label="Add to the selected shaft">
          <label>Part <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} aria-label="Part kind"><option value="gear">gear</option><option value="pulley">pulley</option><option value="drum">wheel or drum</option><option value="lever">lever (free fulcrum)</option><option value="linkage">linkage (crank–rocker)</option></select></label>
          {kind === 'gear' && <><label>Teeth <select value={teeth} onChange={(e) => setTeeth(Number(e.target.value))} aria-label="Teeth">{TEETH.map((t) => <option key={t}>{t}</option>)}</select></label><label>Module <select value={module} onChange={(e) => setModule(Number(e.target.value))} aria-label="Module"><option value={1}>1 mm</option><option value={2}>2 mm</option></select></label></>}
          {(kind === 'pulley' || kind === 'drum') && <label>Radius <input type="number" min={6} max={60} value={radius} onChange={(e) => setRadius(Math.round(Number(e.target.value)))} aria-label="Radius in mm" /> mm</label>}
          {(kind === 'gear' || kind === 'pulley' || kind === 'drum') && <label>Plane <select value={layer} onChange={(e) => setLayer(Number(e.target.value))} aria-label="Plane">{Array.from({ length: LAYERS }, (_, i) => <option key={i} value={i}>{i === 0 ? 'front' : i === 1 ? 'middle' : 'back'}</option>)}</select></label>}
          <button className="chip" data-testid="engineering-p32-add-part" onClick={addOnShaft}>Add to selected shaft</button>
        </div>
        <div className="mb-form" role="group" aria-label="Snap a gear">
          <label>Direction <select value={dir} onChange={(e) => setDir(Number(e.target.value))} aria-label="Snap direction">{[0, 45, 90, 135, 180, 225, 270, 315].map((d) => <option key={d} value={d}>{d}°</option>)}</select></label>
          <button className="chip" data-testid="engineering-p32-snap" onClick={() => selGear ? apply(snapGear(asm, selGear.id, teeth, module, dir)) : setMsg({ kind: 'reject', text: 'Refused: select a gear to snap to.' })}>Snap a {teeth}-tooth gear to the selected gear</button>
          <button className="chip" onClick={() => selGear ? apply(placeGearMeshing(asm, selGear.id, fx, fy, teeth, module)) : setMsg({ kind: 'reject', text: 'Refused: select a gear to mesh with.' })}>Place it at (x, y) meshing with the selected gear</button>
        </div>
        <div className="mb-form" role="group" aria-label="Arrange the selection">
          {(['←', '→', '↑', '↓'] as const).map((k, i) => <button key={k} className="chip" aria-label={`Move selected shaft ${['left', 'right', 'up', 'down'][i]}`} onClick={() => selAxle ? apply(moveAxleBy(asm, selAxle, i)) : setMsg({ kind: 'reject', text: 'Refused: select a shaft.' })}>{k}</button>)}
          <button className="chip" onClick={() => sel ? apply(rotatePart(asm, sel)) : setMsg({ kind: 'reject', text: 'Refused: select a part.' })}>Rotate</button>
          <button className="chip" onClick={() => selAxle ? apply(toggleLock(asm, selAxle)) : setMsg({ kind: 'reject', text: 'Refused: select a shaft.' })}>Lock / unlock shaft</button>
          <button className="chip" data-testid="engineering-p32-remove" onClick={() => sel ? (apply(remove(asm, sel)) && setSel(null)) : setMsg({ kind: 'reject', text: 'Refused: select something to remove.' })}>Remove selected</button>
        </div>
        <div className="mb-form" role="group" aria-label="Belt">
          <label>Belt to <select value={beltTo} onChange={(e) => setBeltTo(e.target.value)} aria-label="Belt to pulley"><option value="">—</option>{pulleys.map((p) => <option key={p.id} value={p.id}>{partName(asm, p)}</option>)}</select></label>
          <button className="chip" onClick={() => sel && beltTo ? apply(addBelt(asm, sel, beltTo)) : setMsg({ kind: 'reject', text: 'Refused: select a pulley, then choose the other pulley.' })}>Join the selected pulley with a belt</button>
        </div>
        <div className="mb-form" role="group" aria-label="Drive">
          <label>Drive <select value={dType} onChange={(e) => setDType(e.target.value as 'motor' | 'crank')} aria-label="Drive type"><option value="motor">motor</option><option value="crank">hand crank</option></select></label>
          <label>rpm <input type="number" min={1} max={3000} value={dRpm} onChange={(e) => setDRpm(Number(e.target.value))} aria-label="Drive speed in rpm" /></label>
          <label>N·m <input type="number" min={0.1} max={500} step={0.1} value={dTq} onChange={(e) => setDTq(Number(e.target.value))} aria-label="Drive torque in newton metres" /></label>
          <label>Turning <select value={dDir} onChange={(e) => setDDir(Number(e.target.value) as 1 | -1)} aria-label="Drive direction"><option value={1}>clockwise</option><option value={-1}>anticlockwise</option></select></label>
          <button className="chip" data-testid="engineering-p32-drive" onClick={() => selAxle ? apply(setDrive(asm, { axle: selAxle, type: dType, rpm: dRpm, torque: dTq, dir: dDir })) : setMsg({ kind: 'reject', text: 'Refused: select a shaft for the drive.' })}>Add a drive to the selected shaft</button>
          <button className="chip" onClick={() => apply(removeDrive(asm))} disabled={!drive}>Remove the drive</button>
        </div>
        <div className="mb-form" role="group" aria-label="Load">
          <label>Mass <input type="number" min={0} max={1000} value={mass} onChange={(e) => setMass(Number(e.target.value))} aria-label="Load mass in kg" /> kg</label>
          <button className="chip" onClick={() => sel ? apply(setLoad(asm, sel, mass)) : setMsg({ kind: 'reject', text: 'Refused: select a drum.' })}>Hang it on the selected drum</button>
        </div>
      </details>

      <div className="chip-row" role="group" aria-label="Try an impossible connection">
        <button className="chip" data-testid="engineering-p32-try-gap" onClick={tryGap}>Try: gears whose pitch circles don't touch</button>
        <button className="chip" data-testid="engineering-p32-try-module" onClick={tryModule}>Try: mismatched module</button>
        <button className="chip" data-testid="engineering-p32-try-drive" onClick={trySecondDrive}>Try: a second drive on the train</button>
        <button className="chip" data-testid="engineering-p32-try-ring" onClick={tryRing}>Try: a ring of three gears</button>
      </div>

      <details className="mb-build">
        <summary>Assembly description (reusable)</summary>
        <p className="note">Short form (also in the address as <code>asm=</code>): <code data-testid="engineering-p32-asm">{asmStr || '(empty)'}</code></p>
        <label className="mb-field">Paste a description (JSON or short form) <textarea rows={4} value={desc} onChange={(e) => setDesc(e.target.value)} aria-label="Assembly description" data-testid="engineering-p32-description" /></label>
        <div className="chip-row">
          <button className="chip" onClick={() => setDesc(JSON.stringify(asm, null, 1))}>Show this machine as JSON</button>
          <button className="chip" data-testid="engineering-p32-rebuild" onClick={() => { const r = parseDescription(desc); if (!r.ok) setMsg({ kind: 'reject', text: `Refused: ${r.reason}` }); else apply({ ok: true, asm: r.asm, note: 'Rebuilt from the description.' }); }}>Rebuild from the description</button>
        </div>
      </details>

      <p className="note mb-links">
        Connect: <a href="#/engineering/systems">Put machines into a system →</a> · <a href="#/engineering/machines?tab=control">Feedback and governors →</a> · <a href="#/engineering/machines?tab=engines">Where the drive's energy comes from →</a> · <a href="#/engineering/machines">Circuits →</a> · <a href="#/sim/game-of-life?p=engineering">Game of Life experiment</a> (a separate pattern demonstration, not a model of this machine)
      </p>
    </section>
  );
}

function parseOk(s: string) { return parseDescription(s).ok || s === ''; }
function moveAxleBy(a: Assembly, id: string, i: number) {
  const [dx, dy] = ([[-1, 0], [1, 0], [0, 1], [0, -1]] as const)[i];
  return moveAxle(a, id, dx, dy);
}
