/**
 * spacetime-diagram view: SVG Minkowski diagram (c = 1, x in light-seconds, t in seconds, range ±5).
 * Events A, B, C are placed by clicking/dragging or with the arrow keys; all numbers come from spacetimeModel.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { boost, gamma, interval, orderFlips, primedTicks, properTime, separation, type Event } from './spacetimeModel';

const spec = SPECS.find((s) => s.slug === 'spacetime-diagram')!;
const SIZE = 340, MID = SIZE / 2, K = 32, LIM = 5; // 32 px per unit, ±5 units
const px = (e: { t: number; x: number }) => [MID + e.x * K, MID - e.t * K] as const;
type Name = 'A' | 'B' | 'C';
type Evs = Record<Name, Event>;
const COLORS: Record<Name, string> = { A: 'var(--accent)', B: 'var(--warn)', C: '#c49cff' };
const f2 = (v: number) => (Math.abs(v) < 5e-3 ? '0.00' : v.toFixed(2));
const clampU = (v: number) => Math.max(-LIM, Math.min(LIM, Math.round(v * 10) / 10));

/** Phase 32 entries (`?do=`): each opens the diagram in the state its concept action describes */
type Start = { beta: number; ev: Evs; pair: 'AB' | 'BC' | 'AC' };
const STARTS: Record<string, Start> = {
  sim: { beta: 0.5, ev: { A: { t: 0, x: -2 }, B: { t: 0, x: 2 }, C: { t: 3, x: 0 } }, pair: 'AB' },
  cause: { beta: 0.6, ev: { A: { t: -2, x: -1 }, B: { t: 2, x: 1 }, C: { t: 0, x: 3 } }, pair: 'AB' },
  light: { beta: 0.3, ev: { A: { t: -2, x: -2 }, B: { t: 2, x: 2 }, C: { t: 0, x: -3 } }, pair: 'AB' },
  // light-cone entry: C starts inside A's future cone; drag it across the cone edge to change the classification
  cone: { beta: 0, ev: { A: { t: 0, x: 0 }, B: { t: 3, x: 4 }, C: { t: 3, x: 1 } }, pair: 'AC' },
};

