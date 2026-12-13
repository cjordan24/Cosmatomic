/**
 * geostrophic-wind: a parcel between straight isobars, accelerated by the pressure-gradient force and turned by the
 * Coriolis effect (exact solution, geostrophic.ts). The view follows the parcel; isobars are drawn relative to it.
 * Clock: one real second at speed 1 = 1/10 of the inertial period.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import {
  geostrophicSpeed, coriolisParam, inertialPeriod, stepParcel, pgfVector, coriolisVector, angleToIsobars,
  crossIsobarAngle, balancedVelocity, RHO_SEA_LEVEL, RHO_5500M, type Parcel,
} from './geostrophic';

const spec = SPECS.find((s) => s.slug === 'geostrophic-wind')!;
const TRAIL = 600;
const W = 720, H = 405;
const fmt = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');

function Arrow({ x, y, dx, dy, color, label, show }: { x: number; y: number; dx: number; dy: number; color: string; label: string; show: boolean }) {
  const len = Math.hypot(dx, dy);
  if (len < 2) return null;
  const ux = dx / len, uy = dy / len, hx = x + dx, hy = y + dy, s = 8;
  const p1 = `${hx - ux * s - uy * s * 0.5},${hy - uy * s + ux * s * 0.5}`, p2 = `${hx - ux * s + uy * s * 0.5},${hy - uy * s - ux * s * 0.5}`;
  return (
    <g>
      <line x1={x} y1={y} x2={hx} y2={hy} stroke={color} strokeWidth={2.5} />
      <polygon points={`${hx},${hy} ${p1} ${p2}`} fill={color} />
      {show && <text x={hx + ux * 10} y={hy + uy * 10 + 4} fill={color} fontSize={12} textAnchor="middle">{label}</text>}
    </g>
  );
}

export default function GeostrophicView() {
  const [dpHpa, setDp] = useState(4);
  const [spacingKm, setSpacing] = useState(250);
  const [latAbs, setLatAbs] = useState(45);
  const [hemi, setHemi] = useState<'N' | 'S'>('N');
  const [rho, setRho] = useState(Number(RHO_SEA_LEVEL.toFixed(3)));
  const [kE5, setK] = useState(0);
  const [labels, setLabels] = useState(true);

  const lat = hemi === 'N' ? latAbs : -latAbs;
  const f = coriolisParam(lat);
  const k = kE5 * 1e-5;
  const dp = dpHpa * 100, dn = spacingKm * 1e3;
  const [gx, gy] = pgfVector(dp, dn, rho);
  const T = inertialPeriod(lat);
  const Vg = geostrophicSpeed(dp, dn, rho, lat);

  const parcel = useRef<Parcel>({ x: 0, y: 0, u: 0, v: 0 });
  const trail = useRef<[number, number][]>([[0, 0]]);
  const [, bump] = useState(0);
  const restart = () => { parcel.current = { x: 0, y: 0, u: 0, v: 0 }; trail.current = [[0, 0]]; bump((b) => b + 1); };

  const rate = T / 10;
  const clock = useSimClock({
    rate, dt: rate / 60,
    onStep: (dt) => {
      parcel.current = stepParcel(parcel.current, gx, gy, f, k, dt);
      trail.current.push([parcel.current.x, parcel.current.y]);
      if (trail.current.length > TRAIL) trail.current.splice(0, trail.current.length - TRAIL);
    },
  });
  const resetAll = () => { clock.reset(); restart(); };
  const changeAndReset = <V,>(set: (v: V) => void) => (v: V) => { set(v); resetAll(); };

  const p = parcel.current;
  const speed = Math.hypot(p.u, p.v);
  const [ub, vb] = balancedVelocity(gx, gy, f, k);
  const angle = angleToIsobars(p.u, p.v);

  // view: metres → pixels; the vertical span covers the inertial excursion 2·Vg/|f| (or a few isobar spacings)
  const span = Math.max((4 * Vg) / Math.abs(f), 3 * dn);
  const sc = H / span;
  const cx = W / 2, cy = H / 2;
  const toPx = (x: number, y: number): [number, number] => [cx + (x - p.x) * sc, cy - (y - p.y) * sc];

  // isobars at multiples of the spacing; pressure falls northward (+y)
  const iso: { y: number; n: number }[] = [];
  const nLo = Math.floor((p.y - span / 2) / dn) - 1, nHi = Math.ceil((p.y + span / 2) / dn) + 1;
  for (let n = nLo; n <= nHi; n++) iso.push({ y: toPx(0, n * dn)[1], n });

  const trailPts = trail.current.map(([x, y]) => toPx(x, y).join(',')).join(' ');
  // force arrows scaled to the pressure-gradient acceleration
  const aScale = 60 / Math.hypot(gx, gy);
  const [cxA, cyA] = coriolisVector(p.u, p.v, f);
  const vScale = 60 / Math.max(Vg, 1e-9);

  const lowSide = hemi === 'N' ? 'left' : 'right';
  const state = speed < 0.05 * Vg ? 'nearly at rest, accelerating toward low pressure'
    : Math.abs(angle) < 3 ? `blowing almost parallel to the isobars at ${fmt(speed)} m/s with low pressure on its ${lowSide}`
    : `moving at ${fmt(speed)} m/s, ${fmt(Math.abs(angle))}° ${angle > 0 ? 'toward low' : 'toward high'} pressure from the isobars`;
  const aria = `Air parcel at ${fmt(Math.abs(lat), 0)}° ${hemi === 'N' ? 'north' : 'south'}: ${state}. Low pressure is at the top of the picture. Geostrophic speed ${fmt(Vg)} m/s.`;

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'dp', label: 'Pressure step between isobars Δp', min: 1, max: 10, step: 0.5, value: dpHpa, unit: 'hPa', onChange: changeAndReset(setDp) },
    { kind: 'slider', id: 'dn', label: 'Isobar spacing Δn', min: 50, max: 1000, step: 10, value: spacingKm, unit: 'km', hint: 'Closer isobars → stronger gradient → stronger wind.', onChange: changeAndReset(setSpacing) },
    { kind: 'slider', id: 'lat', label: 'Latitude |φ|', min: 5, max: 85, step: 1, value: latAbs, unit: '°', onChange: changeAndReset(setLatAbs) },
    { kind: 'select', id: 'hemi', label: 'Hemisphere', value: hemi, options: [{ value: 'N', label: 'Northern' }, { value: 'S', label: 'Southern' }], onChange: (v) => changeAndReset(setHemi)(v as 'N' | 'S') },
    { kind: 'slider', id: 'rho', label: 'Air density ρ', min: 0.3, max: 1.4, step: 0.005, value: rho, unit: 'kg/m³', hint: 'Thinner air aloft → faster wind for the same gradient.', onChange: changeAndReset(setRho) },
    { kind: 'slider', id: 'k', label: 'Friction k', min: 0, max: 15, step: 0.5, value: kE5, unit: '×10⁻⁵ s⁻¹', hint: '0 = free atmosphere. Simple linear drag standing in for the surface.', onChange: changeAndReset(setK) },
  ];

  const presets: Preset[] = [
    { id: 'aloft', label: 'Free atmosphere, ~5.5 km', description: `No friction; USSA 1976 density at 5.5 km (${RHO_5500M.toFixed(3)} kg/m³)`, apply: () => { setK(0); setRho(Number(RHO_5500M.toFixed(3))); resetAll(); } },
    { id: 'surface', label: 'Near the surface', description: 'Sea-level density and friction: the wind crosses the isobars toward low pressure', apply: () => { setK(5); setRho(Number(RHO_SEA_LEVEL.toFixed(3))); resetAll(); } },
    { id: 'south', label: 'Southern Hemisphere', description: 'Same gradient, deflection to the left', apply: () => { setHemi('S'); resetAll(); } },
    { id: 'tight', label: 'Tight isobars', description: 'Halve the spacing: the wind doubles', apply: () => { setSpacing(Math.max(50, Math.round(spacingKm / 2))); resetAll(); } },
  ];

  const readouts: Readout[] = [
    { label: 'Coriolis parameter f', value: f.toExponential(3), unit: 's⁻¹' },
    { label: 'Geostrophic speed |∇p|/(ρ|f|)', value: fmt(Vg), unit: 'm/s' },
    { label: 'Parcel speed', value: fmt(speed), unit: 'm/s' },
    { label: 'Angle to isobars', value: fmt(angle), unit: '°', hint: 'Positive = toward low pressure' },
    { label: 'Steady state (with friction)', value: `${fmt(Math.hypot(ub, vb))} m/s at ${fmt(crossIsobarAngle(f, k))}°`, hint: 'atan(k/|f|) toward low pressure' },
    { label: 'Inertial period 2π/|f|', value: fmt(T / 3600, 2), unit: 'h' },
    { label: 'Elapsed', value: fmt(clock.t / 3600, 2), unit: 'h' },
  ];

  const annotations = [
    'The pressure-gradient force (orange) always points straight toward low pressure; the Coriolis effect (blue) acts at right angles to the motion.',
    kE5 === 0
      ? `Without friction the parcel overshoots and oscillates about the geostrophic wind, then on average blows along the isobars with low pressure on its ${lowSide}.`
      : 'With friction the forces settle into a three-way balance and the wind crosses the isobars toward low pressure, slower than geostrophic.',
    'Educational demonstration, not a forecast.',
  ];

  const [px, py] = toPx(p.x, p.y);
  return (
    <SimShell spec={spec} clock={clock} onReset={restart} controls={controls} readouts={readouts} presets={presets}
      labels={{ value: labels, onChange: setLabels }} annotations={annotations}>
      <div className="sim-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
          {iso.map(({ y, n }) => (
            <g key={n}>
              <line x1={0} x2={W} y1={y} y2={y} stroke="var(--text-dim)" strokeOpacity={0.6} strokeWidth={1} />
              {labels && <text x={6} y={y - 4} fill="var(--text-dim)" fontSize={11}>{n === 0 ? 'p₀' : `p₀ ${n > 0 ? '−' : '+'} ${fmt(Math.abs(n) * dpHpa, 1)} hPa`}</text>}
            </g>
          ))}
          {labels && <text x={W - 8} y={18} fill="var(--text-dim)" fontSize={13} textAnchor="end">LOW pressure ↑</text>}
          {labels && <text x={W - 8} y={H - 8} fill="var(--text-dim)" fontSize={13} textAnchor="end">HIGH pressure ↓</text>}
          <polyline points={trailPts} fill="none" stroke="var(--accent)" strokeOpacity={0.55} strokeWidth={1.5} />
          <Arrow x={px} y={py} dx={gx * aScale} dy={-gy * aScale} color="#f0a040" label="pressure gradient" show={labels} />
          <Arrow x={px} y={py} dx={cxA * aScale} dy={-cyA * aScale} color="#5aa8ff" label="Coriolis" show={labels} />
          {k > 0 && <Arrow x={px} y={py} dx={-k * p.u * aScale} dy={k * p.v * aScale} color="#c080ff" label="friction" show={labels} />}
          <Arrow x={px} y={py} dx={p.u * vScale} dy={-p.v * vScale} color="var(--accent)" label="wind" show={labels} />
          <circle cx={px} cy={py} r={5} fill="var(--text)" />
          {labels && <text x={8} y={H - 8} fill="var(--text-dim)" fontSize={11}>View follows the parcel · {hemi === 'N' ? 'Northern' : 'Southern'} Hemisphere, {latAbs}° · north is up</text>}
        </svg>
      </div>
      <p className="note">
        Related: the Coriolis turntable and convection at <a href="#/meteorology/motion?tab=coriolis">Meteorology → Motion</a>.
      </p>
    </SimShell>
  );
}
