/**
 * bernoulli: (1) ideal flow through a pipe that narrows and changes height (continuity + Bernoulli),
 * with tracer dots moving at the section speeds; (2) Archimedes' principle for a block in a fluid.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { bernoulliP2, continuityV2, floatState, G_STANDARD } from './bernoulliModel';

const spec = SPECS.find((s) => s.slug === 'bernoulli')!;
type Tab = 'pipe' | 'buoyancy';
const W = 640, H = 300;

export default function BernoulliView() {
  const [tab, setTab] = useState<Tab>('pipe');
  const [labels, setLabels] = useState(true);
  // pipe
  const [A1, setA1] = useState(20); // cm²
  const [A2, setA2] = useState(8); // cm²
  const [v1, setV1] = useState(1.5); // m/s
  const [p1, setP1] = useState(150); // kPa
  const [dh, setDh] = useState(0); // m, h2 − h1
  const [rho, setRho] = useState(1000);
  // buoyancy
  const [rhoObj, setRhoObj] = useState(600);
  const [rhoFluid, setRhoFluid] = useState(1000);
  const [vol, setVol] = useState(2); // L

  const phase = useRef(0);
  const clock = useSimClock({ dt: 1 / 60, onStep: (dt) => { phase.current = (phase.current + dt) % 1000; } });

  const v2 = continuityV2(A1, v1, A2);
  const p2 = bernoulliP2(p1 * 1000, v1, 0, v2, dh, rho) / 1000;
  const fl = floatState(rhoObj, rhoFluid, vol / 1000);

  const controls: ControlDef[] = [
    { kind: 'select', id: 'tab', label: 'Demonstration', value: tab, onChange: (v) => setTab(v as Tab), options: [{ value: 'pipe', label: 'Pipe flow (Bernoulli)' }, { value: 'buoyancy', label: 'Buoyancy (Archimedes)' }] },
  ];
  if (tab === 'pipe') {
    controls.push(
      { kind: 'slider', id: 'A1', label: 'Inlet area A₁', min: 2, max: 40, step: 1, value: A1, unit: 'cm²', onChange: setA1 },
      { kind: 'slider', id: 'A2', label: 'Throat area A₂', min: 2, max: 40, step: 1, value: A2, unit: 'cm²', onChange: setA2 },
      { kind: 'slider', id: 'v1', label: 'Inlet speed v₁', min: 0, max: 5, step: 0.1, value: v1, unit: 'm/s', onChange: setV1 },
      { kind: 'slider', id: 'p1', label: 'Inlet pressure p₁', min: 50, max: 300, step: 5, value: p1, unit: 'kPa (absolute)', onChange: setP1 },
      { kind: 'slider', id: 'dh', label: 'Height change h₂ − h₁', min: -5, max: 5, step: 0.1, value: dh, unit: 'm', onChange: setDh },
      { kind: 'slider', id: 'rho', label: 'Fluid density ρ', min: 500, max: 1500, step: 10, value: rho, unit: 'kg/m³', onChange: setRho },
    );
  } else {
    controls.push(
      { kind: 'slider', id: 'ro', label: 'Object density', min: 100, max: 3000, step: 10, value: rhoObj, unit: 'kg/m³', onChange: setRhoObj },
      { kind: 'slider', id: 'rf', label: 'Fluid density', min: 500, max: 1500, step: 10, value: rhoFluid, unit: 'kg/m³', onChange: setRhoFluid },
      { kind: 'slider', id: 'vol', label: 'Object volume', min: 0.5, max: 10, step: 0.5, value: vol, unit: 'L', onChange: setVol },
    );
  }

  const presets: Preset[] = tab === 'pipe'
    ? [
        { id: 'venturi', label: 'Venturi (level)', description: 'Narrow throat, same height', apply: () => { setA1(20); setA2(8); setV1(1.5); setDh(0); } },
        { id: 'uphill', label: 'Uniform pipe going up', description: 'Same area: same speed; pressure falls by ρgΔh', apply: () => { setA1(10); setA2(10); setV1(1); setDh(3); } },
      ]
    : [
        { id: 'half', label: 'Floats half-submerged', apply: () => { setRhoObj(500); setRhoFluid(1000); } },
        { id: 'sink', label: 'Denser than the fluid', apply: () => { setRhoObj(2000); setRhoFluid(1000); } },
        { id: 'neutral', label: 'Neutrally buoyant', apply: () => { setRhoObj(1000); setRhoFluid(1000); } },
      ];

  let readouts: Readout[];
  let aria: string;
  let body;
  if (tab === 'pipe') {
    const invalid = p2 < 0;
    readouts = [
      { label: 'Throat speed v₂ = A₁v₁/A₂', value: v2.toFixed(2), unit: 'm/s' },
      { label: 'Throat pressure p₂', value: invalid ? 'negative — model invalid' : p2.toFixed(2), unit: invalid ? undefined : 'kPa', hint: 'A real liquid would cavitate before this; the ideal model no longer applies.' },
      { label: 'Δp = p₁ − p₂', value: (p1 - p2).toFixed(2), unit: 'kPa' },
      { label: 'Dynamic pressure ½ρv₂²', value: (0.5 * rho * v2 * v2 / 1000).toFixed(2), unit: 'kPa' },
      { label: 'Volume flow Q = A₁v₁', value: (A1 * 1e-4 * v1 * 1000).toFixed(3), unit: 'L/s' },
    ];
    aria = `Pipe narrowing from ${A1} to ${A2} cm² and rising ${dh.toFixed(1)} m: speed goes from ${v1.toFixed(1)} to ${v2.toFixed(1)} m/s and pressure from ${p1.toFixed(0)} to ${p2.toFixed(0)} kPa.`;
    // geometry: left section x 40–260, transition 260–360, right 360–600; diameter ∝ √A
    const d1 = 12 * Math.sqrt(A1), d2 = 12 * Math.sqrt(A2);
    const y1 = 200, y2 = 200 - dh * 14;
    const yC = (x: number) => (x < 260 ? y1 : x > 360 ? y2 : y1 + ((x - 260) / 100) * (y2 - y1));
    const dC = (x: number) => (x < 260 ? d1 : x > 360 ? d2 : d1 + ((x - 260) / 100) * (d2 - d1));
    const xs = Array.from({ length: 57 }, (_, i) => 40 + i * 10);
    const topPath = xs.map((x, i) => `${i ? 'L' : 'M'}${x},${yC(x) - dC(x) / 2}`).join(' ');
    const botPath = xs.map((x, i) => `${i ? 'L' : 'M'}${x},${yC(x) + dC(x) / 2}`).join(' ');
    // tracers: advance by local speed; display scale 40 px per (m/s)
    const tracers: { x: number; y: number }[] = [];
    const nT = 18;
    for (let k = 0; k < nT; k++) {
      // position by integrating dx/dt = v(x)·scale with v ∝ 1/A(x) ∝ 1/d²; use transit-time parametrisation
      const s = ((phase.current * Math.max(v1, 0.05) * 40) / 560 + k / nT) % 1; // fraction of travel "in inlet-equivalent distance"
      // map inlet-equivalent distance to x: each px at diameter d counts (d/d1)² inlet px
      let target = s * xs.reduce((a, x) => a + 10 * (dC(x) / d1) ** 2, 0), x = 40;
      while (target > 0 && x < 600) { target -= (dC(x) / d1) ** 2; x += 1; }
      tracers.push({ x, y: yC(x) + ((k % 3) - 1) * dC(x) * 0.25 });
    }
    const gauge = (x: number, pk: number, label: string) => {
      const hh = (Math.max(Math.min(pk, 300), 0) / 300) * 140; // column height ∝ pressure, full scale 300 kPa
      const yb = yC(x) - dC(x) / 2;
      return (
        <g>
          <rect x={x - 5} y={yb - 140} width={10} height={140} fill="none" stroke="var(--line)" />
          <rect x={x - 5} y={yb - hh} width={10} height={hh} fill="var(--accent)" opacity={0.5} />
          {labels && <text x={x + 10} y={yb - 120} fontSize={11} fill="var(--text)">{label}</text>}
        </g>
      );
    };
    body = (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
        <path d={topPath} stroke="var(--text-dim)" fill="none" strokeWidth={2} />
        <path d={botPath} stroke="var(--text-dim)" fill="none" strokeWidth={2} />
        {tracers.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={3} fill="var(--accent)" />)}
        {gauge(150, p1, `p₁ ${p1.toFixed(0)} kPa`)}
        {gauge(480, p2, invalid ? 'p₂ < 0 (invalid)' : `p₂ ${p2.toFixed(0)} kPa`)}
        {labels && <>
          <text x={60} y={y1 + d1 / 2 + 18} fontSize={11} fill="var(--text-dim)">{`v₁ = ${v1.toFixed(2)} m/s`}</text>
          <text x={400} y={y2 + d2 / 2 + 18} fontSize={11} fill="var(--text-dim)">{`v₂ = ${v2.toFixed(2)} m/s`}</text>
        </>}
      </svg>
    );
  } else {
    const side = 120 * Math.cbrt(vol / 10) + 30;
    const waterY = 120, tankB = 280;
    const sub = fl.submergedFraction * side;
    const top = fl.floats ? waterY - (side - sub) : tankB - side;
    readouts = [
      { label: 'Weight', value: fl.weight.toFixed(2), unit: 'N' },
      { label: 'Buoyant force', value: fl.buoyancy.toFixed(2), unit: 'N' },
      { label: fl.floats ? 'Submerged fraction ρ_obj/ρ_fluid' : 'Net force when fully submerged', value: fl.floats ? (fl.submergedFraction * 100).toFixed(1) : fl.netUp.toFixed(2), unit: fl.floats ? '%' : 'N (negative = sinks)' },
      { label: 'g (standard)', value: G_STANDARD.toString(), unit: 'm/s²' },
    ];
    const state = fl.floats ? `floats with ${(fl.submergedFraction * 100).toFixed(0)} % of its volume below the surface` : rhoObj === rhoFluid ? 'is neutrally buoyant' : 'sinks to the bottom';
    aria = `A block of density ${rhoObj} kg/m³ in a fluid of density ${rhoFluid} kg/m³ ${state}; weight ${fl.weight.toFixed(1)} N, buoyancy ${fl.buoyancy.toFixed(1)} N.`;
    const cx = W / 2;
    const arrow = (y0: number, len: number, color: string, label: string) => (
      <g>
        <line x1={cx + side / 2 + 30} x2={cx + side / 2 + 30} y1={y0} y2={y0 + len} stroke={color} strokeWidth={3} />
        <polygon points={`${cx + side / 2 + 24},${y0 + len - Math.sign(len) * 8} ${cx + side / 2 + 36},${y0 + len - Math.sign(len) * 8} ${cx + side / 2 + 30},${y0 + len}`} fill={color} />
        {labels && <text x={cx + side / 2 + 42} y={y0 + len / 2} fontSize={11} fill="var(--text)">{label}</text>}
      </g>
    );
    const scale = 60 / Math.max(fl.weight, fl.buoyancy, 1e-9);
    const mid = top + side / 2;
    body = (
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
        <rect x={140} y={waterY} width={360} height={tankB - waterY} fill="var(--accent)" opacity={0.15} />
        <path d={`M140,40 L140,${tankB} L500,${tankB} L500,40`} stroke="var(--line)" fill="none" />
        <rect x={cx - side / 2} y={top} width={side} height={side} fill="#c9a26b" opacity={0.9} />
        {arrow(mid, -fl.buoyancy * scale, 'var(--accent)', `F_b ${fl.buoyancy.toFixed(1)} N`)}
        {arrow(mid, fl.weight * scale, '#ff8a65', `W ${fl.weight.toFixed(1)} N`)}
      </svg>
    );
  }

  return (
    <SimShell spec={spec} clock={tab === 'pipe' ? clock : undefined} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }}
      annotations={tab === 'pipe'
        ? ['Where the pipe narrows the fluid must speed up (continuity), and its pressure drops (Bernoulli).', 'The pressure difference between inlet and throat is what accelerates the fluid into the narrow section.', 'Raising the pipe also lowers the pressure, by ρgΔh.']
        : ['The buoyant force equals the weight of fluid displaced.', 'A floating object sinks until it displaces its own weight of fluid.', 'Whether it floats depends only on the densities, not on the size.']}>
      {body}
    </SimShell>
  );
}
