/**
 * jet-stream: thermal wind. A poleward temperature drop makes the westerly wind grow with height (jetstream.ts);
 * a warm/cold column pair shows the hypsometric reason. Static (no clock): every control recomputes the profile.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { standardAtmosphere } from '@/core/meteorology/atmosphere';
import { SPECS } from './specs';
import { coriolisParam } from './geostrophic';
import { R_DRY, windProfile, jetCore, thickness, thermalWindShear, meridionalGradient, zonalWind, type JetParams } from './jetstream';

const spec = SPECS.find((s) => s.slug === 'jet-stream')!;
const P0 = 100_000, P_TOP = 10_000;
/** layer-mean reference temperature for the column picture: USSA 1976 at 2.75 km (mid-layer of 1000–500 hPa, roughly) */
const T_REF = standardAtmosphere(2750).T;
const fmt = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');

function Columns({ deltaT, labels, poleRight }: { deltaT: number; labels: boolean; poleRight: boolean }) {
  const W = 300, H = 260, ground = H - 30, scale = (H - 70) / 7000; // px per metre
  const zWarm = thickness(T_REF + deltaT / 2, P0, 50_000), zCold = thickness(T_REF - deltaT / 2, P0, 50_000);
  const warmX = poleRight ? 40 : 180, coldX = poleRight ? 180 : 40, w = 80;
  const yW = ground - zWarm * scale, yC = ground - zCold * scale;
  const aria = `Two air columns between the 1000 and 500 hPa surfaces: the warm column is ${fmt(zWarm, 0)} m thick and the cold column ${fmt(zCold, 0)} m, so the 500 hPa surface slopes down by ${fmt(zWarm - zCold, 0)} m toward the cold (polar) side.`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
      <rect x={warmX} y={yW} width={w} height={ground - yW} fill="#e0884a" fillOpacity={0.45} />
      <rect x={coldX} y={yC} width={w} height={ground - yC} fill="#3f7fd6" fillOpacity={0.55} />
      <line x1={warmX} x2={warmX + w} y1={yW} y2={yW} stroke="var(--text)" />
      <line x1={coldX} x2={coldX + w} y1={yC} y2={yC} stroke="var(--text)" />
      <line x1={warmX + w / 2} x2={coldX + w / 2} y1={yW} y2={yC} stroke="var(--accent)" strokeDasharray="4 3" />
      <line x1={10} x2={W - 10} y1={ground} y2={ground} stroke="var(--text-dim)" />
      {labels && <>
        <text x={warmX + w / 2} y={ground + 16} fill="var(--text)" fontSize={11} textAnchor="middle">warm ({fmt(T_REF + deltaT / 2, 0)} K)</text>
        <text x={coldX + w / 2} y={ground + 16} fill="var(--text)" fontSize={11} textAnchor="middle">cold ({fmt(T_REF - deltaT / 2, 0)} K)</text>
        <text x={warmX + w / 2} y={yW - 6} fill="var(--text)" fontSize={11} textAnchor="middle">500 hPa: {fmt(zWarm, 0)} m</text>
        <text x={coldX + w / 2} y={yC - 6} fill="var(--text)" fontSize={11} textAnchor="middle">{fmt(zCold, 0)} m</text>
        <text x={W / 2} y={16} fill="var(--accent)" fontSize={11} textAnchor="middle">pressure surface slopes down toward the cold side</text>
      </>}
    </svg>
  );
}