export default function SpacetimeView() {
  const sq = useSimQuery();
  const start = STARTS[sq.str('do', 'sim', Object.keys(STARTS))];
  const [beta, setBeta] = useState(() => sq.num('beta', start.beta, -0.9, 0.9));
  const [ev, setEv] = useState<Evs>(start.ev);
  const [active, setActive] = useState<Name>(start.pair === 'AC' ? 'C' : 'A');
  const [pair, setPair] = useState<'AB' | 'BC' | 'AC'>(start.pair);
  useEffect(() => { sq.write({ beta: Math.round(beta * 100) / 100 }, { beta: start.beta }); }, [beta]); // eslint-disable-line react-hooks/exhaustive-deps
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef<Name | null>(null);

  const toUnits = (clientX: number, clientY: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r || !r.width) return null;
    const sx = ((clientX - r.left) / r.width) * SIZE, sy = ((clientY - r.top) / r.height) * SIZE;
    return { t: clampU((MID - sy) / K), x: clampU((sx - MID) / K) };
  };
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    const u = toUnits(e.clientX, e.clientY);
    if (!u) return;
    // pressing on an existing event selects it; pressing elsewhere moves the selected event there
    const hit = (['A', 'B', 'C'] as Name[]).find((n) => Math.hypot(ev[n].t - u.t, ev[n].x - u.x) < 0.35);
    const name = hit ?? active;
    setActive(name); dragging.current = name;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!hit) setEv((o) => ({ ...o, [name]: u }));
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => { const n = dragging.current, u = n && toUnits(e.clientX, e.clientY); if (n && u) setEv((o) => ({ ...o, [n]: u })); };
  const onUp = () => { dragging.current = null; };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const d: Record<string, [number, number]> = { ArrowUp: [0.1, 0], ArrowDown: [-0.1, 0], ArrowLeft: [0, -0.1], ArrowRight: [0, 0.1] };
    if (e.key in d) { e.preventDefault(); const [dt, dx] = d[e.key]; setEv((o) => ({ ...o, [active]: { t: clampU(o[active].t + dt), x: clampU(o[active].x + dx) } })); }
    else if (['a', 'b', 'c'].includes(e.key.toLowerCase())) setActive(e.key.toUpperCase() as Name);
  };

  const [n1, n2] = pair.split('') as [Name, Name];
  const p = ev[n1], q = ev[n2];
  const sep = separation(p, q), s2 = interval(p, q), tau = properTime(p, q), flips = orderFlips(p, q, beta), g = gamma(beta);
  const pp = boost(p, beta), qp = boost(q, beta);

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'beta', label: 'Moving frame velocity β', min: -0.9, max: 0.9, step: 0.01, value: beta, unit: 'c', onChange: setBeta },
    { kind: 'select', id: 'active', label: 'Event moved by click, drag or arrow keys', value: active, options: (['A', 'B', 'C'] as Name[]).map((n) => ({ value: n, label: `Event ${n}` })), onChange: (v) => setActive(v as Name) },
    { kind: 'select', id: 'pair', label: 'Pair to compare', value: pair, options: [{ value: 'AB', label: 'A and B' }, { value: 'BC', label: 'B and C' }, { value: 'AC', label: 'A and C' }], onChange: (v) => setPair(v as 'AB' | 'BC' | 'AC') },
  ];
  const set = (b: number, e: Evs, pr: 'AB' | 'BC' | 'AC') => { setBeta(b); setEv(e); setPair(pr); };
  const presets: Preset[] = [
    { id: 'sim', label: 'Simultaneous here, not there', description: 'A and B share t = 0 in the diagram frame', apply: () => set(0.5, { A: { t: 0, x: -2 }, B: { t: 0, x: 2 }, C: { t: 3, x: 0 } }, 'AB') },
    { id: 'cause', label: 'Cause and effect (timelike)', apply: () => set(0.6, { A: { t: -2, x: -1 }, B: { t: 2, x: 1 }, C: { t: 0, x: 3 } }, 'AB') },
    { id: 'light', label: 'Light signal', description: 'B lies on A’s light cone', apply: () => set(0.3, { A: { t: -2, x: -2 }, B: { t: 2, x: 2 }, C: { t: 0, x: -3 } }, 'AB') },
  ];
  const coord = (e: Event) => `t = ${f2(e.t)} s, x = ${f2(e.x)} ls`;
  const coordP = (e: Event) => `t′ = ${f2(e.t)} s, x′ = ${f2(e.x)} ls`;
  const readouts: Readout[] = [
    { label: `Separation of ${n1} and ${n2}`, value: sep },
    { label: 'Interval s² = Δt² − Δx²', value: f2(s2), unit: 's²' },
    { label: 'Proper time √s²', value: tau === null ? 'not defined (spacelike)' : f2(tau), unit: tau === null ? undefined : 's' },
    { label: 'Lorentz factor γ', value: g.toFixed(3) },
    { label: `${n1} (diagram frame)`, value: coord(p) }, { label: `${n2} (diagram frame)`, value: coord(q) },
    { label: `${n1} (moving frame)`, value: coordP(pp) }, { label: `${n2} (moving frame)`, value: coordP(qp) },
    { label: 'Time order flips between frames?', value: flips ? `yes: ${n1} before ${n2} in one frame, after in the other` : 'no' },
  ];

  const line = (a: { t: number; x: number }, b: { t: number; x: number }) => { const [x1, y1] = px(a), [x2, y2] = px(b); return { x1, y1, x2, y2 }; };
  const L = 8; // long enough to leave the ±5 box
  const ticks = Array.from({ length: 13 }, (_, i) => i - 6).filter((k) => k !== 0).map((k) => primedTicks(beta, k));
  const aria = `Spacetime diagram, moving frame at β = ${beta.toFixed(2)}. Event ${n1} at ${coord(p)}, event ${n2} at ${coord(q)}; they are ${sep}-separated, s² = ${f2(s2)}${flips ? '; their time order is reversed in the moving frame' : ''}.`;

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Grey axes: the diagram frame (x in light-seconds, t in seconds). Coloured tilted axes: the moving frame (x′, t′), with ticks at whole units.',
        'Diagonal yellow lines: the light cone (|Δx| = |Δt|) through the first event of the selected pair.',
        'Dashed lines through the pair: events the moving observer calls simultaneous with each (constant t′).',
        'Press on an event to select and drag it, or click empty space to move the selected event there; with the diagram focused, arrow keys move it in steps of 0.1 and A/B/C pick an event.',
      ]}>
      <svg ref={svgRef} viewBox={`0 0 ${SIZE} ${SIZE}`} className="sim-canvas" style={{ width: '100%', maxWidth: 480, aspectRatio: '1 / 1', touchAction: 'none', cursor: 'crosshair' }}
        role="img" aria-label={aria} tabIndex={0} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}>
        <defs><clipPath id="st-clip"><rect x={MID - LIM * K} y={MID - LIM * K} width={2 * LIM * K} height={2 * LIM * K} /></clipPath></defs>
        <g clipPath="url(#st-clip)">
          {Array.from({ length: 11 }, (_, i) => i - 5).map((k) => <g key={k} stroke="var(--line)"><line {...line({ t: -L, x: k }, { t: L, x: k })} /><line {...line({ t: k, x: -L }, { t: k, x: L })} /></g>)}
          <line {...line({ t: -L, x: 0 }, { t: L, x: 0 })} stroke="var(--text-dim)" strokeWidth={1.5} />
          <line {...line({ t: 0, x: -L }, { t: 0, x: L })} stroke="var(--text-dim)" strokeWidth={1.5} />
          <line {...line({ t: p.t - L, x: p.x - L }, { t: p.t + L, x: p.x + L })} stroke="#f5c76b" strokeWidth={1} />
          <line {...line({ t: p.t - L, x: p.x + L }, { t: p.t + L, x: p.x - L })} stroke="#f5c76b" strokeWidth={1} />
          <line {...line({ t: -L, x: -beta * L }, { t: L, x: beta * L })} stroke="var(--accent)" strokeWidth={1.5} />
          <line {...line({ t: -beta * L, x: -L }, { t: beta * L, x: L })} stroke="var(--accent)" strokeWidth={1.5} />
          {ticks.map(({ tAxis, xAxis }, i) => { const [a, b] = px(tAxis), [c, d] = px(xAxis); return <g key={i} fill="var(--accent)"><circle cx={a} cy={b} r={2.2} /><circle cx={c} cy={d} r={2.2} /></g>; })}
          {[p, q].map((e, i) => <line key={i} {...line({ t: e.t - beta * L, x: e.x - L }, { t: e.t + beta * L, x: e.x + L })} stroke="var(--text-dim)" strokeDasharray="4 3" />)}
          {(['A', 'B', 'C'] as Name[]).map((n) => { const [x, y] = px(ev[n]); return (
            <g key={n}><circle cx={x} cy={y} r={n === active ? 7 : 5} fill={COLORS[n]} stroke={n === active ? 'var(--text)' : 'none'} strokeWidth={1.5} />
              <text x={x + 8} y={y - 6} style={{ fill: COLORS[n], fontSize: 13 }}>{n}</text></g>); })}
        </g>
        <text x={MID + 4} y={14} style={{ fill: 'var(--text-dim)', fontSize: 11 }}>t (s)</text>
        <text x={SIZE - 4} y={MID - 4} textAnchor="end" style={{ fill: 'var(--text-dim)', fontSize: 11 }}>x (ls)</text>
        <text x={MID + beta * 4.6 * K + 4} y={MID - 4.6 * K + 10} style={{ fill: 'var(--accent)', fontSize: 11 }}>t′</text>
        <text x={MID + 4.6 * K} y={MID - beta * 4.6 * K - 6} textAnchor="end" style={{ fill: 'var(--accent)', fontSize: 11 }}>x′</text>
      </svg>
    </SimShell>
  );
}
