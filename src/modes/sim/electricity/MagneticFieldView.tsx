/**
 * #/sim/magnetic-field — B around a long straight wire and inside an ideal solenoid (model: ./magnetic.ts).
 * Static fields: no clock; everything redraws from the controls.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useCanvas2D } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { solenoidB, turnsPerMetre, wireB } from './magnetic';
import { arrowHead, flowDirection, type FlowView } from './flow';
import { BG, fitFrame, label, palette, si } from './draw';
import { SPECS } from './specs';

const spec = SPECS.find((s) => s.slug === 'magnetic-field')!;

type Mode = 'wire' | 'solenoid';
/** drawing scale for the wire cross-section: virtual px per millimetre */
const PX_PER_MM = 1.5;

/** ⊙ (toward viewer) or ⊗ (away) symbol */
function dotCross(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, out: boolean, color: string) {
  ctx.save();
  ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  if (out) { ctx.beginPath(); ctx.arc(x, y, r * 0.25, 0, Math.PI * 2); ctx.fill(); }
  else { const d = r * 0.6; ctx.beginPath(); ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x + d, y - d); ctx.lineTo(x - d, y + d); ctx.stroke(); }
  ctx.restore();
}

export default function MagneticFieldView() {
  const [mode, setMode] = useState<Mode>('wire');
  const [I, setI] = useState(10);
  const [rMm, setRMm] = useState(20);
  const [N, setN] = useState(500);
  const [lenM, setLenM] = useState(0.25);
  const [view, setView] = useState<FlowView>('conventional');
  const [labels, setLabels] = useState(true);

  const Bwire = I === 0 ? 0 : wireB(I, rMm / 1000);
  const n = turnsPerMetre(N, lenM);
  const Bsol = solenoidB(n, I);
  const out = I >= 0; // conventional current out of the page (wire) / top-row conductors out of the page (solenoid)
  const carrierOut = flowDirection(I, view) > 0; // which way the shown carriers move (electrons opposite)

  const ref = useCanvas2D((ctx, size) => {
    const c = palette();
    ctx.fillStyle = BG; ctx.fillRect(0, 0, size.width, size.height);
    fitFrame(ctx, size.width, size.height);
    const flowColor = view === 'conventional' ? c.warn : c.accent;
    if (mode === 'wire') {
      const cx = 320, cy = 180;
      const Bref = wireB(20, 0.005) || 1; // strongest field reachable with the sliders, for line weights
      for (let rm = 10; rm <= 110; rm += 20) {
        const R = rm * PX_PER_MM;
        const B = I === 0 ? 0 : wireB(I, rm / 1000);
        const w = 0.6 + 3 * Math.sqrt(B / Bref);
        ctx.strokeStyle = c.accent3; ctx.globalAlpha = I === 0 ? 0.15 : 0.35 + 0.6 * Math.min(1, B / (Bref / 4)); ctx.lineWidth = w;
        ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
        if (I !== 0) {
          for (let k = 0; k < 4; k++) {
            const th = (k * Math.PI) / 2 + Math.PI / 4 + rm / 60;
            const x = cx + R * Math.cos(th), y = cy - R * Math.sin(th);
            // counter-clockwise as seen by the viewer for current toward the viewer
            const a = Math.atan2(-Math.cos(th), -Math.sin(th)) + (out ? 0 : Math.PI);
            ctx.fillStyle = c.accent3; arrowHead(ctx, x, y, a, 7);
          }
        }
      }
      dotCross(ctx, cx, cy, 12, out, c.text);
      // probe
      const px = cx + rMm * PX_PER_MM, py = cy;
      ctx.strokeStyle = c.dim; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx + 14, cy); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
      if (I !== 0) {
        const len = 18 + 40 * Math.min(1, Bwire / (Bref / 4));
        const dir = out ? -1 : 1; // B at the probe (to the right of the wire) points up for current out of the page
        ctx.strokeStyle = c.warn; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + dir * len); ctx.stroke();
        ctx.fillStyle = c.warn; arrowHead(ctx, px, py + dir * len, dir < 0 ? -Math.PI / 2 : Math.PI / 2, 8);
      }
      if (labels) {
        label(ctx, `B = ${si(Bwire, 'T')}`, px + 10, py + 16, c.warn, 'left');
        label(ctx, `r = ${rMm} mm`, (cx + px) / 2 + 6, cy - 10, c.dim, 'center', 11);
        label(ctx, I === 0 ? 'No current: no magnetic field' : `${view === 'conventional' ? 'Conventional current' : 'Electrons'} ${carrierOut ? 'out of the page ⊙' : 'into the page ⊗'}`, 20, 22, flowColor, 'left');
        label(ctx, 'Cross-section, looking along the wire', 20, 340, c.dim, 'left', 11);
        if (I !== 0) label(ctx, `Field circles run ${out ? 'counter-clockwise' : 'clockwise'} (right-hand rule)`, 620, 340, c.accent3, 'right', 11);
      }
    } else {
      // longitudinal cross-section of the coil: top row of turns ⊙, bottom row ⊗ for I > 0
      const x0 = 150, x1 = 490, yTop = 110, yBot = 250, shown = 12;
      ctx.strokeStyle = c.dim; ctx.lineWidth = 1; ctx.strokeRect(x0 - 12, yTop - 14, x1 - x0 + 24, yBot - yTop + 28);
      for (let k = 0; k < shown; k++) {
        const x = x0 + ((x1 - x0) * (k + 0.5)) / shown;
        dotCross(ctx, x, yTop, 9, out, c.text);
        dotCross(ctx, x, yBot, 9, !out, c.text);
      }
      if (I !== 0) {
        const right = out; // B inside points +x when top conductors carry current out of the page
        const Bref = solenoidB(turnsPerMetre(2000, 0.05), 10);
        const w = 1 + 3 * Math.sqrt(Bsol / Bref);
        ctx.strokeStyle = c.accent3; ctx.fillStyle = c.accent3; ctx.lineWidth = w;
        for (let k = 0; k < 4; k++) {
          const y = yTop + 30 + ((yBot - yTop - 60) * k) / 3;
          ctx.beginPath(); ctx.moveTo(x0 - 60, y); ctx.lineTo(x1 + 60, y); ctx.stroke();
          for (const xa of [x0 + 40, (x0 + x1) / 2, x1 - 40]) arrowHead(ctx, xa, y, right ? 0 : Math.PI, 7);
        }
        ctx.globalAlpha = 0.35; ctx.setLineDash([5, 5]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(320, 180, 250, 165, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(320, 180, 250, 165, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
        ctx.setLineDash([]); ctx.globalAlpha = 1;
        if (labels) {
          label(ctx, `B inside = ${si(Bsol, 'T')} (uniform, ${right ? 'pointing right' : 'pointing left'})`, 320, 180, c.accent3, 'center', 13);
          label(ctx, `${right ? 'N' : 'S'}`, x1 + 74, 180, c.text, 'left', 14);
          label(ctx, `${right ? 'S' : 'N'}`, x0 - 74, 180, c.text, 'right', 14);
        }
      }
      if (labels) {
        label(ctx, `${N} turns over ${lenM} m → n = ${si(n, 'm⁻¹', 4).replace(' m⁻¹', ' turns/m')}`, 20, 22, c.text, 'left');
        label(ctx, I === 0 ? 'No current: no field' : `${view === 'conventional' ? 'Conventional current' : 'Electrons'}: top row ${carrierOut ? 'out of ⊙' : 'into ⊗'} the page, bottom row ${carrierOut ? 'into ⊗' : 'out of ⊙'}`, 20, 42, flowColor, 'left', 11);
        label(ctx, `Drawing shows ${shown} turns. Dashed outside lines are a sketch only (not computed).`, 20, 340, c.dim, 'left', 11);
      }
    }
  }, [mode, I, rMm, N, lenM, view, labels]);

  const aria = mode === 'wire'
    ? (I === 0 ? 'Cross-section of a straight wire with no current, so there is no magnetic field.'
      : `Cross-section of a straight wire carrying ${Math.abs(I)} A ${out ? 'out of' : 'into'} the page. Circular field lines run ${out ? 'counter-clockwise' : 'clockwise'}. At ${rMm} mm the field is ${si(Bwire, 'T')}.`
        + (view === 'electron' ? ` Electrons move ${carrierOut ? 'out of' : 'into'} the page, opposite to the conventional current.` : ''))
    : (I === 0 ? 'Side cross-section of a solenoid with no current: no field.'
      : `Side cross-section of a solenoid, ${N} turns over ${lenM} m, ${Math.abs(I)} A. Uniform field inside of ${si(Bsol, 'T')} pointing ${out ? 'right' : 'left'}.`);

  const controls: ControlDef[] = [
    { kind: 'select', id: 'mode', label: 'Geometry', value: mode, options: [{ value: 'wire', label: 'Long straight wire' }, { value: 'solenoid', label: 'Long solenoid' }], onChange: (v) => setMode(v as Mode) },
    { kind: 'slider', id: 'I', label: 'Current', min: -20, max: 20, step: 0.5, value: I, unit: 'A', onChange: setI, hint: mode === 'wire' ? 'Positive = out of the page' : 'Positive = out of the page on the top row of turns' },
    ...(mode === 'wire'
      ? [{ kind: 'slider', id: 'r', label: 'Probe distance', min: 5, max: 110, step: 1, value: rMm, unit: 'mm', onChange: setRMm } as ControlDef]
      : [
        { kind: 'slider', id: 'N', label: 'Turns N', min: 10, max: 2000, step: 10, value: N, onChange: setN } as ControlDef,
        { kind: 'slider', id: 'l', label: 'Length', min: 0.05, max: 1, step: 0.01, value: lenM, unit: 'm', onChange: setLenM } as ControlDef,
      ]),
    { kind: 'select', id: 'flow', label: 'Show', value: view, options: [{ value: 'conventional', label: 'Conventional current' }, { value: 'electron', label: 'Electron flow' }], onChange: (v) => setView(v as FlowView) },
  ];

  const readouts: Readout[] = mode === 'wire'
    ? [
      { label: 'B at probe', value: si(Bwire, 'T') },
      { label: 'B at probe (µT)', value: `${Number((Bwire * 1e6).toPrecision(4))}`, unit: 'µT' },
      { label: 'Field direction', value: I === 0 ? 'none' : out ? 'counter-clockwise' : 'clockwise', hint: 'as seen looking at the page' },
    ]
    : [
      { label: 'Turns per metre n', value: `${Number(n.toPrecision(4))}`, unit: 'm⁻¹' },
      { label: 'B inside', value: si(Bsol, 'T') },
      { label: 'Direction inside', value: I === 0 ? 'none' : out ? 'right' : 'left' },
    ];

  const presets: Preset[] = [
    { id: 'reverse', label: 'Reverse current', description: 'Flip the current: every field arrow reverses', apply: () => setI((x) => -x) },
    { id: 'double-r', label: 'Double the distance', description: 'Wire: B halves when r doubles (1/r)', apply: () => { setMode('wire'); setRMm((r) => Math.min(110, r * 2)); } },
    { id: 'double-n', label: 'Double the turns', description: 'Solenoid: B doubles with n', apply: () => { setMode('solenoid'); setN((x) => Math.min(2000, x * 2)); } },
  ];

  const plotPts: [number, number][] = [];
  for (let r = 5; r <= 110; r += 1) plotPts.push([r, I === 0 ? 0 : wireB(I, r / 1000) * 1e6]);

  const notes = mode === 'wire'
    ? ['The field forms closed circles around the wire; it has no beginning or end.', 'Doubling the distance halves the field; doubling the current doubles it.', 'In electron view the carriers move the other way, but the field direction is set by the conventional current and does not change.']
    : ['Inside a long coil the field is nearly uniform and does not depend on the coil’s radius — only on turns per metre and current.', 'Stretching the same number of turns over a longer coil lowers n and so weakens the field.'];

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }} annotations={notes}>
      <canvas ref={ref} className="sim-canvas" role="img" aria-label={aria} />
      {mode === 'wire' && (
        <LinePlot
          series={[{ points: plotPts, color: 'var(--accent-3)', label: 'B = μ₀I/(2πr)' }]}
          markers={[{ x: rMm, y: Bwire * 1e6, label: 'probe', color: 'var(--warn)' }]}
          xLabel="distance r (mm)" yLabel="field B (µT)" width={640} height={200}
          ariaLabel={`Plot of field strength against distance for ${Math.abs(I)} A: B falls as 1/r, ${si(Bwire, 'T')} at the probe distance of ${rMm} mm.`}
          legend="tr"
        />
      )}
    </SimShell>
  );
}