export default function JetStreamView() {
  const [deltaT, setDeltaT] = useState(40);
  const [widthKm, setWidth] = useState(4000);
  const [latAbs, setLatAbs] = useState(45);
  const [hemi, setHemi] = useState<'N' | 'S'>('N');
  const [pTropHpa, setPTrop] = useState(250);
  const [reversal, setReversal] = useState(0.5);
  const [labels, setLabels] = useState(true);

  const lat = hemi === 'N' ? latAbs : -latAbs;
  const q: JetParams = { deltaT, widthM: widthKm * 1e3, latDeg: lat, p0: P0, pTrop: pTropHpa * 100, reversal, u0: 0 };
  const prof = windProfile(q, P_TOP, 120);
  const core = jetCore(prof);
  const shear = thermalWindShear(meridionalGradient(deltaT, q.widthM, lat), lat);
  const uMax = Math.max(10, ...prof.map((s) => Math.abs(s.u)));
  const yTrop = Math.log(P0 / q.pTrop);

  const aria = `Westerly wind against height for a ${deltaT} K poleward temperature drop over ${widthKm} km at ${latAbs}° ${hemi === 'N' ? 'north' : 'south'}: the wind grows from 0 at the surface to a maximum of ${fmt(core.u, 0)} m/s near ${fmt(core.p / 100, 0)} hPa.`;

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'dT', label: 'Poleward temperature drop ΔT', min: 0, max: 80, step: 1, value: deltaT, unit: 'K', hint: 'The warm–cold contrast across the zone.', onChange: setDeltaT },
    { kind: 'slider', id: 'L', label: 'Width of the zone L', min: 500, max: 8000, step: 100, value: widthKm, unit: 'km', hint: 'Same contrast over a narrower zone = sharper gradient.', onChange: setWidth },
    { kind: 'slider', id: 'lat', label: 'Latitude |φ|', min: 15, max: 80, step: 1, value: latAbs, unit: '°', onChange: setLatAbs },
    { kind: 'select', id: 'hemi', label: 'Hemisphere', value: hemi, options: [{ value: 'N', label: 'Northern' }, { value: 'S', label: 'Southern' }], onChange: (v) => setHemi(v as 'N' | 'S') },
    { kind: 'slider', id: 'pt', label: 'Tropopause pressure', min: 150, max: 400, step: 10, value: pTropHpa, unit: 'hPa', onChange: setPTrop },
    { kind: 'slider', id: 'rev', label: 'Stratospheric reversal (illustrative)', min: 0, max: 1, step: 0.05, value: reversal, hint: '0 = no gradient above the tropopause (no jet maximum). An assumption, not a measurement.', onChange: setReversal },
  ];
  const presets: Preset[] = [
    { id: 'winter', label: 'Stronger contrast (winter-like)', description: 'Jets are stronger in winter, when the warm–cold contrast is larger (NWS). Values illustrative.', apply: () => setDeltaT(60) },
    { id: 'summer', label: 'Weaker contrast (summer-like)', description: 'Smaller contrast, weaker jet. Values illustrative.', apply: () => setDeltaT(25) },
    { id: 'none', label: 'No contrast', description: 'Uniform temperature: no thermal wind', apply: () => setDeltaT(0) },
  ];
  const readouts: Readout[] = [
    { label: 'Coriolis parameter f', value: coriolisParam(lat).toExponential(3), unit: 's⁻¹' },
    { label: 'Temperature gradient', value: fmt((deltaT / widthKm) * 1000, 2), unit: 'K per 1000 km' },
    { label: 'Shear per unit ln p', value: fmt(shear), unit: 'm/s' },
    { label: 'Wind at 500 hPa', value: fmt(zonalWind(50_000, q)), unit: 'm/s (westerly +)' },
    { label: 'Jet core', value: `${fmt(core.u)} m/s at ${fmt(core.p / 100, 0)} hPa` },
    { label: 'R_d (USSA 1976)', value: fmt(R_DRY, 2), unit: 'J kg⁻¹ K⁻¹', hint: 'R*/M = 8.31432 / 0.0289644' },
  ];
  const annotations = [
    'Warm air columns are thicker than cold ones, so pressure surfaces aloft slope down toward the pole; that slope is a pressure gradient that grows with height.',
    'Balanced by the Coriolis effect, it becomes a west wind that strengthens upward in both hemispheres, peaking near the tropopause where the jet stream sits.',
    'Double the temperature contrast and the wind doubles: that is why jets are strongest in winter.',
    'Educational demonstration, not a forecast.',
  ];

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} presets={presets} labels={{ value: labels, onChange: setLabels }} annotations={annotations}
      onReset={() => { setDeltaT(40); setWidth(4000); setLatAbs(45); setHemi('N'); setPTrop(250); setReversal(0.5); }}>
      <div className="sim-canvas-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ flex: '1 1 380px' }}>
          <LinePlot width={420} height={300} xLabel="westerly wind u (m/s)" yLabel="height as ln(p₀/p) (dimensionless)" xDomain={[Math.min(0, -uMax * 0.1), uMax * 1.1]} yDomain={[0, Math.log(P0 / P_TOP)]}
            ariaLabel={aria} hLines={labels ? [{ y: yTrop, label: `tropopause ${pTropHpa} hPa` }, { y: Math.log(2), label: '500 hPa', color: 'var(--text-dim)' }] : []}
            markers={[{ x: core.u, y: Math.log(P0 / core.p), label: labels ? 'jet core' : undefined }]}
            series={[{ points: prof.map((s) => [s.u, s.x] as [number, number]), color: 'var(--accent)', label: 'thermal wind' }]} />
        </div>
        <div style={{ flex: '1 1 260px', maxWidth: 320 }}><Columns deltaT={deltaT} labels={labels} poleRight /></div>
      </div>
      <p className="note">
        Related: the Coriolis effect at <a href="#/meteorology/motion?tab=coriolis">Meteorology → Motion</a> and the <a href="#/sim/geostrophic-wind">geostrophic-wind simulation</a>.
      </p>
    </SimShell>
  );
}
