/**
 * seasons: axial tilt → declination → day length, noon Sun height and daily-mean insolation (seasons.ts).
 * Clock: 1 fixed step = 1 day; at speed 1 the year advances 20 days per real second (t is shown in seconds of
 * model time, 86 400 s per day).
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import {
  EARTH, S0, declinationDeg, dayLengthHours, noonElevationDeg, dailyInsolation, insolationProfile, astronomicalSeason,
  perihelionAphelionRatio,
} from './seasons';

const spec = SPECS.find((s) => s.slug === 'seasons')!;
const DAY = 86_400;
const fmt = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const R = Math.PI / 180;

/** Side view of Earth in the plane containing the Sun and the axis: Sun to the left, axis leaning by δ. */
function EarthDiagram({ decl, lat, labels, aria }: { decl: number; lat: number; labels: boolean; aria: string }) {
  const W = 360, H = 300, cx = 200, cy = 150, r = 105;
  // axis direction: rotated from vertical toward the Sun (left) by δ
  const ax = -Math.sin(decl * R), ay = -Math.cos(decl * R);
  // a latitude circle seen edge-on: a chord perpendicular to the axis, offset r·sin φ along the axis
  const chord = (phi: number) => {
    const o = r * Math.sin(phi * R), half = r * Math.cos(phi * R);
    const mx = cx + ax * o, my = cy + ay * o, px = -ay, py = ax;
    return { x1: mx - px * half, y1: my - py * half, x2: mx + px * half, y2: my + py * half };
  };
  const eq = chord(0), obs = chord(lat);
  const sub = { x: cx - r, y: cy }; // the point facing the Sun is the subsolar point, at latitude δ
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
      <defs>
        <clipPath id="seasons-earth"><circle cx={cx} cy={cy} r={r} /></clipPath>
      </defs>
      {[-60, -30, 0, 30, 60].map((y) => <line key={y} x1={8} x2={70} y1={cy + y} y2={cy + y} stroke="#f5c542" strokeWidth={1.5} />)}
      {labels && <text x={8} y={24} fill="#f5c542" fontSize={12}>sunlight →</text>}
      <circle cx={cx} cy={cy} r={r} fill="#1d2a44" />
      <rect x={cx - r} y={cy - r} width={r} height={2 * r} fill="#3b6fb0" clipPath="url(#seasons-earth)" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--text-dim)" />
      <line x1={cx - ax * (r + 30)} y1={cy - ay * (r + 30)} x2={cx + ax * (r + 30)} y2={cy + ay * (r + 30)} stroke="var(--text)" strokeDasharray="4 3" />
      <line {...eq} stroke="var(--text-dim)" />
      <line {...obs} stroke="var(--accent)" strokeWidth={3} />
      <circle cx={sub.x} cy={sub.y} r={4} fill="#f5c542" />
      {labels && <>
        <text x={cx + ax * (r + 34)} y={cy + ay * (r + 34)} fill="var(--text)" fontSize={11} textAnchor="middle">N</text>
        <text x={eq.x2 + 4} y={eq.y2} fill="var(--text-dim)" fontSize={11}>equator</text>
        <text x={obs.x2 + 4} y={obs.y2 + 12} fill="var(--accent)" fontSize={11}>{fmt(lat, 0)}°</text>
        <text x={cx - r / 2} y={cy + r + 22} fill="var(--text-dim)" fontSize={11} textAnchor="middle">day side</text>
        <text x={cx + r / 2} y={cy + r + 22} fill="var(--text-dim)" fontSize={11} textAnchor="middle">night side</text>
        <text x={sub.x - 6} y={sub.y - 8} fill="#f5c542" fontSize={11} textAnchor="end">Sun overhead {fmt(decl)}°</text>
      </>}
    </svg>
  );
}

