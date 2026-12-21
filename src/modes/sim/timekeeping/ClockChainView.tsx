/**
 * clock-chain view (Phase 32, Stage 7, time/keeping). #/time/clock-chain
 *
 * Five parts of one chain, one per `do=` entry:
 *   second    count a caesium oscillator up to a displayed second (zoom: atom → cavity → counter → display)
 *   utc       TAI, UTC and a GPS-style scale across one leap-second boundary (positive, or a hypothetical negative one)
 *   gps       the satellite clock correction with the gravity and motion terms switched on and off
 *   calendar  one event (a Julian Day Number) shown in the Gregorian and Julian calendars, with its weekday
 *   tick      one tick from a pendulum and escapement, or a quartz crystal and divider, to the dial
 * Address (shareable): do, and per part z/e, s/neg/gps, g/m/d, jd/cal, tb/L/k/q. Nothing personal is kept.
 * Statements about the world are quoted from the concept pages at runtime (ConceptQuote).
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { ConceptQuote } from './ConceptQuote';
import {
  CS_HZ, DIVIDER_STAGES, ILLUSTRATIVE_TAI_MINUS_GPS, JDN_MAX, JDN_MIN, MONTHS, PENDULUM_STEPS, QUARTZ_HZ, QUARTZ_STEPS, WEEKDAYS,
  calendarGap, countCycles, counterDigits, daysInMonth, dialGainPerDay, dividerHz, fmtDate, gpsTerms, gregorianToJdn, jdnToGregorian,
  jdnToJulian, julianToJdn, lengthForTick, lightMetres, pendulumPeriod, readScales, weekday, type LeapSign, type YMD,
} from './clockChainModel';
import type { ChainState, Part } from './ClockChain3D';
import './timekeeping.css';

const spec = SPECS.find((s) => s.slug === 'clock-chain')!;
const ClockChain3D = lazy(() => import('./ClockChain3D'));

const PARTS: Part[] = ['second', 'utc', 'gps', 'calendar', 'tick'];
const PART_LABEL: Record<Part, string> = { second: 'Count to a second', utc: 'TAI, UTC and GPS time', gps: 'Satellite clock correction', calendar: 'One date, several calendars', tick: 'Follow one tick' };
const ZOOM = ['Caesium-133 atom', 'Microwave cavity (oscillator)', 'Counter', 'Seconds display'] as const;
const L_TICK = Math.round(lengthForTick(1) * 1000) / 1000; // 0.994 m: one swing per second
const D = { z: 0, e: -9, s: -1.5, neg: false, gps: true, g: true, m: true, d: 1, jd: 2_299_161, cal: 'gregorian', tb: 'pendulum', L: L_TICK, k: 0, q: 0 } as const;
type Cal = 'gregorian' | 'julian';
type Timebase = 'pendulum' | 'quartz';

const fmtInt = (n: number) => Math.round(n).toLocaleString('en-GB').replace(/,/g, ' ');
const fmtSig = (v: number, d = 3) => (Math.abs(v) >= 1e4 || (v !== 0 && Math.abs(v) < 1e-3) ? v.toExponential(d) : v.toFixed(d));
const fmtTime = (t: number) => (t < 1e-6 ? `${(t * 1e9).toPrecision(3)} ns` : t < 1e-3 ? `${(t * 1e6).toPrecision(3)} µs` : t < 1 ? `${(t * 1e3).toPrecision(3)} ms` : `${t.toPrecision(3)} s`);

export default function ClockChainView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'second', PARTS) as Part);
  const [part, setPart] = useState<Part>(entry);
  const [z, setZ] = useState(() => Math.round(q.num('z', D.z, 0, 3)));
  const [e, setE] = useState(() => q.num('e', D.e, -10, 1));
  const [s, setS] = useState(() => q.num('s', D.s, -5, 5));
  const [neg, setNeg] = useState(() => q.flag('neg', D.neg));
  const [showGps, setShowGps] = useState(() => q.flag('gps', D.gps));
  const [gOn, setGOn] = useState(() => q.flag('g', D.g));
  const [mOn, setMOn] = useState(() => q.flag('m', D.m));
  const [days, setDays] = useState(() => q.num('d', D.d, 0, 7));
  const [jd, setJd] = useState(() => Math.round(q.num('jd', D.jd, JDN_MIN, JDN_MAX)));
  const [cal, setCal] = useState<Cal>(() => q.str('cal', D.cal, ['gregorian', 'julian']) as Cal);
  const [tb, setTb] = useState<Timebase>(() => q.str('tb', D.tb, ['pendulum', 'quartz']) as Timebase);
  const [L, setL] = useState(() => q.num('L', D.L, 0.1, 2));
  const [k, setK] = useState(() => Math.round(q.num('k', D.k, 0, 4)));
  const [qs, setQs] = useState(() => Math.round(q.num('q', D.q, 0, DIVIDER_STAGES)));
  const [pt, setPt] = useState(0); // pendulum / quartz animation time (s)
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    q.write({ do: part, z, e: Math.round(e * 10) / 10, s: Math.round(s * 10) / 10, neg, gps: showGps, g: gOn, m: mOn, d: Math.round(days * 10) / 10, jd, cal, tb, L: Math.round(L * 1000) / 1000, k, q: qs },
      { do: 'second', ...D } as Record<string, string | number | boolean>);
  }, [part, z, e, s, neg, showGps, gOn, mOn, days, jd, cal, tb, L, k, qs]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry === 'second') return;
    const el = document.getElementById(`tk-${entry}-h`);
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const clock = useSimClock({ dt: 1 / 30, rate: 1, autoplay: false, onStep: (dt) => {
    if (part === 'tick') setPt((t) => t + dt);
    else if (part === 'gps') setDays((d) => Math.min(7, d + dt));
    else if (part === 'utc') setS((x) => (x + dt > 5 ? -5 : x + dt));
    else if (part === 'second') setE((x) => Math.min(1, x + dt * 0.5));
  } });

  // ---- second
  const elapsed = 10 ** e;
  const count = useMemo(() => countCycles(elapsed), [elapsed]);
  // ---- utc
  const sign: LeapSign = neg ? 'negative' : 'positive';
  const scales = useMemo(() => readScales(s, sign), [s, sign]);
  // ---- gps
  const terms = useMemo(() => gpsTerms(gOn, mOn), [gOn, mOn]);
  const accumulated = terms.total * days;
  // ---- calendar
  const greg = jdnToGregorian(jd), jul = jdnToJulian(jd), dow = weekday(jd), gap = calendarGap(jd);
  const [form, setForm] = useState<YMD>(() => (cal === 'gregorian' ? greg : jul));
  useEffect(() => { setForm(cal === 'gregorian' ? jdnToGregorian(jd) : jdnToJulian(jd)); }, [jd, cal]);
  const applyForm = (f: YMD) => {
    const y = Math.max(-4712, Math.min(9999, Math.round(f.y))), m = Math.max(1, Math.min(12, Math.round(f.m)));
    const d = Math.max(1, Math.min(daysInMonth(y, m, cal), Math.round(f.d)));
    const n = cal === 'gregorian' ? gregorianToJdn({ y, m, d }) : julianToJdn({ y, m, d });
    setJd(Math.max(JDN_MIN, Math.min(JDN_MAX, n)));
  };
  const moveDays = (n: number) => setJd((j) => Math.max(JDN_MIN, Math.min(JDN_MAX, j + n)));
  // ---- tick
  const T = pendulumPeriod(L), swing = T / 2;
  const ticks = Math.floor(pt / swing);
  const angle = 0.18 * Math.cos((2 * Math.PI * pt) / T);
  const gain = dialGainPerDay(L);
  const steps = tb === 'pendulum' ? PENDULUM_STEPS : QUARTZ_STEPS;
  const qHz = dividerHz(qs);
  const qPulses = Math.floor(pt); // one pulse per second after the full chain

  const state: ChainState = {
    part,
    second: { zoom: z, cycles: count.cycles, seconds: count.seconds, inSecond: count.inSecond, digits: counterDigits(count.inSecond), phase: (elapsed * CS_HZ) % 1 },
    utc: { r: scales, sign, showGps },
    gps: { gravityOn: gOn, motionOn: mOn, gravity: terms.gravity, motion: terms.motion, total: terms.total, days },
    calendar: { jd, dow },
    tick: { timebase: tb, step: k, angle, ticks, L, stages: qs, pulses: qPulses },
  };

  const description = (() => {
    switch (part) {
      case 'second': return `Zoomed to the ${ZOOM[z].toLowerCase()}. After ${fmtTime(elapsed)} the counter has counted ${fmtInt(count.cycles)} cycles of the ${fmtInt(CS_HZ)} hertz reference: ${count.seconds} whole seconds shown, ${fmtInt(count.inSecond)} cycles into the next.`;
      case 'utc': return `Three time-scale rails. At ${s.toFixed(1)} s from the boundary, TAI reads ${scales.tai}, UTC reads ${scales.utc}${showGps ? ` and the GPS-style scale reads ${scales.gps}` : ''}. TAI minus UTC is ${scales.taiMinusUtc} s. ${neg ? 'Hypothetical negative leap second: 23:59:59 is skipped.' : 'Positive leap second: UTC shows 23:59:60.'}`;
      case 'gps': return `Satellite clock and ground clock. Gravity term ${gOn ? 'on' : 'off'}, motion term ${mOn ? 'on' : 'off'}. The satellite clock gains ${terms.total.toFixed(2)} microseconds per day; after ${days.toFixed(1)} days, ${accumulated.toFixed(1)} microseconds.`;
      case 'calendar': return `A ring of days, seven to a turn, with the event marked: Julian Day Number ${jd}, ${WEEKDAYS[dow]}, Gregorian ${fmtDate(greg)}, Julian calendar ${fmtDate(jul)}.`;
      case 'tick': return tb === 'pendulum'
        ? `Pendulum ${L.toFixed(3)} m long, period ${T.toFixed(3)} s, ${ticks} ticks so far. Step ${k + 1}: ${steps[k]}.`
        : `Quartz chain: ${QUARTZ_HZ} hertz crystal, ${qs} halving stages passed, ${qHz} hertz at that point. Step ${k + 1}: ${steps[k]}.`;
    }
  })();

  const choose = (p: Part) => { clock.pause(); setPart(p); };
  const reset = () => {
    clock.pause(); setZ(D.z); setE(D.e); setS(D.s); setNeg(D.neg); setShowGps(D.gps); setGOn(D.g); setMOn(D.m); setDays(D.d);
    setJd(D.jd); setCal(D.cal); setTb(D.tb); setL(D.L); setK(D.k); setQs(D.q); setPt(0); setFlat(false);
  };

  let controls: ControlDef[] = [];
  let readouts: Readout[] = [];
  let presets: Preset[] = [];
  let annotations: string[] = [];
  let panel: ReactNode = null;
  switch (part) {
    case 'second':
      controls = [
        { kind: 'slider', id: 'z', label: 'Zoom level', min: 0, max: 3, step: 1, value: z, onChange: setZ, hint: ZOOM[z] },
        { kind: 'slider', id: 'e', label: 'Elapsed time (log₁₀ s)', min: -10, max: 1, step: 0.1, value: Math.round(e * 10) / 10, onChange: setE, hint: fmtTime(elapsed) },
      ];
      readouts = [
        { label: 'Reference frequency', value: fmtInt(CS_HZ), unit: 'Hz' },
        { label: 'Counts per displayed second', value: fmtInt(CS_HZ) },
        { label: 'One period', value: (1e9 / CS_HZ).toFixed(4), unit: 'ns' },
        { label: 'Cycles counted', value: fmtInt(count.cycles) },
        { label: 'Seconds displayed', value: String(count.seconds), unit: 's' },
      ];
      presets = [
        { id: 'one', label: 'One period', apply: () => { setE(-9.9); setZ(2); } },
        { id: 'sec', label: 'Exactly one second', apply: () => { setE(0); setZ(3); } },
        { id: 'ten', label: 'Ten seconds', apply: () => { setE(1); setZ(3); } },
      ];
      annotations = ['Zoom from the atom to the display with the Zoom slider.', 'Drag the elapsed time: the counter rolls over at 9 192 631 770 and the display adds one second.'];
      panel = (
        <section className="tk-panel" aria-labelledby="tk-second-h">
          <h3 id="tk-second-h" tabIndex={-1}>Count an oscillator up to one second</h3>
          <ConceptQuote slug="atomic-clocks-and-the-si-second" find="9 192 631 770 Hz" testid="clock-chain-second-quote" />
          <div className="tk-result" role="status" data-testid="clock-chain-second-result">
            <p>Zoomed to: <strong>{ZOOM[z]}</strong>. After <strong>{fmtTime(elapsed)}</strong>, the counter holds <strong>{fmtInt(count.inSecond)}</strong> of {fmtInt(CS_HZ)} cycles;
              the display shows <strong data-testid="clock-chain-seconds">{count.seconds} s</strong>. {fmtInt(count.toNext)} more cycles bring the next second.</p>
            <p className="note">The model’s calculation: seconds = ⌊cycles ÷ 9 192 631 770⌋. Units: hertz (cycles per second), seconds.</p>
          </div>
          <div className="chip-row">
            <button className="chip" onClick={() => setZ((v) => Math.min(3, v + 1))} disabled={z >= 3}>Next step: zoom out to the {ZOOM[Math.min(3, z + 1)].toLowerCase()}</button>
          </div>
          <ConceptQuote slug="atomic-clocks-and-the-si-second" find="radioactive decay" />
        </section>
      );
      break;
    case 'utc':
      controls = [
        { kind: 'slider', id: 's', label: 'Instant (TAI seconds from the boundary)', min: -5, max: 5, step: 0.1, value: Math.round(s * 10) / 10, unit: 's', onChange: setS },
        { kind: 'select', id: 'neg', label: 'Leap second', value: sign, options: [{ value: 'positive', label: 'Inserted (positive)' }, { value: 'negative', label: 'Removed (negative; hypothetical, never used)' }], onChange: (v) => setNeg(v === 'negative') },
        { kind: 'toggle', id: 'gps', label: 'Show the GPS-style scale (illustrative offset)', value: showGps, onChange: setShowGps },
      ];
      readouts = [
        { label: 'TAI', value: scales.tai },
        { label: 'UTC', value: scales.utc },
        ...(showGps ? [{ label: 'GPS-style (illustrative)', value: scales.gps }] : []),
        { label: 'TAI − UTC', value: String(scales.taiMinusUtc), unit: 's' },
        ...(showGps ? [{ label: 'GPS-style − UTC (illustrative)', value: String(scales.gpsMinusUtc), unit: 's' }] : []),
      ];
      presets = [
        { id: 'in', label: 'Inside the inserted second', apply: () => { setNeg(false); setS(-0.5); } },
        { id: 'after', label: 'Just after the boundary', apply: () => setS(0.5) },
        { id: 'negative', label: 'Hypothetical negative leap second', apply: () => { setNeg(true); setS(-0.5); } },
      ];
      annotations = ['Slide the instant across the boundary: TAI and the GPS-style scale run on; UTC repeats a second (23:59:60) or skips one.', 'All three rails advance together: only the labels jump.'];
      panel = (
        <section className="tk-panel" aria-labelledby="tk-utc-h">
          <h3 id="tk-utc-h" tabIndex={-1}>Line up TAI, UTC and GPS-style time</h3>
          <div className="tk-result" role="status" data-testid="clock-chain-utc-result">
            <dl>
              <dt>TAI</dt><dd>{scales.tai}</dd>
              <dt>UTC</dt><dd data-testid="clock-chain-utc-label">{scales.utc}{scales.inLeap ? ' (the inserted second)' : ''}</dd>
              {showGps && <><dt>GPS-style</dt><dd>{scales.gps} <span className="tk-tag warn">illustrative offset</span></dd></>}
              <dt>TAI − UTC</dt><dd data-testid="clock-chain-utc-offset">{scales.taiMinusUtc} s</dd>
            </dl>
            <p className="note">{neg
              ? 'Hypothetical: a negative leap second would skip 23:59:59, taking TAI − UTC from 37 s to 36 s (the mechanism’s arithmetic; none has ever been used).'
              : `After the boundary TAI − UTC is 37 s, the value the concept page gives from 1 January 2017. The 36 s before it is the model’s arithmetic (37 minus the one inserted second); placing the inserted second here is illustrative.`}
              {showGps && ` The GPS-style scale is set once and adds no leap seconds; its fixed offset TAI − ${ILLUSTRATIVE_TAI_MINUS_GPS} s is illustrative.`}</p>
          </div>
          <ConceptQuote slug="coordinated-universal-time" find="TAI is currently 37 seconds" testid="clock-chain-utc-quote" />
          <ConceptQuote slug="coordinated-universal-time" find={neg ? 'negative leap second' : 'Bulletin C 72'} />
          <ConceptQuote slug="coordinated-universal-time" find="continuous UTC" />
        </section>
      );
      break;
    case 'gps':
      controls = [
        { kind: 'toggle', id: 'g', label: 'Gravity term (higher up, clock runs faster)', value: gOn, onChange: setGOn },
        { kind: 'toggle', id: 'm', label: 'Motion term (moving, clock runs slower)', value: mOn, onChange: setMOn },
        { kind: 'slider', id: 'd', label: 'Days elapsed', min: 0, max: 7, step: 0.1, value: Math.round(days * 10) / 10, unit: 'd', onChange: setDays },
      ];
      readouts = [
        { label: 'Gravity term (model)', value: gOn ? `+${terms.gravity.toFixed(2)}` : 'off', unit: gOn ? 'µs/day' : undefined },
        { label: 'Motion term (model)', value: mOn ? terms.motion.toFixed(2) : 'off', unit: mOn ? 'µs/day' : undefined },
        { label: 'Combined correction', value: terms.total.toFixed(2), unit: 'µs/day' },
        { label: 'Rate offset to remove', value: fmtSig(terms.fraction, 4) },
        { label: 'Accumulated', value: accumulated.toFixed(1), unit: 'µs' },
      ];
      presets = [
        { id: 'both', label: 'Both terms', apply: () => { setGOn(true); setMOn(true); } },
        { id: 'grav', label: 'Gravity only', apply: () => { setGOn(true); setMOn(false); } },
        { id: 'motion', label: 'Motion only', apply: () => { setGOn(false); setMOn(true); } },
      ];
      annotations = ['Switch each term off in turn: the arrows and the correction change.', 'Play runs the days on: the satellite clock drifts ahead of the ground clock.'];
      panel = (
        <section className="tk-panel" aria-labelledby="tk-gps-h">
          <h3 id="tk-gps-h" tabIndex={-1}>Correct a satellite clock for relativity</h3>
          <div className="tk-result" role="status" data-testid="clock-chain-gps-result">
            <p>Combined correction: <strong data-testid="clock-chain-gps-total">{terms.total >= 0 ? '+' : ''}{terms.total.toFixed(2)} µs/day</strong> (satellite clock ahead of the ground clock{!gOn && !mOn ? '; both terms off' : ''}).
              After {days.toFixed(1)} days: {accumulated.toFixed(1)} µs, the time light takes to cross {(lightMetres(Math.abs(accumulated)) / 1000).toFixed(2)} km.</p>
            <p className="note">The model’s calculation (relativistic-clocks model, circular orbit at 26 559.71 km): gravity +{terms.gravity.toFixed(2)}, motion {terms.motion.toFixed(2)}; both together use the exact rate, {terms.exactBoth.toFixed(2)} µs/day.
              To cancel it, the satellite clock rate would be lowered by the fraction {fmtSig(-terms.fraction, 4)} (the model’s arithmetic: correction ÷ 86 400 × 10⁶ µs).</p>
          </div>
          <ConceptQuote slug="gps-relativistic-corrections" find="net gain of about 38" testid="clock-chain-gps-quote" />
          <ConceptQuote slug="gps-relativistic-corrections" find="Only the speed effect" />
        </section>
      );
      break;
    case 'calendar':
      controls = [
        { kind: 'select', id: 'cal', label: 'Enter the date in', value: cal, options: [{ value: 'gregorian', label: 'Gregorian calendar (proleptic)' }, { value: 'julian', label: 'Julian calendar' }], onChange: (v) => setCal(v as Cal) },
        { kind: 'slider', id: 'jd', label: 'Julian Day Number of the event', min: JDN_MIN, max: JDN_MAX, step: 1, value: jd, onChange: (v) => setJd(Math.round(v)), hint: 'Arrow keys move the event one day at a time.' },
      ];
      readouts = [
        { label: 'Julian Day Number', value: String(jd) },
        { label: 'Julian Date at noon', value: `${jd}.0` },
        { label: 'Gregorian', value: fmtDate(greg) },
        { label: 'Julian calendar', value: fmtDate(jul) },
        { label: 'Weekday', value: WEEKDAYS[dow] },
        { label: 'Gregorian ahead by', value: String(gap), unit: 'days' },
      ];
      presets = [
        { id: 'reform', label: 'First Gregorian day (15 Oct 1582)', apply: () => setJd(2_299_161) },
        { id: 'before', label: 'Day before it (4 Oct 1582 Julian)', apply: () => setJd(2_299_160) },
        { id: 'j2000', label: 'JD 2 451 545 (1 Jan 2000)', apply: () => setJd(2_451_545) },
        { id: 'zero', label: 'JDN 0', apply: () => setJd(0) },
      ];
      annotations = ['Type a date in either calendar, or step it by days: the Julian Day Number is the event’s identity.', 'Watch the two calendars drift: 10 days apart in 1582, 13 days now.'];
      panel = (
        <section className="tk-panel" aria-labelledby="tk-calendar-h">
          <h3 id="tk-calendar-h" tabIndex={-1}>Move one dated event across calendars</h3>
          <form className="tk-form" onSubmit={(ev) => { ev.preventDefault(); applyForm(form); }} aria-label="Event date">
            <label>Year ({cal === 'gregorian' ? 'Gregorian' : 'Julian'}; 0 = 1 BCE)<input type="number" min={-4712} max={9999} value={form.y} onChange={(ev) => setForm((f) => ({ ...f, y: Number(ev.target.value) }))} data-testid="clock-chain-year" /></label>
            <label>Month<select value={form.m} onChange={(ev) => setForm((f) => ({ ...f, m: Number(ev.target.value) }))} data-testid="clock-chain-month">{MONTHS.map((mn, i) => <option key={mn} value={i + 1}>{mn}</option>)}</select></label>
            <label>Day<input type="number" min={1} max={31} value={form.d} onChange={(ev) => setForm((f) => ({ ...f, d: Number(ev.target.value) }))} data-testid="clock-chain-day" /></label>
            <button className="chip primary" type="submit" data-testid="clock-chain-set-date">Set the event</button>
          </form>
          <div className="chip-row" role="group" aria-label="Step the event">
            <button className="chip" onClick={() => moveDays(-7)}>−1 week</button>
            <button className="chip" onClick={() => moveDays(-1)} data-testid="clock-chain-prev-day">−1 day</button>
            <button className="chip" onClick={() => moveDays(1)} data-testid="clock-chain-next-day">+1 day</button>
            <button className="chip" onClick={() => moveDays(7)}>+1 week</button>
          </div>
          <div className="tk-result" role="status" data-testid="clock-chain-calendar-result">
            <dl>
              <dt>Julian Day Number</dt><dd data-testid="clock-chain-jdn">{jd}</dd>
              <dt>Gregorian (proleptic)</dt><dd data-testid="clock-chain-gregorian">{fmtDate(greg)}</dd>
              <dt>Julian calendar</dt><dd data-testid="clock-chain-julian">{fmtDate(jul)}</dd>
              <dt>Weekday</dt><dd>{WEEKDAYS[dow]} (the same in both calendars)</dd>
            </dl>
            <p className="note">The model’s calculation (Fliegel–Van Flandern integer formulas). The same event has one Julian Day Number; the calendars give it different labels, {gap} days apart here.</p>
          </div>
          <ConceptQuote slug="calendars-and-chronology" find="divisible by 400" testid="clock-chain-calendar-quote" />
          <ConceptQuote slug="calendars-and-chronology" find="23 March to 11 March" />
        </section>
      );
      break;
    case 'tick':
      controls = [
        { kind: 'select', id: 'tb', label: 'Timebase', value: tb, options: [{ value: 'pendulum', label: 'Pendulum and escapement' }, { value: 'quartz', label: 'Quartz crystal and divider' }], onChange: (v) => { setTb(v as Timebase); setK(0); } },
        tb === 'pendulum'
          ? { kind: 'slider', id: 'L', label: 'Pendulum length', min: 0.1, max: 2, step: 0.001, value: L, unit: 'm', onChange: setL, hint: `period ${T.toFixed(3)} s; one swing ${swing.toFixed(3)} s` }
          : { kind: 'slider', id: 'q', label: 'Halving stages passed', min: 0, max: DIVIDER_STAGES, step: 1, value: qs, onChange: setQs, hint: `${qHz} Hz at this point` },
      ];
      readouts = tb === 'pendulum' ? [
        { label: 'Period T', value: T.toFixed(4), unit: 's' },
        { label: 'One swing (one tick)', value: swing.toFixed(4), unit: 's' },
        { label: 'Ticks per minute', value: (60 / swing).toFixed(2) },
        { label: 'Dial gain per day', value: gain.toFixed(0), unit: 's' },
        { label: 'Ticks so far', value: String(ticks) },
      ] : [
        { label: 'Crystal (illustrative design)', value: fmtInt(QUARTZ_HZ), unit: 'Hz' },
        { label: 'After stages passed', value: String(qHz), unit: 'Hz' },
        { label: 'Stages left to 1 Hz', value: String(DIVIDER_STAGES - qs) },
        { label: 'Pulses to the motor', value: String(qPulses) },
      ];
      presets = [
        { id: 'sec', label: 'Seconds pendulum (0.994 m)', apply: () => { setTb('pendulum'); setL(L_TICK); } },
        { id: 'short', label: 'Short pendulum (0.25 m)', apply: () => { setTb('pendulum'); setL(0.25); } },
        { id: 'quartz', label: 'Quartz, all 15 stages', apply: () => { setTb('quartz'); setQs(DIVIDER_STAGES); } },
      ];
      annotations = ['Use Next step to follow one tick from the timebase to the hand.', 'Change the pendulum length: the swing time changes, and a train built for one-second ticks gains or loses.'];
      panel = (
        <section className="tk-panel" aria-labelledby="tk-tick-h">
          <h3 id="tk-tick-h" tabIndex={-1}>Follow one tick to the dial</h3>
          <ol className="tk-steps" aria-label="Steps of one tick">
            {steps.map((st, i) => <li key={st}><button className="chip" aria-current={i === k ? 'step' : undefined} onClick={() => setK(i)}>{i + 1}. {st}</button></li>)}
          </ol>
          <div className="chip-row">
            <button className="chip" onClick={() => setK((v) => Math.max(0, v - 1))} disabled={k === 0}>Previous step</button>
            <button className="chip primary" onClick={() => setK((v) => Math.min(4, v + 1))} disabled={k === 4} data-testid="clock-chain-next-step">Next step</button>
          </div>
          <div className="tk-result" role="status" data-testid="clock-chain-tick-result">
            {tb === 'pendulum'
              ? <p>Step {k + 1}: <strong>{steps[k]}</strong>. A {L.toFixed(3)} m pendulum swings once every <strong data-testid="clock-chain-swing">{swing.toFixed(3)} s</strong>; a gear train that moves the hand one second per swing {Math.abs(gain) < 0.5 ? 'keeps time' : gain > 0 ? `gains ${gain.toFixed(0)} s a day` : `loses ${(-gain).toFixed(0)} s a day`}.</p>
              : <p>Step {k + 1}: <strong>{steps[k]}</strong>. After {qs} of {DIVIDER_STAGES} halvings the signal is <strong data-testid="clock-chain-divider">{qHz} Hz</strong>; 32 768 = 2¹⁵, so fifteen halvings give one pulse per second.</p>}
            <p className="note">The model’s calculation: T = 2π√(L/g) with g = 9.80665 m/s²; f = 32 768 Hz ÷ 2^k. The 32 768 Hz crystal is a common design used as an illustration.</p>
          </div>
          <ConceptQuote slug="history-of-mechanical-and-quartz-clocks" find={tb === 'pendulum' ? 'natural period of swing' : 'piezoelectric'} testid="clock-chain-tick-quote" />
        </section>
      );
      break;
  }
  controls = [...controls, { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat }];

  const three = has3D && !flat;
  const flatView = <ChainFlat state={state} label={description} />;
  return (
    <SimShell spec={spec} clock={clock} onReset={reset} controls={controls} readouts={readouts} presets={presets} annotations={annotations}>
      <div className="tk-tabs" role="group" aria-label="Part of the chain">
        {PARTS.map((p) => <button key={p} className="chip" aria-pressed={part === p} onClick={() => choose(p)} data-testid={`clock-chain-tab-${p}`}>{PART_LABEL[p]}</button>)}
      </div>
      <div className="tk-wrap" data-renderer={three ? '3d' : '2d'} data-testid="clock-chain-scene" data-part={part}>
        {three ? (
          <Suspense fallback={flatView}>
            <ClockChain3D description={description} fallback={flatView} state={state} />
          </Suspense>
        ) : flatView}
      </div>
      {panel}
    </SimShell>
  );
}

/* ------------------------------------------------------------------------------------------------ 2D fallback */

