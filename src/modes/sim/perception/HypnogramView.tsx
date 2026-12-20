/**
 * sleep-hypnogram (conceptual): a step chart of the illustrative night from buildNight(cycles, cycleMin).
 * Cycle count 4–6 and cycle length 80–100 min are the sourced ranges; the stage lengths inside cycles are illustrative.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { buildNight, firstREMOnset, minutesIn, type Stage } from './hypnogramModel';

const spec = SPECS.find((s) => s.slug === 'sleep-hypnogram')!;
const ROWS: Stage[] = ['Wake', 'REM', 'N1', 'N2', 'N3'];
const W = 360, H = 200, PAD = { l: 44, r: 8, t: 10, b: 30 };
const REM_COLOR = 'var(--warn)';
const ILLUS = "illustrative, from the model's stage lengths";

export default function HypnogramView() {
  const [cycles, setCycles] = useState(5);
  const [cycleMin, setCycleMin] = useState(90);
  const night = buildNight(cycles, cycleMin);
  const total = night.length ? night[night.length - 1].end : 0;
  const hours = Math.ceil(total / 60);
  const sx = (m: number) => PAD.l + (m / (hours * 60)) * (W - PAD.l - PAD.r);
  const rowH = (H - PAD.t - PAD.b) / ROWS.length;
  const sy = (s: Stage) => PAD.t + (ROWS.indexOf(s) + 0.5) * rowH;
  const path = night.map((seg, i) => `${i === 0 ? 'M' : 'L'}${sx(seg.start).toFixed(1)},${sy(seg.stage).toFixed(1)} L${sx(seg.end).toFixed(1)},${sy(seg.stage).toFixed(1)}`).join(' ');
  const rem1 = firstREMOnset(night);
  const fmtHM = (m: number) => `${Math.floor(m / 60)} h ${Math.round(m % 60)} min`;

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'cycles', label: 'NREM–REM cycles per night', min: 4, max: 6, step: 1, value: cycles, unit: 'cycles', onChange: setCycles },
    { kind: 'slider', id: 'len', label: 'Cycle length', min: 80, max: 100, step: 5, value: cycleMin, unit: 'min', onChange: setCycleMin },
  ];
  const presets: Preset[] = [
    { id: 'short', label: '4 cycles of 80 min', apply: () => { setCycles(4); setCycleMin(80); } },
    { id: 'mid', label: '5 cycles of 90 min', apply: () => { setCycles(5); setCycleMin(90); } },
    { id: 'long', label: '6 cycles of 100 min', apply: () => { setCycles(6); setCycleMin(100); } },
  ];
  const readouts: Readout[] = [
    { label: 'Total time', value: fmtHM(total), hint: 'From sleep onset to the end of the last cycle.' },
    ...ROWS.map((s) => ({ label: `${s} time`, value: String(minutesIn(night, s)), unit: 'min', hint: ILLUS })),
    { label: 'First REM onset', value: rem1 === null ? '—' : String(rem1), unit: 'min after sleep onset', hint: ILLUS },
  ];
  const remCount = night.filter((s) => s.stage === 'REM').length;
  const aria = `Hypnogram of an illustrative night: ${cycles} cycles of about ${cycleMin} minutes, ${fmtHM(total)} in all; N3 deep sleep appears in the early cycles and the ${remCount} REM periods lengthen towards morning; first REM at ${rem1 ?? 'none'} minutes.`;

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Sleep runs in NREM–REM cycles of 80–100 minutes, 4–6 per night (NHLBI, NINDS).',
        'Deep N3 sleep is concentrated in the first half of the night; REM periods (highlighted) get longer towards morning.',
        'The minute-by-minute stage lengths inside each cycle are illustrative choices that follow that pattern, not measured data.',
      ]}>
      <div className="sim-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} style={{ width: '100%', height: 'auto', fontSize: 10 }}>
          {ROWS.map((s) => (
            <g key={s}>
              <line x1={PAD.l} x2={W - PAD.r} y1={sy(s)} y2={sy(s)} stroke="var(--line)" />
              <text x={PAD.l - 6} y={sy(s) + 3} textAnchor="end" style={{ fill: s === 'REM' ? REM_COLOR : 'var(--text-dim)' }}>{s}</text>
            </g>
          ))}
          {Array.from({ length: hours + 1 }, (_, h) => (
            <g key={h}>
              <line x1={sx(h * 60)} x2={sx(h * 60)} y1={PAD.t} y2={H - PAD.b} stroke="var(--line)" />
              <text x={sx(h * 60)} y={H - PAD.b + 12} textAnchor="middle" style={{ fill: 'var(--text-dim)' }}>{h}</text>
            </g>
          ))}
          <text x={(PAD.l + W - PAD.r) / 2} y={H - 4} textAnchor="middle" style={{ fill: 'var(--text)' }}>time since sleep onset (h)</text>
          <path d={path} fill="none" stroke="var(--accent)" strokeWidth={1.6} strokeLinejoin="round" />
          {night.filter((s) => s.stage === 'REM').map((s) => (
            <rect key={s.start} x={sx(s.start)} y={sy('REM') - 4} width={Math.max(1, sx(s.end) - sx(s.start))} height={8} rx={2} fill={REM_COLOR} />
          ))}
        </svg>
      </div>
    </SimShell>
  );
}
