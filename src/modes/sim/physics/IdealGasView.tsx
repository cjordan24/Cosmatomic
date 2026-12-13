/**
 * ideal-gas: piston cylinder obeying PV = nRT. The user moves one variable while another is held fixed.
 * The particle box is a 2-D display sample; particle speed scales with √T but is not to scale.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { mulberry32 } from '@/core/simulation/random';
import { SPECS } from './specs';
import { applyChange, gaussianPair, meanKineticEnergy, pressure, R_GAS, vRms, workByGas, type GasState, type Held } from './idealGasModel';

const spec = SPECS.find((s) => s.slug === 'ideal-gas')!;
const N_PARTICLES = 60;
const V_MIN = 5, V_MAX = 60; // litres
const BOX_W = 260, BOX_H_MAX = 220;

interface P { x: number; y: number; vx: number; vy: number }
const initParticles = (): P[] => {
  const r = mulberry32(42);
  return Array.from({ length: N_PARTICLES }, () => { const [vx, vy] = gaussianPair(r); return { x: r(), y: r(), vx, vy }; });
};
const start = (): GasState => ({ n: 1, T: 300, V: 0.025, P: pressure(1, 300, 0.025) });

export default function IdealGasView() {
  const [gas, setGas] = useState<GasState>(start);
  const [held, setHeld] = useState<Held>('temperature');
  const [M, setM] = useState(28); // g/mol
  const [labels, setLabels] = useState(true);
  const ref0 = useRef<GasState>(start());
  const path = useRef<[number, number][]>([[ref0.current.V * 1000, ref0.current.P / 1000]]);
  const parts = useRef<P[]>(initParticles());

  const speedScale = Math.sqrt(gas.T / 300) * 0.35; // box widths per second at 300 K (display only)
  const clock = useSimClock({
    dt: 1 / 60,
    onStep: (dt) => {
      for (const p of parts.current) {
        p.x += p.vx * speedScale * dt; p.y += p.vy * speedScale * dt;
        if (p.x < 0) { p.x = -p.x; p.vx = -p.vx; } if (p.x > 1) { p.x = 2 - p.x; p.vx = -p.vx; }
        if (p.y < 0) { p.y = -p.y; p.vy = -p.vy; } if (p.y > 1) { p.y = 2 - p.y; p.vy = -p.vy; }
      }
    },
  });

  const update = (next: GasState) => {
    setGas(next);
    path.current.push([next.V * 1000, next.P / 1000]);
    if (path.current.length > 2000) path.current.shift();
  };
  const restartProcess = (s: GasState, h: Held) => { ref0.current = s; path.current = [[s.V * 1000, s.P / 1000]]; setHeld(h); };
  const resetAll = () => { const s = start(); setGas(s); restartProcess(s, held); parts.current = initParticles(); };

  const controls: ControlDef[] = [
    { kind: 'select', id: 'held', label: 'Hold constant', value: held, onChange: (v) => restartProcess(gas, v as Held),
      options: [{ value: 'temperature', label: 'Temperature (isothermal, Boyle)' }, { value: 'pressure', label: 'Pressure (isobaric, Charles)' }, { value: 'volume', label: 'Volume (isochoric, Gay-Lussac)' }],
      hint: 'Starts a new process from the current state (work counter resets).' },
  ];
  if (held !== 'volume') controls.push({ kind: 'slider', id: 'V', label: 'Volume V', min: V_MIN, max: V_MAX, step: 0.5, value: +(gas.V * 1000).toFixed(1), unit: 'L', onChange: (v) => update(applyChange(gas, 'V', v / 1000, held)) });
  if (held !== 'temperature') controls.push({ kind: 'slider', id: 'T', label: 'Temperature T', min: 100, max: 800, step: 5, value: Math.round(gas.T), unit: 'K', onChange: (v) => update(applyChange(gas, 'T', v, held)) });
  controls.push(
    { kind: 'slider', id: 'n', label: 'Amount n', min: 0.1, max: 3, step: 0.1, value: gas.n, unit: 'mol', onChange: (v) => { const s = { n: v, T: gas.T, V: gas.V, P: pressure(v, gas.T, gas.V) }; setGas(s); restartProcess(s, held); }, hint: 'Changes n at fixed V and T (starts a new process).' },
    { kind: 'slider', id: 'M', label: 'Molar mass M', min: 2, max: 100, step: 1, value: M, unit: 'g/mol', hint: 'Affects only the molecular speed readout.', onChange: setM },
  );

  const presets: Preset[] = [
    { id: 'boyle', label: 'Boyle: squeeze at constant T', apply: () => { const s = start(); setGas(s); restartProcess(s, 'temperature'); } },
    { id: 'charles', label: 'Charles: heat at constant P', apply: () => { const s = start(); setGas(s); restartProcess(s, 'pressure'); } },
    { id: 'gay', label: 'Gay-Lussac: heat in a rigid box', apply: () => { const s = start(); setGas(s); restartProcess(s, 'volume'); } },
  ];

  const W = workByGas(held, ref0.current, gas);
  const readouts: Readout[] = [
    { label: 'Pressure P', value: (gas.P / 1000).toFixed(2), unit: 'kPa' },
    { label: 'Volume V', value: (gas.V * 1000).toFixed(2), unit: 'L' },
    { label: 'Temperature T', value: gas.T.toFixed(1), unit: 'K' },
    { label: 'PV / nRT', value: ((gas.P * gas.V) / (gas.n * R_GAS * gas.T)).toFixed(6), hint: 'Always 1 for an ideal gas' },
    { label: 'Work by gas (this process)', value: W.toFixed(1), unit: 'J' },
    { label: 'v_rms', value: vRms(gas.T, M / 1000).toFixed(0), unit: 'm/s' },
    { label: 'Mean KE per molecule', value: meanKineticEnergy(gas.T).toExponential(3), unit: 'J' },
  ];

  const boxH = (gas.V * 1000 / V_MAX) * BOX_H_MAX;
  const top = 20 + BOX_H_MAX - boxH;
  const aria = `Piston cylinder holding ${gas.n.toFixed(1)} mol at ${gas.T.toFixed(0)} K in ${(gas.V * 1000).toFixed(1)} L, pressure ${(gas.P / 1000).toFixed(1)} kPa; ${held} held constant.`;

  // reference curve for the current process in the P–V plane
  const curve: [number, number][] = held === 'temperature'
    ? Array.from({ length: 60 }, (_, i) => { const v = V_MIN + (i / 59) * (V_MAX - V_MIN); return [v, pressure(gas.n, gas.T, v / 1000) / 1000]; })
    : held === 'pressure' ? [[V_MIN, gas.P / 1000], [V_MAX, gas.P / 1000]] : [[gas.V * 1000, 0], [gas.V * 1000, pressure(gas.n, 800, gas.V) / 1000]];

  return (
    <SimShell spec={spec} clock={clock} onReset={resetAll} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }}
      annotations={[
        'Smaller volume → molecules hit the walls more often → higher pressure (Boyle).',
        'Higher temperature → faster molecules → harder, more frequent hits (Gay-Lussac), or a larger volume at fixed pressure (Charles).',
        'Work done by the gas is the area under its path on the P–V diagram.',
      ]}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-start' }}>
        <svg viewBox={`0 0 ${BOX_W + 40} ${BOX_H_MAX + 50}`} width={BOX_W + 40} height={BOX_H_MAX + 50} role="img" aria-label={aria}>
          <rect x={20} y={20} width={BOX_W} height={BOX_H_MAX} fill="none" stroke="var(--line)" />
          <rect x={20} y={top - 10} width={BOX_W} height={10} fill="var(--text-dim)" />
          <rect x={20 + BOX_W / 2 - 4} y={0} width={8} height={Math.max(top - 10, 0)} fill="var(--text-dim)" />
          {parts.current.map((p, i) => <circle key={i} cx={20 + 4 + p.x * (BOX_W - 8)} cy={top + 4 + p.y * Math.max(boxH - 8, 0)} r={3} fill="var(--accent)" />)}
          {labels && <text x={24} y={BOX_H_MAX + 40} fontSize={11} fill="var(--text-dim)">{`${(gas.V * 1000).toFixed(1)} L · ${gas.T.toFixed(0)} K · ${(gas.P / 1000).toFixed(1)} kPa`}</text>}
        </svg>
        <LinePlot width={360} height={270} xLabel="volume V (L)" yLabel="pressure P (kPa)" ariaLabel={`P–V diagram: ${aria}`} xDomain={[V_MIN, V_MAX]} legend="tr"
          markers={[{ x: gas.V * 1000, y: gas.P / 1000, color: 'var(--accent)' }]}
          series={[
            { points: curve, color: 'var(--text-dim)', dashed: true, label: held === 'temperature' ? `isotherm ${gas.T.toFixed(0)} K` : held === 'pressure' ? 'isobar' : 'isochore' },
            { points: path.current, color: 'var(--accent)', label: 'path' },
          ]} />
      </div>
    </SimShell>
  );
}