function ChainFlat({ state, label }: { state: ChainState; label: string }) {
  const W = 600, H = 300;
  let body: ReactNode = null;
  switch (state.part) {
    case 'second': {
      const st = state.second;
      body = (
        <g>
          {ZOOM.map((zl, i) => (
            <g key={zl} transform={`translate(${30 + i * 145},40)`} opacity={i === st.zoom ? 1 : 0.45}>
              <rect width={130} height={170} rx={10} fill="#1b2030" stroke={i === st.zoom ? '#ffd34d' : '#3a4566'} strokeWidth={i === st.zoom ? 3 : 1} />
              <text x={65} y={196} fontSize={12} textAnchor="middle" fill="#e6ecff">{zl}</text>
              {i === 0 && <><circle cx={65} cy={85} r={14} fill="#f2785a" /><ellipse cx={65} cy={85} rx={45} ry={18} fill="none" stroke="#5aa7f2" /><line x1={110} y1={85} x2={110} y2={st.cycles % 2 ? 65 : 105} stroke="#ffd34d" strokeWidth={3} /></>}
              {i === 1 && <polyline fill="none" stroke="#5aa7f2" strokeWidth={2} points={Array.from({ length: 40 }, (_, j) => `${10 + j * 2.8},${85 + 30 * Math.sin(j / 3 + st.phase * 2 * Math.PI)}`).join(' ')} />}
              {i === 2 && <text x={65} y={92} fontSize={13} textAnchor="middle" fill="#ffd34d" fontFamily="monospace">{st.digits.join('')}</text>}
              {i === 3 && <><circle cx={65} cy={85} r={50} fill="none" stroke="#e6ecff" /><line x1={65} y1={85} x2={65 + 45 * Math.sin((st.seconds % 60) * Math.PI / 30)} y2={85 - 45 * Math.cos((st.seconds % 60) * Math.PI / 30)} stroke="#ffd34d" strokeWidth={3} /><text x={65} y={150} fontSize={14} textAnchor="middle" fill="#e6ecff">{st.seconds} s</text></>}
            </g>
          ))}
          {[0, 1, 2].map((i) => <path key={i} d={`M${160 + i * 145},125 l12,0`} stroke="#9aa4c8" strokeWidth={2} markerEnd="url(#tk-arrow)" />)}
        </g>
      );
      break;
    }
    case 'utc': {
      const u = state.utc, X = (x: number) => 300 + x * 55;
      const rails: [string, number, string][] = [['TAI', 70, u.r.tai], ['UTC', 150, u.r.utc], ...(u.showGps ? [['GPS-style (illustrative)', 230, u.r.gps] as [string, number, string]] : [])];
      body = (
        <g>
          {rails.map(([name, y, val]) => (
            <g key={name}>
              <line x1={X(-5)} y1={y} x2={X(5)} y2={y} stroke="#9aa4c8" strokeWidth={4} />
              {Array.from({ length: 11 }, (_, i) => <line key={i} x1={X(i - 5)} y1={y - 8} x2={X(i - 5)} y2={y + 8} stroke="#9aa4c8" />)}
              <text x={X(-5)} y={y - 14} fontSize={13} fill="#e6ecff">{name}</text>
              <text x={X(u.r.s) + 6} y={y + 24} fontSize={13} fill="#ffd34d">{val}</text>
            </g>
          ))}
          {u.sign === 'positive' ? <rect x={X(-1)} y={140} width={55} height={20} fill="#f2b45a" opacity={0.6} /> : <circle cx={X(0)} cy={150} r={9} fill="#f2785a" />}
          <text x={X(-1)} y={185} fontSize={11} fill="#f2c88a">{u.sign === 'positive' ? '23:59:60 inserted' : '23:59:59 skipped (hypothetical)'}</text>
          <line x1={X(u.r.s)} y1={40} x2={X(u.r.s)} y2={260} stroke="#ffd34d" strokeWidth={2} strokeDasharray="5 4" />
        </g>
      );
      break;
    }
    case 'gps': {
      const g = state.gps, sc = 3;
      body = (
        <g>
          <circle cx={170} cy={150} r={45} fill="#2f6db5" />
          <circle cx={170} cy={150} r={120} fill="none" stroke="#3a4566" strokeDasharray="4 4" />
          <rect x={280} y={140} width={20} height={20} fill="#c8d0e6" />
          {g.gravityOn && <line x1={290} y1={140} x2={290} y2={140 - g.gravity * sc} stroke="#f39a4a" strokeWidth={5} />}
          {g.motionOn && <line x1={300} y1={150} x2={300 - g.motion * sc} y2={150} stroke="#9aa4c8" strokeWidth={5} />}
          <text x={320} y={60} fontSize={14} fill="#f39a4a">{g.gravityOn ? `gravity +${g.gravity.toFixed(1)} µs/day` : 'gravity term off'}</text>
          <text x={320} y={84} fontSize={14} fill="#c8d0e6">{g.motionOn ? `motion ${g.motion.toFixed(1)} µs/day` : 'motion term off'}</text>
          <text x={320} y={120} fontSize={16} fill="#ffd34d">combined {g.total.toFixed(2)} µs/day</text>
          <text x={320} y={146} fontSize={14} fill="#e6ecff">after {g.days.toFixed(1)} d: {(g.total * g.days).toFixed(1)} µs</text>
        </g>
      );
      break;
    }
    case 'calendar': {
      const c = state.calendar;
      body = (
        <g>
          {Array.from({ length: 35 }, (_, i) => {
            const j = c.jd - c.dow - 14 + i, col = i % 7, row = Math.floor(i / 7), gr = jdnToGregorian(j);
            const ev = j === c.jd;
            return (
              <g key={j} transform={`translate(${70 + col * 66},${50 + row * 44})`}>
                <rect width={60} height={38} rx={5} fill={gr.m % 2 ? '#283048' : '#1f3a4a'} stroke={ev ? '#ffd34d' : '#3a4566'} strokeWidth={ev ? 3 : 1} />
                <text x={5} y={15} fontSize={11} fill="#e6ecff">{gr.d} {MONTHS[gr.m - 1].slice(0, 3)}</text>
                <text x={5} y={31} fontSize={10} fill="#f2c88a">J {jdnToJulian(j).d} {MONTHS[jdnToJulian(j).m - 1].slice(0, 3)}</text>
              </g>
            );
          })}
          {WEEKDAYS.map((w, i) => <text key={w} x={100 + i * 66} y={40} fontSize={12} textAnchor="middle" fill="#9aa4c8">{w.slice(0, 3)}</text>)}
        </g>
      );
      break;
    }
    case 'tick': {
      const t = state.tick;
      const bx = 130 + 140 * Math.sin(t.angle * 3), by = 40 + 140 * Math.cos(t.angle * 3);
      body = (
        <g>
          <g opacity={t.timebase === 'pendulum' ? 1 : 0.35}>
            <line x1={130} y1={40} x2={bx} y2={by} stroke="#c8d0e6" strokeWidth={3} />
            <circle cx={bx} cy={by} r={16} fill={t.step === 0 && t.timebase === 'pendulum' ? '#ffd34d' : '#f39a4a'} />
            <circle cx={130} cy={230} r={28} fill="none" stroke={t.step === 2 && t.timebase === 'pendulum' ? '#ffd34d' : '#9aa4c8'} strokeWidth={3} />
            <text x={130} y={280} fontSize={12} textAnchor="middle" fill="#e6ecff">{t.ticks} ticks</text>
          </g>
          <g opacity={t.timebase === 'quartz' ? 1 : 0.35}>
            <rect x={300} y={60} width={40} height={24} fill={t.step === 0 && t.timebase === 'quartz' ? '#ffd34d' : '#9ad0f2'} />
            {Array.from({ length: 15 }, (_, i) => <rect key={i} x={300 + (i % 5) * 30} y={110 + Math.floor(i / 5) * 30} width={22} height={22} fill={i < t.stages ? '#5fd09a' : '#283048'} stroke="#3a4566" />)}
            <text x={300} y={225} fontSize={12} fill="#e6ecff">{t.stages} of 15 halvings</text>
          </g>
          <circle cx={520} cy={150} r={55} fill="none" stroke={t.step === 4 ? '#ffd34d' : '#e6ecff'} strokeWidth={2} />
          <line x1={520} y1={150} x2={520 + 48 * Math.sin(((t.timebase === 'pendulum' ? t.ticks : t.pulses) % 60) * Math.PI / 30)} y2={150 - 48 * Math.cos(((t.timebase === 'pendulum' ? t.ticks : t.pulses) % 60) * Math.PI / 30)} stroke="#ffd34d" strokeWidth={3} />
        </g>
      );
      break;
    }
  }
  return (
    <svg className="tk-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <defs><marker id="tk-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#9aa4c8" /></marker></defs>
      <rect width={W} height={H} fill="#141927" />
      {body}
    </svg>
  );
}
