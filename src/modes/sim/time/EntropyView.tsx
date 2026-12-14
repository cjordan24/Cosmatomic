/**
 * entropy-urn view: Ehrenfest urn in a two-half box. Forward steps use stepForward; "Run backwards" replays the
 * recorded moves in reverse with stepBackward. All numbers come from entropyModel.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { createUrn, entropyOver_k, equilibriumProbability, expectedLeft, maxEntropyOver_k, stepBackward, stepForward, type UrnState } from './entropyModel';

const spec = SPECS.find((s) => s.slug === 'entropy-urn')!;
/** fixed display position of particle i inside its half (display only, not part of the model) */
const jitter = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
const fmtP = (p: number) => (p >= 1e-3 ? p.toFixed(4) : p > 0 ? p.toExponential(2) : '< 1e-300');

export default function EntropyView() {
  const [N, setN] = useState(100);
  const [seed, setSeed] = useState(1);
  const [start, setStart] = useState<'all' | 'custom'>('all');
  const [frac, setFrac] = useState(0.8);
  const [backwards, setBackwards] = useState(false);
  const n0Of = (n: number, st = start, f = frac) => (st === 'all' ? n : Math.round(f * n));
  const urn = useRef<UrnState>(createUrn(N, seed, n0Of(N)));
  const hist = useRef<number[]>([urn.current.nLeft]); // hist[t] = n_left after t steps
  const [, bump] = useState(0);

  const restart = (n = N, s = seed, st = start, f = frac) => { urn.current = createUrn(n, s, n0Of(n, st, f)); hist.current = [urn.current.nLeft]; bump((b) => b + 1); };
  const clock = useSimClock({
    dt: 1, rate: Math.max(10, N / 4),
    onStep: () => {
      if (backwards) {
        if (stepBackward(urn.current)) hist.current.pop();
        else { clock.pause(); bump((b) => b + 1); }
      } else { stepForward(urn.current); hist.current.push(urn.current.nLeft); }
    },
  });
  const resetAll = (n = N, s = seed, st = start, f = frac) => { clock.reset(); restart(n, s, st, f); setBackwards(false); };

  const u = urn.current, n0 = hist.current[0] ?? u.nLeft;
  const S = entropyOver_k(u.N, u.nLeft), Smax = maxEntropyOver_k(u.N);

  const canvasRef = useCanvas2D((ctx, { width, height }) => {
    const pad = 8, half = width / 2, r = Math.max(1.2, Math.min(4, Math.sqrt((half * height) / u.N) * 0.28));
    ctx.strokeStyle = themeColor('--text-dim', '#999'); ctx.lineWidth = 1;
    ctx.strokeRect(1, 1, width - 2, height - 2);
    ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(half, 0); ctx.lineTo(half, height); ctx.stroke(); ctx.setLineDash([]);
    const cL = themeColor('--accent', '#6fd3ff'), cR = themeColor('--warn', '#f5a76b');
    for (let i = 0; i < u.N; i++) {
      const x = (u.left[i] ? 0 : half) + pad + jitter(i, 1) * (half - 2 * pad), y = pad + jitter(i, 2) * (height - 2 * pad);
      ctx.fillStyle = u.left[i] ? cL : cR; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = themeColor('--text', '#ddd'); ctx.font = '12px system-ui';
    ctx.textAlign = 'left'; ctx.fillText(`left: ${u.nLeft}`, 8, height - 8);
    ctx.textAlign = 'right'; ctx.fillText(`right: ${u.N - u.nLeft}`, width - 8, height - 8);
  }, [u.t, u.nLeft, u.N]);

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'N', label: 'Particles N', min: 10, max: 1000, step: 10, value: N, onChange: (v) => { setN(v); resetAll(v); }, hint: 'Restarts the run.' },
    { kind: 'slider', id: 'seed', label: 'Random seed', min: 1, max: 100, step: 1, value: seed, onChange: (v) => { setSeed(v); resetAll(N, v); }, hint: 'Same seed → same run.' },
    { kind: 'select', id: 'start', label: 'Start', value: start, options: [{ value: 'all', label: 'All on the left' }, { value: 'custom', label: 'Custom fraction on the left' }], onChange: (v) => { setStart(v as 'all' | 'custom'); resetAll(N, seed, v as 'all' | 'custom'); } },
    ...(start === 'custom' ? [{ kind: 'slider' as const, id: 'frac', label: 'Starting fraction on the left', min: 0, max: 1, step: 0.05, value: frac, onChange: (v: number) => { setFrac(v); resetAll(N, seed, 'custom', v); } }] : []),
    { kind: 'toggle', id: 'back', label: 'Run backwards (undo recorded moves)', value: backwards, onChange: setBackwards, hint: 'Replays the recorded moves in reverse until step 0.' },
  ];
  const presets: Preset[] = [
    { id: 'small', label: 'Few particles (N = 10)', apply: () => { setN(10); setStart('all'); resetAll(10, seed, 'all'); } },
    { id: 'large', label: 'Many particles (N = 1000)', apply: () => { setN(1000); setStart('all'); resetAll(1000, seed, 'all'); } },
  ];
  const readouts: Readout[] = [
    { label: 'Step t', value: String(u.t) },
    { label: 'Particles on the left n', value: `${u.nLeft} of ${u.N}` },
    { label: 'Entropy S/k = ln C(N, n)', value: S.toFixed(2) },
    { label: 'Maximum S/k (n = N/2)', value: Smax.toFixed(2) },
    { label: 'S / S_max', value: Smax > 0 ? (S / Smax).toFixed(3) : '—' },
    { label: 'Equilibrium probability of this macrostate', value: fmtP(equilibriumProbability(u.N, u.nLeft)) },
    { label: `Equilibrium probability of the start (n = ${n0})`, value: fmtP(equilibriumProbability(u.N, n0)) },
  ];

  const H = hist.current, tMax = Math.max(H.length - 1, Math.round(3 * u.N)), stride = Math.max(1, Math.ceil(H.length / 600));
  const pts = (f: (n: number) => number): [number, number][] => { const o: [number, number][] = []; for (let i = 0; i < H.length; i += stride) o.push([i, f(H[i])]); o.push([H.length - 1, f(H[H.length - 1])]); return o; };
  const expCurve: [number, number][] = Array.from({ length: 101 }, (_, i) => { const t = (i / 100) * tMax; return [t, expectedLeft(u.N, n0, t)]; });
  const aria = `${u.nLeft} of ${u.N} particles on the left after ${u.t} steps${backwards ? ', running backwards' : ''}; entropy ${S.toFixed(1)} of a maximum ${Smax.toFixed(1)} (in units of k).`;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="clock steps" onReset={() => { restart(); setBackwards(false); }} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Only which half each particle is in matters; positions inside a half are drawn for display only.',
        'Each step one particle, chosen at random, moves to the other half. The same rule applies in both directions.',
        'Running backwards undoes the recorded moves one by one, retracing the history exactly back to step 0.',
      ]}>
      <canvas ref={canvasRef} className="sim-canvas" style={{ width: '100%', aspectRatio: '2 / 1', minHeight: 150 }} role="img" aria-label={aria} />
      <LinePlot width={640} height={200} xLabel="step t" yLabel="particles on the left n" ariaLabel={`Count on the left versus steps: ${aria}`} xDomain={[0, tMax]} yDomain={[0, u.N]} legend="tr"
        series={[{ points: expCurve, color: 'var(--text-dim)', dashed: true, label: 'expected ⟨n_t⟩' }, { points: pts((n) => n), color: 'var(--accent)', label: 'this run' }]} />
      <LinePlot width={640} height={200} xLabel="step t" yLabel="entropy S/k" ariaLabel={`Entropy versus steps: ${aria}`} xDomain={[0, tMax]} yDomain={[0, Math.max(Smax * 1.05, 1)]} legend="br"
        hLines={[{ y: Smax, label: 'maximum S/k' }]}
        series={[{ points: pts((n) => entropyOver_k(u.N, n)), color: 'var(--accent)', label: 'S/k this run' }]} />
    </SimShell>
  );
}
