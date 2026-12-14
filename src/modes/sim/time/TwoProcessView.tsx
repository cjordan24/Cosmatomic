/**
 * circadian-two-process view: static plot of Borbély's two-process model over 72 h (runTwoProcess, sleepEpisodes).
 * No sim clock: the whole run is recomputed whenever a parameter changes.
 */
import { useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { runTwoProcess, sleepEpisodes, type TwoProcessParams } from './twoProcessModel';

const spec = SPECS.find((s) => s.slug === 'circadian-two-process')!;
const T0 = 7, HOURS = 72;
const DEFAULTS: TwoProcessParams = { tauRise: 18.2, tauFall: 4.2, upper: 0.67, lower: 0.17, amplitude: 0.12, phase: 10 };
// LinePlot geometry (its internal padding), used to shade sleep episodes inside the plot
const PW = 640, PH = 260, PAD = { l: 52, r: 10, t: 10, b: 36 };
const clockTime = (h: number) => { const m = Math.round((((h % 24) + 24) % 24) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

export default function TwoProcessView() {
  const [p, setP] = useState<TwoProcessParams>(DEFAULTS);
  const [awakeUntil, setAwakeUntil] = useState(T0); // on the plot's time axis; T0 = no enforced waking
  const set = (k: keyof TwoProcessParams) => (v: number) => setP((o) => ({ ...o, [k]: v }));

  const run = useMemo(() => runTwoProcess(p, { hours: HOURS, t0: T0, forceAwakeUntil: awakeUntil > T0 ? awakeUntil - T0 : undefined }), [p, awakeUntil]);
  const eps = useMemo(() => sleepEpisodes(run), [run]);

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'phase', label: 'Circadian phase φ (illustrative default 10 h)', min: 0, max: 24, step: 0.25, value: p.phase, unit: 'h', onChange: set('phase'), hint: 'Time of day at which C(t) crosses zero rising.' },
    { kind: 'slider', id: 'awake', label: `Stay awake until hour ${awakeUntil.toFixed(1)} of the plot (${awakeUntil > T0 ? clockTime(awakeUntil) : 'off'})`, min: T0, max: T0 + HOURS, step: 0.5, value: awakeUntil, unit: 'h', onChange: setAwakeUntil, hint: 'Leftmost = no enforced waking.' },
    { kind: 'slider', id: 'rise', label: 'Rise time constant τ_rise (χw)', min: 5, max: 40, step: 0.1, value: p.tauRise, unit: 'h', onChange: set('tauRise') },
    { kind: 'slider', id: 'fall', label: 'Decline time constant τ_fall (χs)', min: 1, max: 12, step: 0.1, value: p.tauFall, unit: 'h', onChange: set('tauFall') },
    { kind: 'slider', id: 'up', label: 'Mean upper threshold H₀⁺', min: 0.4, max: 0.95, step: 0.01, value: p.upper, unit: 'S units', onChange: set('upper') },
    { kind: 'slider', id: 'low', label: 'Mean lower threshold H₀⁻', min: 0.02, max: 0.4, step: 0.01, value: p.lower, unit: 'S units', onChange: set('lower') },
    { kind: 'slider', id: 'amp', label: 'Circadian amplitude a', min: 0, max: 0.3, step: 0.01, value: p.amplitude, unit: 'S units', onChange: set('amplitude') },
  ];
  const presets: Preset[] = [
    { id: 'std', label: 'Standard parameters', description: '18.2 h, 4.2 h, 0.67, 0.17, 0.12', apply: () => { setP(DEFAULTS); setAwakeUntil(T0); } },
    { id: 'night', label: 'Stay up through the first night', description: `Awake until hour ${T0 + 24 + 7} (${clockTime(T0 + 24 + 7)} on day 2)`, apply: () => setAwakeUntil(T0 + 24 + 7) },
  ];
  const readouts: Readout[] = eps.length
    ? eps.map(([a, b], i) => ({ label: `Sleep ${i + 1}`, value: `${clockTime(a)} → ${b >= T0 + HOURS ? 'end of plot' : clockTime(b)} (day ${Math.floor((a - T0) / 24) + 1})`, unit: `${(b - a).toFixed(1)} h` }))
    : [{ label: 'Sleep episodes', value: 'none in 72 h' }];
  readouts.push({ label: 'Total sleep in 72 h', value: eps.reduce((s, [a, b]) => s + b - a, 0).toFixed(1), unit: 'h' });

  const sx = (t: number) => PAD.l + ((t - T0) / HOURS) * (PW - PAD.l - PAD.r);
  const days = [1, 2, 3].map((d) => 24 * d).filter((h) => h > T0 && h < T0 + HOURS);
  const aria = `Sleep pressure S over 72 hours from ${clockTime(T0)}. ${eps.length} sleep episode${eps.length === 1 ? '' : 's'}: ${eps.map(([a, b]) => `${clockTime(a)} to ${clockTime(b)}`).join('; ') || 'none'}.${awakeUntil > T0 ? ` Kept awake until ${clockTime(awakeUntil)}.` : ''}`;

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Shaded bands: sleep episodes. Sleep starts when S reaches the upper threshold and ends when S falls to the lower threshold.',
        'The horizontal axis counts hours since midnight before day 1; the run starts awake at hour 7 (07:00) with S at the lower threshold level.',
        'When kept awake, S keeps rising past the upper threshold until the enforced waking ends.',
      ]}>
      <LinePlot width={PW} height={PH} xLabel="time since midnight of day 1 (h)" yLabel="sleep pressure S (model units)" ariaLabel={aria}
        xDomain={[T0, T0 + HOURS]} yDomain={[0, 1]} legend="tr"
        vLines={[...days.map((h) => ({ x: h, label: `00:00 day ${h / 24 + 1}`, color: 'var(--text-dim)' })), ...(awakeUntil > T0 ? [{ x: awakeUntil, label: 'kept awake until' }] : [])]}
        series={[
          { points: run.map((q) => [q.t, q.H]), color: 'var(--warn)', dashed: true, label: 'upper threshold H' },
          { points: run.map((q) => [q.t, q.L]), color: 'var(--text-dim)', dashed: true, label: 'lower threshold L' },
          { points: run.map((q) => [q.t, q.S]), color: 'var(--accent)', label: 'S' },
        ]}>
        {eps.map(([a, b], i) => <rect key={i} x={sx(a)} y={PAD.t} width={Math.max(0, sx(b) - sx(a))} height={PH - PAD.t - PAD.b} fill="var(--accent)" opacity={0.12} />)}
      </LinePlot>
    </SimShell>
  );
}