export default function SeasonsView() {
  const [days, setDays] = useState(Math.round(EARTH.yearDays / 4));
  const [tilt, setTilt] = useState(EARTH.tiltDeg);
  const [lat, setLat] = useState(50);
  const [labels, setLabels] = useState(true);

  const clock = useSimClock({ rate: 20 * DAY, dt: DAY, onStep: () => setDays((d) => (d + 1) % Math.round(EARTH.yearDays)) });

  const decl = declinationDeg(days, tilt);
  const N = dayLengthHours(lat, decl);
  const elev = noonElevationDeg(lat, decl);
  const Q = dailyInsolation(lat, decl, S0);
  const season = astronomicalSeason(days, lat);
  const hemi = lat >= 0 ? 'Northern' : 'Southern';

  const year: [number, number][] = Array.from({ length: 74 }, (_, i) => { const d = (i * EARTH.yearDays) / 73; return [d, dailyInsolation(lat, declinationDeg(d, tilt), S0)]; });
  const profile = insolationProfile(decl);
  const maxQ = Math.max(600, ...profile.map((p) => p[1]), ...year.map((p) => p[1]));

  const daylight = N >= 23.99 ? 'the Sun never sets (polar day)' : N <= 0.01 ? 'the Sun never rises (polar night)' : `${fmt(N)} hours of daylight`;
  const aria = `Day ${days} after the March equinox, tilt ${fmt(tilt)}°: the Sun is overhead at ${fmt(Math.abs(decl))}° ${decl >= 0 ? 'north' : 'south'}. At latitude ${fmt(lat, 0)}° it is ${season}, with ${daylight}, a noon Sun ${fmt(elev)}° above the horizon and ${fmt(Q, 0)} W/m² of daily-mean sunlight at the top of the atmosphere.`;

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'days', label: 'Days after March equinox', min: 0, max: Math.round(EARTH.yearDays) - 1, step: 1, value: days, unit: 'd', onChange: setDays },
    { kind: 'slider', id: 'tilt', label: 'Axial tilt ε', min: 0, max: 90, step: 0.1, value: tilt, unit: '°', hint: `Earth: ${EARTH.tiltDeg}° (NSSDCA).`, onChange: setTilt },
    { kind: 'slider', id: 'lat', label: 'Your latitude φ', min: -90, max: 90, step: 1, value: lat, unit: '°', hint: 'Positive = north.', onChange: setLat },
  ];
  const presets: Preset[] = [
    { id: 'june', label: 'June solstice', description: 'Sun overhead at the Tropic of Cancer', apply: () => setDays(Math.round(EARTH.yearDays / 4)) },
    { id: 'sept', label: 'September equinox', apply: () => setDays(Math.round(EARTH.yearDays / 2)) },
    { id: 'dec', label: 'December solstice', apply: () => setDays(Math.round((3 * EARTH.yearDays) / 4)) },
    { id: 'earth', label: `Earth tilt (${EARTH.tiltDeg}°)`, apply: () => setTilt(EARTH.tiltDeg) },
    { id: 'none', label: 'No tilt', description: 'Every day is an equinox: no seasons', apply: () => setTilt(0) },
    { id: 'sideways', label: 'Tilt 90° (hypothetical)', description: 'A planet on its side: each pole faces the Sun in turn', apply: () => setTilt(90) },
  ];
  const readouts: Readout[] = [
    { label: 'Sun overhead at (declination δ)', value: fmt(decl), unit: '°' },
    { label: `Season at ${fmt(lat, 0)}° (${hemi})`, value: season },
    { label: 'Day length', value: fmt(N, 2), unit: 'h' },
    { label: 'Noon Sun elevation', value: fmt(elev), unit: '°' },
    { label: 'Daily-mean insolation (top of atmosphere)', value: fmt(Q, 0), unit: 'W/m²' },
    { label: 'Perihelion ÷ aphelion sunlight (left out)', value: fmt(perihelionAphelionRatio(), 3), hint: '(aphelion/perihelion distance)², NSSDCA' },
  ];
  const annotations = [
    'Tilt, not distance, makes the seasons: the hemisphere leaning toward the Sun gets a higher noon Sun and longer days.',
    'Near the solstice the summer pole receives more daily-mean sunlight than the equator, because its Sun never sets.',
    'Set the tilt to 0 and the seasons vanish even though nothing else changes.',
    'Educational demonstration, not a forecast.',
  ];

  return (
    <SimShell spec={spec} clock={clock} onReset={() => setDays(0)} controls={controls} readouts={readouts} presets={presets}
      labels={{ value: labels, onChange: setLabels }} annotations={annotations}>
      <div className="sim-canvas-wrap" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ flex: '1 1 300px', maxWidth: 380 }}><EarthDiagram decl={decl} lat={lat} labels={labels} aria={aria} /></div>
        <div style={{ flex: '1 1 360px' }}>
          <LinePlot width={420} height={200} xLabel="latitude φ (°)" yLabel="daily-mean insolation (W/m²)" xDomain={[-90, 90]} yDomain={[0, maxQ * 1.05]}
            ariaLabel={`Daily-mean top-of-atmosphere insolation against latitude for day ${days}; the maximum is ${fmt(Math.max(...profile.map((p) => p[1])), 0)} W/m².`}
            vLines={[{ x: lat, label: 'you' }, { x: decl, label: 'Sun overhead', color: '#f5c542' }]}
            series={[{ points: profile, color: 'var(--accent)', label: `day ${days}` }]} />
          <LinePlot width={420} height={180} xLabel="days after March equinox (d)" yLabel="insolation at your latitude (W/m²)" xDomain={[0, EARTH.yearDays]} yDomain={[0, maxQ * 1.05]}
            ariaLabel={`Insolation through the year at latitude ${fmt(lat, 0)}°; today ${fmt(Q, 0)} W/m².`}
            markers={[{ x: days, y: Q, label: 'today' }]}
            series={[{ points: year, color: 'var(--accent)', label: `${fmt(lat, 0)}°` }]} />
        </div>
      </div>
      <p className="note">
        Related: explore other planets’ tilts and orbits in the <a href="#/meteorology/sandbox">insolation sandbox</a>.
      </p>
    </SimShell>
  );
}
