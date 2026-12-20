/**
 * electron-double-slit: electrons detected one at a time at points drawn from the two-slit intensity (Born rule);
 * the fringes only appear as detections accumulate. Model: ./doubleSlitModel.
 */
import { useMemo, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { rng } from '@/modes/sim/time/entropyModel';
import { SPECS } from './specs';
import { electronWavelength, fringeSpacing, intensity, makeSampler, visibility, type SlitGeometry } from './doubleSlitModel';

const spec = SPECS.find((s) => s.slug === 'electron-double-slit')!;
const DT = 0.02;
const MAX_DOTS = 60000;
const BINS = 120;

interface Dots { y: number[]; v: number[]; pending: number }

export default function DoubleSlitView() {
  const [logKV, setLogKV] = useState(Math.log10(50));
  const [relativistic, setRelativistic] = useState(false);
  const [aNm, setANm] = useState(50);
  const [dNm, setDNm] = useState(200);
  const [L, setL] = useState(1);
  const [f, setF] = useState(0);
  const [rate, setRate] = useState(50);
  const [showTheory, setShowTheory] = useState(false);
  const [seed, setSeed] = useState(1);
  const [, bump] = useState(0);

  const kV = 10 ** logKV;
  const lambda = electronWavelength(kV * 1e3, relativistic);
  const g: SlitGeometry = { lambda, a: aNm * 1e-9, d: dNm * 1e-9, L };
  const Y = 1.2 * (lambda * L) / g.a; // half-width of the screen shown: a little beyond the first envelope zero
  const sampler = useMemo(() => makeSampler(g, f, Y, seed), [lambda, aNm, dNm, L, f, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const vert = useMemo(() => rng(seed + 7919), [seed]);
  const dots = useRef<Dots>({ y: [], v: [], pending: 0 });

  const clear = () => { dots.current = { y: [], v: [], pending: 0 }; bump((b) => b + 1); };
  /** any change of physics clears the screen, so every dot on it comes from one pattern */
  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); dots.current = { y: [], v: [], pending: 0 }; };

  const clock = useSimClock({
    dt: DT, rate: 1,
    onStep: () => {
      const D = dots.current;
      if (D.y.length >= MAX_DOTS) return;
      D.pending += rate * DT;
      while (D.pending >= 1 && D.y.length < MAX_DOTS) { D.y.push(sampler() / Y); D.v.push(vert()); D.pending -= 1; }
    },
  });

  const N = dots.current.y.length;
  const canvasRef = useCanvas2D((ctx, { width, height }) => {
    ctx.fillStyle = '#05070d'; ctx.fillRect(0, 0, width, height);
    const col = themeColor('--accent', '#6fd3ff');
    ctx.fillStyle = col;
    const r = N < 200 ? 2.2 : N < 3000 ? 1.4 : 0.9;
    ctx.globalAlpha = N < 3000 ? 0.95 : 0.55;
    const { y, v } = dots.current;
    for (let i = 0; i < y.length; i++) { ctx.beginPath(); ctx.arc(width / 2 + (y[i] * width) / 2, 6 + v[i] * (height - 12), r, 0, Math.PI * 2); ctx.fill(); }
    ctx.globalAlpha = 1;
  }, [N, Y]);

  const um = 1e6;
  const hist = useMemo(() => {
    const counts = new Array(BINS).fill(0);
    for (const y of dots.current.y) counts[Math.min(BINS - 1, Math.max(0, Math.floor(((y + 1) / 2) * BINS)))]++;
    const w = (2 * Y) / BINS;
    const pts: [number, number][] = [];
    counts.forEach((cnt, i) => { const x0 = (-Y + i * w) * um; pts.push([x0, cnt], [x0 + w * um, cnt]); });
    return pts;
  }, [N, Y]); // eslint-disable-line react-hooks/exhaustive-deps
  const theory = useMemo(() => {
    const M = 600, w = (2 * Y) / M;
    const ys = Array.from({ length: M }, (_, i) => -Y + (i + 0.5) * w);
    const I = ys.map((y) => intensity(y, g, f));
    const total = I.reduce((a, b) => a + b, 0) * w;
    const binW = (2 * Y) / BINS;
    return ys.map((y, i): [number, number] => [y * um, (Math.max(N, 1) * I[i] * binW) / (total || 1)]);
  }, [N, Y, lambda, aNm, dNm, L, f]); // eslint-disable-line react-hooks/exhaustive-deps
  const yMax = Math.max(1, ...hist.map((p) => p[1]), ...(showTheory ? theory.map((p) => p[1]) : [0])) * 1.08;

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'V', label: 'Accelerating voltage, log₁₀(V / 1 kV)', min: 0, max: 2, step: 0.01, value: Number(logKV.toFixed(2)), unit: `→ ${kV.toPrecision(3)} kV`, onChange: change(setLogKV) },
    { kind: 'toggle', id: 'rel', label: 'Relativistic momentum', value: relativistic, onChange: change(setRelativistic) },
    { kind: 'slider', id: 'a', label: 'Slit width a (illustrative)', min: 10, max: 500, step: 5, value: aNm, unit: 'nm', onChange: change(setANm) },
    { kind: 'slider', id: 'd', label: 'Slit separation d (illustrative)', min: 50, max: 2000, step: 10, value: dNm, unit: 'nm', onChange: change(setDNm), hint: d0(aNm, dNm) },
    { kind: 'slider', id: 'L', label: 'Screen distance L', min: 0.1, max: 5, step: 0.1, value: L, unit: 'm', onChange: change(setL) },
    { kind: 'slider', id: 'f', label: 'Which-path fraction f', min: 0, max: 1, step: 0.05, value: f, unit: '(0–1)', onChange: change(setF), hint: 'Fraction of electrons whose slit is recorded.' },
    { kind: 'slider', id: 'rate', label: 'Detection rate', min: 1, max: 500, step: 1, value: rate, unit: 'electrons/s', onChange: setRate },
    { kind: 'toggle', id: 'theory', label: 'Show theoretical intensity curve', value: showTheory, onChange: setShowTheory },
  ];
  const presets: Preset[] = [
    { id: 'hitachi', label: 'Hitachi-style: 50 kV, about 10 electrons per second', description: 'Voltage and rate only; the slit geometry stays illustrative.', apply: () => { setLogKV(Math.log10(50)); setRate(10); clear(); } },
    { id: 'marked', label: 'Mark every path (f = 1)', apply: () => { setF(1); clear(); } },
    { id: 'new-run', label: 'New random run', apply: () => { setSeed((s) => s + 1); clear(); } },
  ];
  const readouts: Readout[] = [
    { label: 'Wavelength λ', value: (lambda * 1e12).toFixed(3), unit: 'pm' },
    { label: 'Fringe spacing λL/d', value: (fringeSpacing(g) * um).toFixed(2), unit: 'µm' },
    { label: 'Fringe visibility 1 − f', value: visibility(f).toFixed(2) },
    { label: 'Detections so far', value: N.toLocaleString('en-US') + (N >= MAX_DOTS ? ' (screen full)' : '') },
  ];
  const aria = `Detector screen after ${N} electrons at ${kV.toPrecision(3)} kV, which-path fraction ${f.toFixed(2)}. ` +
    (N < 50 ? 'Only a few scattered dots so far.' : `Fringe spacing ${(fringeSpacing(g) * um).toFixed(1)} µm, expected visibility ${visibility(f).toFixed(2)}.`);

  return (
    <SimShell spec={spec} clock={clock} onReset={clear} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Each dot is one electron, placed at random with probability proportional to the intensity I(y) (Born rule).',
        'The vertical position of a dot is random and carries no information: the model is one-dimensional across the screen.',
        'Changing voltage, slits, distance or f clears the screen. Reset also clears it.',
        `Screen width shown: ±${(Y * um).toFixed(0)} µm (a little beyond the first zero of the single-slit envelope).`,
      ]}>
      <canvas ref={canvasRef} className="sim-canvas" style={{ width: '100%', aspectRatio: '5 / 2', minHeight: 140 }} role="img" aria-label={aria} />
      <LinePlot width={640} height={220} xLabel="position on screen y (µm)" yLabel="detections per bin" xDomain={[-Y * um, Y * um]} yDomain={[0, yMax]} legend="tr"
        ariaLabel={`Histogram of ${N} detections${showTheory ? ' with the theoretical intensity curve' : ''}`}
        series={[
          { points: hist, color: 'var(--accent)', label: 'detections', width: 1.2 },
          ...(showTheory ? [{ points: theory, color: 'var(--warn)', dashed: true, label: 'theory I(y), scaled' }] : []),
        ]} />
    </SimShell>
  );
}

function d0(a: number, d: number) { return d <= a ? 'Separation should exceed the slit width.' : `d/a = ${(d / a).toFixed(1)}`; }
