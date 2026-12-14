/**
 * relativistic-clocks view: clock A (preset or custom place) against reference clock B. All numbers come from clocksModel.
 * The sim clock runs in days of B's time; the dials show B's time of day and the accumulated A − B offset.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { CONSTANTS } from '@/core/constants/constants';
import { SPECS } from './specs';
import { circularSpeed, clockRate, fractionalOffset, microsecondsPerDay, offsetParts, type ClockPlace } from './clocksModel';

const spec = SPECS.find((s) => s.slug === 'relativistic-clocks')!;
const C = CONSTANTS.c.value;
type Body = 'earth' | 'sun' | 'ns';
const BODIES: Record<Body, { label: string; gm: number; R: number }> = {
  earth: { label: 'Earth', gm: CONSTANTS.GMearth.value, R: CONSTANTS.ReEarth.value },
  sun: { label: 'Sun', gm: CONSTANTS.GMsun.value, R: CONSTANTS.Rsun.value },
  ns: { label: 'Neutron star (illustrative: 1.4 solar masses, radius 12 km)', gm: 1.4 * CONSTANTS.GMsun.value, R: 12_000 },
};
const GPS_R = 26_560e3;
const LG_MIN_ALT = -3, LG_MIN_V = 0; // leftmost slider position = surface / at rest
const fmtUs = (v: number | null) => (v === null ? 'undefined' : Math.abs(v) >= 1e5 ? v.toExponential(3) : v.toFixed(Math.abs(v) < 10 ? 3 : 1));

export default function ClocksView() {
  const [body, setBody] = useState<Body>('earth');
  const [lgAlt, setLgAlt] = useState(Math.log10((GPS_R - CONSTANTS.ReEarth.value) / 1000));
  const [circular, setCircular] = useState(true);
  const [lgV, setLgV] = useState(Math.log10(250));
  const [ref, setRef] = useState<'ground' | 'far'>('ground');
  const [days, setDays] = useState(1);
  const clock = useSimClock({ dt: 1 / 240, rate: 0.25, onStep: () => {} });

  const B0 = BODIES[body];
  const altM = lgAlt <= LG_MIN_ALT ? 0 : 10 ** lgAlt * 1000;
  const r = B0.R + altM;
  const vSet = lgV <= LG_MIN_V ? 0 : Math.min(10 ** lgV, 0.999 * C);
  const v = circular ? circularSpeed(B0.gm, r) : vSet;
  const A: ClockPlace = { r, v, gm: B0.gm };
  const refFar = ref === 'far' || body !== 'earth';
  const B: ClockPlace = refFar ? { r: Infinity, v: 0, gm: B0.gm } : { r: B0.R, v: 0, gm: B0.gm };
  const bLabel = refFar ? 'a static clock far away' : 'a static clock on the ground (Earth’s equatorial radius, no rotation)';

  const usDay = microsecondsPerDay(A, B), parts = offsetParts(A, B), frac = fractionalOffset(A, B);
  const accum = usDay === null ? null : usDay * clock.t;

  const apply = (b: Body, alt: number, circ: boolean, speed: number, rf: 'ground' | 'far') => {
    setBody(b); setLgAlt(alt <= 0 ? LG_MIN_ALT : Math.log10(alt / 1000)); setCircular(circ); setLgV(speed <= 0 ? LG_MIN_V : Math.log10(speed)); setRef(rf); clock.reset();
  };
  const presets: Preset[] = [
    { id: 'gps', label: 'GPS satellite', description: 'r = 26,560 km, circular orbit speed', apply: () => apply('earth', GPS_R - CONSTANTS.ReEarth.value, true, 0, 'ground') },
    { id: 'air', label: 'Airliner (illustrative: 10 km up, 250 m/s)', apply: () => apply('earth', 10_000, false, 250, 'ground') },
    { id: 'iss', label: 'ISS-like orbit (illustrative 400 km altitude, circular speed)', apply: () => apply('earth', 400_000, true, 0, 'ground') },
    { id: 'ns', label: 'Neutron-star surface (illustrative 1.4 solar masses, radius 12 km)', description: 'Compared with a static clock far away', apply: () => apply('ns', 0, false, 0, 'far') },
  ];
  const controls: ControlDef[] = [
    { kind: 'select', id: 'body', label: 'Central body', value: body, options: (Object.keys(BODIES) as Body[]).map((k) => ({ value: k, label: BODIES[k].label })), onChange: (x) => { setBody(x as Body); clock.reset(); } },
    { kind: 'slider', id: 'alt', label: `Altitude of A above the surface (log scale; leftmost = surface): ${(altM / 1000).toPrecision(4)} km`, min: LG_MIN_ALT, max: 6, step: 0.01, value: lgAlt, unit: 'log₁₀ km', onChange: setLgAlt },
    { kind: 'toggle', id: 'circ', label: 'Circular orbit speed v = √(GM/r)', value: circular, onChange: setCircular },
    { kind: 'slider', id: 'v', label: `Speed of A (log scale; leftmost = at rest): ${v.toPrecision(4)} m/s`, min: LG_MIN_V, max: 8.47, step: 0.01, value: circular ? Math.log10(Math.max(v, 1)) : lgV, unit: 'log₁₀ m/s', onChange: (x) => { setCircular(false); setLgV(x); }, hint: 'Moving this slider switches off the circular-orbit speed.' },
    ...(body === 'earth' ? [{ kind: 'select' as const, id: 'ref', label: 'Reference clock B', value: ref, options: [{ value: 'ground', label: 'Ground (r = R_eE, v = 0)' }, { value: 'far', label: 'Far away (static)' }], onChange: (x: string) => setRef(x as 'ground' | 'far') }] : []),
    { kind: 'slider', id: 'days', label: 'Accumulate over', min: 1, max: 365, step: 1, value: days, unit: 'days', onChange: setDays },
  ];
  const readouts: Readout[] = [
    { label: 'A distance from centre r', value: (r / 1000).toPrecision(6), unit: 'km' },
    { label: 'A speed v', value: v.toPrecision(5), unit: 'm/s' },
    { label: 'Rate of A ÷ rate of B', value: frac === null ? 'undefined' : `1 ${frac >= 0 ? '+' : '−'} ${Math.abs(frac).toExponential(4)}` },
    { label: 'A gains per day of B', value: fmtUs(usDay), unit: 'µs/day', hint: 'Negative: A loses time against B. Exact formula.' },
    { label: 'Gravity part (weak field)', value: fmtUs(parts.gravity), unit: 'µs/day' },
    { label: 'Speed part (weak field)', value: fmtUs(parts.velocity), unit: 'µs/day' },
    { label: `Offset after ${days} day${days > 1 ? 's' : ''}`, value: fmtUs(usDay === null ? null : usDay * days), unit: 'µs' },
    { label: 'Offset since the clocks started', value: fmtUs(accum), unit: 'µs' },
  ];

  const canvasRef = useCanvas2D((ctx, { width, height }) => {
    const acc = themeColor('--accent', '#6fd3ff'), dim = themeColor('--text-dim', '#999'), txt = themeColor('--text', '#ddd');
    const rad = Math.min(width / 4 - 10, height / 2 - 26);
    const ang = (clock.t % 1) * Math.PI * 2;
    [['A', width / 4], ['B', (3 * width) / 4]].forEach(([name, cx]) => {
      const x = cx as number, y = rad + 8;
      ctx.strokeStyle = dim; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
      for (let h = 0; h < 24; h++) { const a = (h / 24) * Math.PI * 2; const k = h % 6 === 0 ? 0.82 : 0.9; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * rad * k, y - Math.cos(a) * rad * k); ctx.lineTo(x + Math.sin(a) * rad, y - Math.cos(a) * rad); ctx.stroke(); }
      ctx.strokeStyle = acc; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang) * rad * 0.8, y - Math.cos(ang) * rad * 0.8); ctx.stroke();
      ctx.fillStyle = txt; ctx.font = '12px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(name === 'A' ? `A: ${accum === null ? 'undefined' : `${accum >= 0 ? '+' : '−'}${fmtUs(Math.abs(accum))} µs`}` : `B: day ${clock.t.toFixed(2)}`, x, y + rad + 16);
    });
  }, [clock.t, accum]);

  const R = B0.R, alts = Array.from({ length: 121 }, (_, i) => R * 10 ** (-2 + (i / 120) * 4));
  const curve = (f: (a: ClockPlace) => number | null) => alts.map((h) => { const a = { r: R + h, v: circularSpeed(B0.gm, R + h), gm: B0.gm }; return [h / 1000, f(a) ?? NaN] as [number, number]; });
  const rateA = clockRate(A);
  const aria = rateA === null ? 'Clock A is at an undefined place (inside the Schwarzschild radius or at light speed).'
    : `After ${clock.t.toFixed(2)} days of clock B (${bLabel}), clock A at ${(altM / 1000).toPrecision(3)} km altitude above ${body === 'ns' ? 'the neutron star' : B0.label} moving at ${v.toPrecision(3)} m/s is ${accum! >= 0 ? 'ahead' : 'behind'} by ${fmtUs(Math.abs(accum!))} microseconds.`;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="days" controls={controls} readouts={readouts} presets={presets}
      annotations={[
        `Clock B is ${bLabel}.`,
        'Both dials turn once per day of B’s time; the difference between them is far too small to see on a dial, so it is printed below dial A.',
        'Gravity part: positive when A is higher in the gravity well than B. Speed part: negative when A moves faster than B.',
      ]}>
      <canvas ref={canvasRef} className="sim-canvas" style={{ width: '100%', aspectRatio: '2 / 1', minHeight: 160 }} role="img" aria-label={aria} />
      <LinePlot width={640} height={240} xLog xLabel="altitude of a circular orbit (km)" yLabel="A − B (µs/day)" legend="br"
        ariaLabel={`Offset against ${refFar ? 'a far-away clock' : 'a ground clock'} for circular orbits around ${B0.label}: gravity part, speed part and total versus altitude.`}
        vLines={body === 'earth' ? [{ x: (GPS_R - R) / 1000, label: 'GPS r = 26,560 km' }] : []}
        markers={circular && usDay !== null && altM > 0 ? [{ x: altM / 1000, y: usDay, label: 'A' }] : []}
        series={[
          { points: curve((a) => offsetParts(a, B).gravity), color: 'var(--warn)', dashed: true, label: 'gravity part' },
          { points: curve((a) => offsetParts(a, B).velocity), color: 'var(--text-dim)', dashed: true, label: 'speed part' },
          { points: curve((a) => microsecondsPerDay(a, B)), color: 'var(--accent)', label: 'total (exact)' },
        ]} />
    </SimShell>
  );
}
