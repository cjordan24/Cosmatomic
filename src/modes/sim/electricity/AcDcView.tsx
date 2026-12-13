/**
 * #/sim/ac-dc — a resistor fed by a DC or a sinusoidal AC supply (model: ./acdc.ts).
 * Time is slowed so that one AC cycle takes about two real seconds at speed 1.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { chargeDisplacement, currentAt, meanPower, powerAt, rms, voltageAt, type Supply, type SupplyParams } from './acdc';
import { drawMarkers, flowDirection, type FlowView, type Pt } from './flow';
import { BG, battery, fitFrame, label, midArrow, palette, polyline, resistor, si, symbolSegment } from './draw';
import { SPECS } from './specs';

const spec = SPECS.find((s) => s.slug === 'ac-dc')!;

/** the loop, drawn from the source's top terminal clockwise back to its bottom terminal */
const LOOP: Pt[] = [[120, 90], [520, 90], [520, 290], [120, 290]];
const SOURCE: [Pt, Pt] = [[120, 90], [120, 290]];
/** marker displacement (virtual px) at the peak of an AC swing */
const SWING_PX = 40;

/** AC source symbol: circle with a sine inside */
function acSource(ctx: CanvasRenderingContext2D, [p, q]: [Pt, Pt], color: string) {
  const x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2;
  ctx.save();
  ctx.fillStyle = BG; ctx.strokeStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  for (let k = 0; k <= 30; k++) { const u = k / 30; const xx = x - 13 + 26 * u, yy = y - 8 * Math.sin(2 * Math.PI * u); if (k) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
  ctx.stroke();
  ctx.restore();
}

export default function AcDcView() {
  const [kind, setKind] = useState<Supply>('ac');
  const [V, setV] = useState(10);
  const [f, setF] = useState(50);
  const [R, setR] = useState(20);
  const [view, setView] = useState<FlowView>('conventional');
  const [labels, setLabels] = useState(true);
  const p: SupplyParams = { kind, V, f, R };
  const T = 1 / f;
  const rate = 0.5 * T; // one cycle per two real seconds

  const clock = useSimClock({ rate, dt: T / 120, onStep: () => {} });
  const t = clock.t;
  const v = voltageAt(p, t), i = currentAt(p, t), P = powerAt(p, t);

  // marker displacement: exact ∫i dt, scaled so an AC half-swing (or 1/π cycle of DC) moves SWING_PX
  const scale = SWING_PX / (2 * (V / R) / (2 * Math.PI * f));
  const disp = flowDirection(1, view) * chargeDisplacement(p, t) * scale;

  const ref = useCanvas2D((ctx, size) => {
    const c = palette();
    ctx.fillStyle = BG; ctx.fillRect(0, 0, size.width, size.height);
    fitFrame(ctx, size.width, size.height);
    const flowColor = view === 'conventional' ? c.warn : c.accent;
    const loop: Pt[] = [...LOOP, LOOP[0]];
    polyline(ctx, loop, c.wire);
    resistor(ctx, [[520, 90], [520, 290]], c.text, BG);
    if (kind === 'dc') battery(ctx, symbolSegment([SOURCE[0], SOURCE[1]]), c.text, BG); else acSource(ctx, SOURCE, c.text);
    drawMarkers(ctx, loop, disp, view, flowColor, 26);
    midArrow(ctx, [[120, 90], [520, 90]], flowDirection(i, view), flowColor);
    midArrow(ctx, [[520, 290], [120, 290]], flowDirection(i, view), flowColor);
    if (labels) {
      label(ctx, `R = ${R} Ω`, 548, 190, c.text, 'left');
      label(ctx, kind === 'dc' ? `${V} V DC` : `${V} V peak, ${f} Hz`, 70, 190, c.text, 'right');
      label(ctx, `v = ${si(v, 'V')}   i = ${si(i, 'A')}   p = ${si(P, 'W')}`, 320, 190, c.accent3, 'center', 13);
      label(ctx, i === 0 ? 'Instantaneous current is zero' : `${view === 'conventional' ? 'Conventional current' : 'Electrons'} moving ${flowDirection(i, view) > 0 ? 'clockwise' : 'anticlockwise'}`, 320, 330, flowColor, 'center', 12);
      label(ctx, kind === 'ac' ? 'AC: charges oscillate in place; no net drift around the loop' : 'DC: charges drift steadily one way around the loop', 320, 30, c.dim, 'center', 12);
    }
  }, [t, kind, V, f, R, view, labels]);

  const tw = t % (2 * T);
  const N = 240;
  const vPts: [number, number][] = [], pPts: [number, number][] = [];
  for (let k = 0; k <= N; k++) { const tt = (k / N) * 2 * T; vPts.push([tt * 1000, voltageAt(p, tt)]); pPts.push([tt * 1000, powerAt(p, tt)]); }
  const Pmean = meanPower(p);

  const aria = `${kind === 'ac' ? `AC supply, ${V} V peak at ${f} Hz` : `DC supply, ${V} V`}, through ${R} Ω. At t = ${si(t, 's')}, voltage ${si(v, 'V')}, current ${si(i, 'A')}. `
    + (i === 0 ? 'Current is momentarily zero.' : `${view === 'conventional' ? 'Conventional current' : 'Electron flow'} is ${flowDirection(i, view) > 0 ? 'clockwise' : 'anticlockwise'} around the loop.`)
    + ` Mean power ${si(Pmean, 'W')}.`;

  const controls: ControlDef[] = [
    { kind: 'select', id: 'kind', label: 'Supply', value: kind, options: [{ value: 'dc', label: 'DC (steady)' }, { value: 'ac', label: 'AC (sinusoidal)' }], onChange: (x) => setKind(x as Supply) },
    { kind: 'slider', id: 'V', label: kind === 'ac' ? 'Peak voltage V₀' : 'Voltage', min: 1, max: 50, step: 0.5, value: V, unit: 'V', onChange: setV },
    ...(kind === 'ac' ? [{ kind: 'slider', id: 'f', label: 'Frequency', min: 1, max: 60, step: 1, value: f, unit: 'Hz', onChange: setF } as ControlDef] : []),
    { kind: 'slider', id: 'R', label: 'Resistance', min: 1, max: 100, step: 1, value: R, unit: 'Ω', onChange: setR },
    { kind: 'select', id: 'flow', label: 'Show', value: view, options: [{ value: 'conventional', label: 'Conventional current' }, { value: 'electron', label: 'Electron flow' }], onChange: (x) => setView(x as FlowView) },
  ];

  const readouts: Readout[] = [
    { label: 'v(t)', value: si(v, 'V') },
    { label: 'i(t)', value: si(i, 'A') },
    { label: 'p(t)', value: si(P, 'W') },
    ...(kind === 'ac' ? [{ label: 'V_rms = V₀/√2', value: si(rms(V), 'V') }, { label: 'I_rms', value: si(rms(V / R), 'A') }] : []),
    { label: 'Mean power', value: si(Pmean, 'W') },
  ];

  const presets: Preset[] = [
    { id: 'same-heating', label: 'DC with the same heating', description: 'Switch to DC at V = V_rms of the current AC setting: the mean power is identical', apply: () => { if (kind === 'ac') { setV(Math.round(rms(V) * 2) / 2); setKind('dc'); } } },
    { id: 'same-peak', label: 'AC with the same peak', description: 'Switch to AC with V₀ equal to the DC voltage: mean power halves', apply: () => setKind('ac') },
  ];

  const notes = kind === 'ac'
    ? ['The current reverses every half cycle; power is never negative because p = v²/R.', 'The average of v over a cycle is zero, but the average power is V₀²/(2R) — the same as a DC supply of V₀/√2.']
    : ['The voltage, current and power stay constant.', 'Compare with AC of the same peak: the AC mean power is half as large.'];

  return (
    <SimShell spec={spec} clock={clock} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }} annotations={notes}>
      <canvas ref={ref} className="sim-canvas" role="img" aria-label={aria} />
      <LinePlot series={[{ points: vPts, color: 'var(--accent)', label: 'v(t)' }]} vLines={[{ x: tw * 1000, label: 'now' }]}
        hLines={kind === 'ac' ? [{ y: rms(V), label: 'V_rms' }] : []}
        xLabel="time t (ms)" yLabel="voltage v (V)" width={640} height={170} legend="tr"
        ariaLabel={kind === 'ac' ? `Voltage against time over two cycles: a sine wave between −${V} and ${V} V; rms ${si(rms(V), 'V')}.` : `Voltage against time: constant at ${V} V.`} />
      <LinePlot series={[{ points: pPts, color: 'var(--warn)', label: 'p(t)' }]} vLines={[{ x: tw * 1000, label: 'now' }]}
        hLines={[{ y: Pmean, label: 'mean', color: 'var(--accent-3)' }]}
        xLabel="time t (ms)" yLabel="power p (W)" width={640} height={170} legend="tr"
        ariaLabel={kind === 'ac' ? `Power against time: pulses between 0 and ${si(V * V / R, 'W')} twice per cycle, mean ${si(Pmean, 'W')}.` : `Power against time: constant at ${si(Pmean, 'W')}.`} />
    </SimShell>
  );
}
