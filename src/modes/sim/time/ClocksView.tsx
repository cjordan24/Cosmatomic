/**
 * relativistic-clocks view: clock A (preset or custom place) against reference clock B. All numbers come from clocksModel.
 * The sim clock runs in days of B's time; the dials show B's time of day and the accumulated A − B offset.
 *
 * Phase 32: a 3D scene (./Clocks3D, lazy) shows the body, A on its orbit and B; elapsed time can be scrubbed; the
 * gravity and speed effects can be switched off one at a time (each alone uses the weak-field part; both together use
 * the exact rate). The 2D dials are the fallback without WebGL. Starts paused. Entries (`do=`): speed, gravity, gps.
 */
import { lazy, Suspense, useEffect, useState } from 'react';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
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
const Clocks3D = lazy(() => import('./Clocks3D'));
const BODY_COLOR: Record<Body, string> = { earth: '#2f6db5', sun: '#f0b030', ns: '#9aa4c8' };
type Entry = 'explore' | 'speed' | 'gravity' | 'gps';
const fmtUs = (v: number | null) => (v === null ? 'undefined' : Math.abs(v) >= 1e5 ? v.toExponential(3) : v.toFixed(Math.abs(v) < 10 ? 3 : 1));

export default function ClocksView() {
  const q = useSimQuery();
  const entry = q.str('do', 'explore', ['explore', 'speed', 'gravity', 'gps']) as Entry;
  const [body, setBody] = useState<Body>(() => q.str('body', 'earth', ['earth', 'sun', 'ns']) as Body);
  // the address holds plain units (km, m/s) so a reload lands on exactly the same orbit; the sliders work in log units
  const altKm0 = entry === 'speed' ? 0 : entry === 'gravity' ? 20_000 : (GPS_R - CONSTANTS.ReEarth.value) / 1000;
  const [lgAlt, setLgAlt] = useState(() => { const km = q.num('alt', altKm0, 0, 1e6); return km <= 10 ** LG_MIN_ALT ? LG_MIN_ALT : Math.log10(km); });
  const [circular, setCircular] = useState(() => q.flag('circ', entry === 'explore' || entry === 'gps'));
  const [lgV, setLgV] = useState(() => { const ms = q.num('v', entry === 'speed' ? 7_000 : entry === 'gravity' ? 0 : 250, 0, 2.9e8); return ms <= 1 ? LG_MIN_V : Math.log10(ms); });
  const [ref, setRef] = useState<'ground' | 'far'>(() => q.str('ref', 'ground', ['ground', 'far']) as 'ground' | 'far');
  const [days, setDays] = useState(1);
  const [gravityOn, setGravityOn] = useState(() => q.flag('g', entry !== 'speed'));
  const [speedOn, setSpeedOn] = useState(() => q.flag('s', entry !== 'gravity'));
  const [elapsed, setElapsed] = useState(() => q.num('t', 0, 0, 365));
  const [flatView, setFlatView] = useState(false);
  const has3D = use3DAvailable();
  const clock = useSimClock({ dt: 1 / 240, rate: 0.25, autoplay: false, onStep: (dt) => setElapsed((e) => Math.min(365, e + dt)) });
  useEffect(() => {
    const km = lgAlt <= LG_MIN_ALT ? 0 : 10 ** lgAlt, ms = lgV <= LG_MIN_V ? 0 : 10 ** lgV;
    q.write({ body, alt: Number(km.toPrecision(6)), circ: circular, v: circular ? null : Number(ms.toPrecision(6)), ref, g: gravityOn, s: speedOn, t: Math.round(elapsed * 100) / 100 }, { body: 'earth', ref: 'ground', t: 0 });
  }, [body, lgAlt, circular, lgV, ref, gravityOn, speedOn, Math.round(elapsed * 100)]); // eslint-disable-line react-hooks/exhaustive-deps

  const B0 = BODIES[body];
  const altM = lgAlt <= LG_MIN_ALT ? 0 : 10 ** lgAlt * 1000;
  const r = B0.R + altM;
  const vSet = lgV <= LG_MIN_V ? 0 : Math.min(10 ** lgV, 0.999 * C);
  const v = circular ? circularSpeed(B0.gm, r) : vSet;
  const A: ClockPlace = { r, v, gm: B0.gm };
  const refFar = ref === 'far' || body !== 'earth';
  const B: ClockPlace = refFar ? { r: Infinity, v: 0, gm: B0.gm } : { r: B0.R, v: 0, gm: B0.gm };
  const bLabel = refFar ? 'a static clock far away' : 'a static clock on the ground (Earth’s equatorial radius, no rotation)';

  const usDayExact = microsecondsPerDay(A, B), parts = offsetParts(A, B), frac = fractionalOffset(A, B);
  // with one effect switched off the offset is the other effect's weak-field part alone
  const usDay = gravityOn && speedOn ? usDayExact : usDayExact === null ? null : (gravityOn ? parts.gravity : 0) + (speedOn ? parts.velocity : 0);
  const effects = gravityOn && speedOn ? 'both effects (exact)' : gravityOn ? 'gravity effect only' : speedOn ? 'speed effect only' : 'no effect switched on';
  const accum = usDay === null ? null : usDay * elapsed;

  const apply = (b: Body, alt: number, circ: boolean, speed: number, rf: 'ground' | 'far') => {
    setBody(b); setLgAlt(alt <= 0 ? LG_MIN_ALT : Math.log10(alt / 1000)); setCircular(circ); setLgV(speed <= 0 ? LG_MIN_V : Math.log10(speed)); setRef(rf); clock.reset(); setElapsed(0);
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
    { kind: 'slider', id: 'elapsed', label: 'Elapsed time on clock B (scrub)', min: 0, max: 10, step: 0.01, value: Math.min(elapsed, 10), unit: 'days', onChange: (x) => { clock.pause(); setElapsed(x); } },
    { kind: 'toggle', id: 'g', label: 'Include the gravity effect', value: gravityOn, onChange: setGravityOn },
    { kind: 'toggle', id: 's', label: 'Include the speed effect', value: speedOn, onChange: setSpeedOn },
    ...(has3D ? [{ kind: 'toggle', id: 'flat', label: 'Show the flat dials instead of 3D', value: flatView, onChange: setFlatView } as ControlDef] : []),
  ];
  const readouts: Readout[] = [
    { label: 'A distance from centre r', value: (r / 1000).toPrecision(6), unit: 'km' },
    { label: 'A speed v', value: v.toPrecision(5), unit: 'm/s' },
    { label: 'Rate of A ÷ rate of B', value: frac === null ? 'undefined' : `1 ${frac >= 0 ? '+' : '−'} ${Math.abs(frac).toExponential(4)}` },
    { label: 'A gains per day of B', value: fmtUs(usDay), unit: 'µs/day', hint: 'Negative: A loses time against B. Exact formula when both effects are on.' },
    { label: 'Effects included', value: effects },
    { label: 'Gravity part (weak field)', value: fmtUs(parts.gravity), unit: 'µs/day' },
    { label: 'Speed part (weak field)', value: fmtUs(parts.velocity), unit: 'µs/day' },
    { label: `Offset after ${days} day${days > 1 ? 's' : ''}`, value: fmtUs(usDay === null ? null : usDay * days), unit: 'µs' },
    { label: 'Elapsed on B', value: elapsed.toFixed(2), unit: 'days' },
    { label: 'Offset since the clocks started', value: fmtUs(accum), unit: 'µs' },
  ];

  const canvasRef = useCanvas2D((ctx, { width, height }) => {
    const acc = themeColor('--accent', '#6fd3ff'), dim = themeColor('--text-dim', '#999'), txt = themeColor('--text', '#ddd');
    const rad = Math.min(width / 4 - 10, height / 2 - 26);
    const ang = (elapsed % 1) * Math.PI * 2;
    [['A', width / 4], ['B', (3 * width) / 4]].forEach(([name, cx]) => {
      const x = cx as number, y = rad + 8;
      ctx.strokeStyle = dim; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
      for (let h = 0; h < 24; h++) { const a = (h / 24) * Math.PI * 2; const k = h % 6 === 0 ? 0.82 : 0.9; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * rad * k, y - Math.cos(a) * rad * k); ctx.lineTo(x + Math.sin(a) * rad, y - Math.cos(a) * rad); ctx.stroke(); }
      ctx.strokeStyle = acc; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang) * rad * 0.8, y - Math.cos(ang) * rad * 0.8); ctx.stroke();
      ctx.fillStyle = txt; ctx.font = '12px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(name === 'A' ? `A: ${accum === null ? 'undefined' : `${accum >= 0 ? '+' : '−'}${fmtUs(Math.abs(accum))} µs`}` : `B: day ${elapsed.toFixed(2)}`, x, y + rad + 16);
    });
  }, [elapsed, accum]);

  const R = B0.R, alts = Array.from({ length: 121 }, (_, i) => R * 10 ** (-2 + (i / 120) * 4));
  const curve = (f: (a: ClockPlace) => number | null) => alts.map((h) => { const a = { r: R + h, v: circularSpeed(B0.gm, R + h), gm: B0.gm }; return [h / 1000, f(a) ?? NaN] as [number, number]; });
  const rateA = clockRate(A);
  const aria = rateA === null ? 'Clock A is at an undefined place (inside the Schwarzschild radius or at light speed).'
    : `After ${elapsed.toFixed(2)} days of clock B (${bLabel}), clock A at ${(altM / 1000).toPrecision(3)} km altitude above ${body === 'ns' ? 'the neutron star' : B0.label} moving at ${v.toPrecision(3)} m/s is ${accum! >= 0 ? 'ahead' : 'behind'} by ${fmtUs(Math.abs(accum!))} microseconds (${effects}).`;
  const angle = (v / r) * elapsed * 86_400;
  const dials = <canvas ref={canvasRef} className="sim-canvas" style={{ width: '100%', aspectRatio: '2 / 1', minHeight: 160 }} role="img" aria-label={aria} />;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="days" onReset={() => setElapsed(0)} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        `Clock B is ${bLabel}.`,
        'Both dials turn once per day of B’s time; the difference between them is far too small to see on a dial, so it is printed below dial A.',
        'Gravity part: positive when A is higher in the gravity well than B. Speed part: negative when A moves faster than B.',
        'In 3D: the orange arrow at A is the gravity part, the grey arrow the speed part, each scaled to the larger. Switch either effect off to see the other alone.',
      ]}>
      <div className="clocks-wrap" data-renderer={has3D && !flatView ? '3d' : '2d'}>
        {has3D && !flatView ? (
          <Suspense fallback={dials}>
            <Clocks3D description={`${aria} Distances above the surface are drawn on a log scale; sizes are not to scale.`} fallback={dials}
              rOverR={r / B0.R} angle={angle} refFar={refFar} gravity={gravityOn ? parts.gravity : null} velocity={speedOn ? parts.velocity : null}
              labelA={`A ${accum === null ? 'undefined' : `${accum >= 0 ? '+' : '−'}${fmtUs(Math.abs(accum))} µs`}`} labelB={refFar ? 'B (far away)' : `B day ${elapsed.toFixed(2)}`}
              bodyColor={BODY_COLOR[body]} />
          </Suspense>
        ) : dials}
      </div>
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
