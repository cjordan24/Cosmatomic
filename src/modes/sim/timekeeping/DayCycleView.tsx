/**
 * day-cycle view (Phase 32, Stage 7, time/body). #/time/day-cycle
 *
 * Three days on 24-hour rings: sleep pressure (Process S) as height, the daily thresholds (Process C) as a band.
 * Entries (`do=`): shift (default) moves the schedule and the body clock and reads when pressure meets the upper
 * threshold; stage picks a sleep stage of the illustrative night and marks where it falls on the ring.
 * Address (shareable): do, bed, wake, sh, day, st, cy, cl. Nothing personal is asked or kept.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import type { Stage } from '../perception/hypnogramModel';
import { SPECS } from './specs';
import { ConceptQuote } from './ConceptQuote';
import { DAYS, DEFAULT_SCHEDULE, STAGES, STAGE_COLOUR, type DayDrawProps, STD_PARAMS, fmtHour, placeStage, readDay, runSchedule, sleepHours, type DayPoint } from './dayCycleModel';
import './timekeeping.css';

const spec = SPECS.find((s) => s.slug === 'day-cycle')!;
const DayCycle3D = lazy(() => import('./DayCycle3D'));
type Entry = 'shift' | 'stage';
const D = { bed: DEFAULT_SCHEDULE.bed, wake: DEFAULT_SCHEDULE.wake, sh: 0, day: 1, st: 'REM', cy: 5, cl: 90 } as const;

export default function DayCycleView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'shift', ['shift', 'stage']) as Entry);
  const [bed, setBed] = useState(() => q.num('bed', D.bed, 0, 23.5));
  const [wake, setWake] = useState(() => q.num('wake', D.wake, 0, 23.5));
  const [shift, setShift] = useState(() => Math.round(q.num('sh', D.sh, -12, 12)));
  const [day, setDay] = useState(() => Math.round(q.num('day', D.day, 0, DAYS - 1)));
  const [stage, setStage] = useState<Stage>(() => q.str('st', D.st, STAGES) as Stage);
  const [cycles, setCycles] = useState(() => Math.round(q.num('cy', D.cy, 4, 6)));
  const [cycleMin, setCycleMin] = useState(() => Math.round(q.num('cl', D.cl, 80, 100)));
  const [now, setNow] = useState(0); // cursor (h since midnight of day 0)
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    q.write({ do: entry, bed, wake, sh: shift, day, st: stage, cy: cycles, cl: cycleMin }, { do: 'shift', ...D } as Record<string, string | number>);
  }, [bed, wake, shift, day, stage, cycles, cycleMin]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry !== 'stage') return;
    const el = document.getElementById('day-cycle-stage-h');
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const sched = useMemo(() => ({ bed, wake, shift }), [bed, wake, shift]);
  const run = useMemo(() => runSchedule(STD_PARAMS, sched, DAYS), [sched]);
  const reading = useMemo(() => readDay(run, sched, day), [run, sched, day]);
  const placement = useMemo(() => placeStage(stage, day * 24 + bed, cycles, cycleMin), [stage, day, bed, cycles, cycleMin]);
  const clock = useSimClock({ dt: 0.1, rate: 2, autoplay: false, onStep: (dt) => setNow((t) => (t + dt > DAYS * 24 ? 0 : t + dt)) });
  const cur = run[Math.min(run.length - 1, Math.round(now / 0.1))];

  const reset = () => { clock.pause(); setBed(D.bed); setWake(D.wake); setShift(D.sh); setDay(D.day); setStage(D.st); setCycles(D.cy); setCycleMin(D.cl); setNow(0); setFlat(false); };
  const crossingText = reading.crossing === null ? 'not reached before bedtime' : `${fmtHour(reading.crossing)} (after ${reading.awakeAtCrossing!.toFixed(1)} h awake)`;
  const description = [
    `Three days as rings, 24 hours around each, sleep pressure as height. Schedule: asleep ${fmtHour(bed)} to ${fmtHour(wake)}; body clock offset ${shift} h.`,
    `On day ${day + 1} pressure meets the upper threshold ${crossingText}.`,
    `Stage ${stage} of the illustrative night: ${placement.occurrences.length} periods, ${placement.minutes} minutes, marked on the day ${day + 1} ring.`,
    `Cursor ${fmtHour(cur.t)} on day ${cur.day + 1}: S ${cur.S.toFixed(2)}, upper threshold ${cur.H.toFixed(2)}, lower ${cur.L.toFixed(2)}, ${cur.asleep ? 'asleep' : 'awake'}.`,
  ].join(' ');

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'bed', label: 'Bedtime', min: 0, max: 23.5, step: 0.5, value: bed, unit: 'h', onChange: setBed, hint: fmtHour(bed) },
    { kind: 'slider', id: 'wake', label: 'Wake time', min: 0, max: 23.5, step: 0.5, value: wake, unit: 'h', onChange: setWake, hint: `${fmtHour(wake)} · ${sleepHours(sched).toFixed(1)} h in bed` },
    { kind: 'slider', id: 'sh', label: 'Body clock offset (jet-lag style)', min: -12, max: 12, step: 1, value: shift, unit: 'h', onChange: setShift, hint: 'Positive: the daily rhythm runs later than the local clock, as when the clock has jumped ahead.' },
    { kind: 'slider', id: 'day', label: 'Day to read', min: 1, max: DAYS, step: 1, value: day + 1, onChange: (v) => setDay(v - 1) },
    { kind: 'slider', id: 'now', label: 'Cursor', min: 0, max: DAYS * 24, step: 0.5, value: Math.round(now * 2) / 2, unit: 'h', onChange: (v) => { clock.pause(); setNow(v); }, hint: `${fmtHour(now)} on day ${Math.min(DAYS, Math.floor(now / 24) + 1)}` },
    { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat },
  ];
  const readouts: Readout[] = [
    { label: 'Pressure meets upper threshold', value: reading.crossing === null ? 'not before bed' : fmtHour(reading.crossing) },
    { label: 'Hours awake at that point', value: reading.awakeAtCrossing === null ? '—' : reading.awakeAtCrossing.toFixed(1), unit: 'h' },
    { label: 'S − H at bedtime', value: reading.gapAtBed.toFixed(3) },
    { label: 'S − L at wake time', value: reading.gapAtWake.toFixed(3) },
    { label: `${stage} on the night`, value: String(placement.minutes), unit: 'min' },
  ];
  const presets: Preset[] = [
    { id: 'east', label: 'Clock jumps 6 h ahead', apply: () => setShift(6) },
    { id: 'west', label: 'Clock jumps 6 h back', apply: () => setShift(-6) },
    { id: 'late', label: 'Late schedule (02:00–10:00)', apply: () => { setBed(2); setWake(10); } },
    { id: 'home', label: 'Standard schedule', apply: () => { setBed(D.bed); setWake(D.wake); setShift(0); } },
  ];

  const three = has3D && !flat;
  const flatView = <DayFlat run={run} reading={reading} day={day} placement={placement} stage={stage} now={now} label={description} />;
  return (
    <SimShell spec={spec} clock={clock} timeUnit="h (cursor)" onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Each ring is one day. Height is sleep pressure; the shaded band runs between the lower and upper thresholds.',
        'Shift the body clock: the schedule stays, the band moves, and the moment pressure meets the upper threshold changes.',
        'Pick a stage: its periods in the illustrative night light up on the chosen day’s ring.',
      ]}>
      <div className="tk-wrap" data-renderer={three ? '3d' : '2d'} data-testid="day-cycle-scene">
        {three ? (
          <Suspense fallback={flatView}>
            <DayCycle3D description={description} fallback={flatView} run={run} reading={reading} day={day} placement={placement} stage={stage} now={now} />
          </Suspense>
        ) : flatView}
      </div>

      <section className="tk-panel" aria-labelledby="day-cycle-shift-h">
        <h3 id="day-cycle-shift-h" tabIndex={-1}>Shift the schedule and compare pressure with the thresholds</h3>
        <div className="tk-result" role="status" data-testid="day-cycle-shift-result">
          <p>Day {day + 1}: sleep pressure meets the upper threshold <strong data-testid="day-cycle-crossing">{crossingText}</strong>.
            At bedtime ({fmtHour(bed)}) it is {reading.gapAtBed >= 0 ? 'above' : 'below'} the upper threshold by {Math.abs(reading.gapAtBed).toFixed(3)};
            at wake time ({fmtHour(wake)}) it is {reading.gapAtWake >= 0 ? 'above' : 'below'} the lower threshold by {Math.abs(reading.gapAtWake).toFixed(3)}.</p>
          <p className="note">The model’s calculation (two-process model, standard parameters, fixed schedule; S in model units 0–1). Body clock offset {shift} h. It describes average tendencies, not any person, and is not a sleep assessment.</p>
        </div>
        <ConceptQuote slug="circadian-rhythms" find="jet lag" testid="day-cycle-shift-quote" />
        <ConceptQuote slug="circadian-rhythms" find="master clock" />
      </section>

      <section className="tk-panel" aria-labelledby="day-cycle-stage-h">
        <h3 id="day-cycle-stage-h" tabIndex={-1}>Pick a sleep stage and find it on the ring</h3>
        <fieldset className="tk-form" aria-label="Sleep stage">
          {STAGES.map((s) => (
            <label key={s}><span><input type="radio" name="day-cycle-stage" value={s} checked={stage === s} onChange={() => setStage(s)} data-testid={`day-cycle-stage-${s}`} /> <span className="tsim-dot" style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 5, background: STAGE_COLOUR[s] }} aria-hidden="true" /> {s}</span></label>
          ))}
          <label>Cycles in the night<input type="number" min={4} max={6} value={cycles} onChange={(e) => setCycles(Math.max(4, Math.min(6, Math.round(Number(e.target.value)) || 5)))} data-testid="day-cycle-cycles" /></label>
          <label>Cycle length (min)<input type="number" min={80} max={100} step={5} value={cycleMin} onChange={(e) => setCycleMin(Math.max(80, Math.min(100, Math.round(Number(e.target.value)) || 90)))} /></label>
        </fieldset>
        <div className="tk-result" role="status" data-testid="day-cycle-stage-result">
          <p><strong>{stage}</strong>: <strong data-testid="day-cycle-stage-minutes">{placement.minutes} min</strong> in {placement.occurrences.length} period{placement.occurrences.length === 1 ? '' : 's'},
            {' '}{(placement.share * 100).toFixed(0)}% of this {Math.round(placement.total)}-minute illustrative night.
            {placement.occurrences.length > 0 && <> First at {fmtHour(placement.occurrences[0].startHour)}, last ends at {fmtHour(placement.occurrences[placement.occurrences.length - 1].endHour)} (night starting {fmtHour(bed)} on day {day + 1}).</>}</p>
          <p className="note">Minutes and shares describe this illustrative night (the sleep-hypnogram drawing), not measured data and not a typical night.</p>
        </div>
        <ConceptQuote slug="sleep-stages" find={stage === 'N3' ? 'slow-wave' : stage === 'REM' ? 'REM periods getting longer' : stage === 'N2' ? 'more of the night' : stage === 'N1' ? 'Stage 1' : 'every 80 to 100'} testid="day-cycle-stage-quote" />
      </section>
    </SimShell>
  );
}

/* ------------------------------------------------------------------------------------------------ 2D fallback */

function DayFlat({ run, reading, placement, stage, now, label }: DayDrawProps & { label: string }) {
  const W = 640, H = 300, X = (t: number) => 40 + (t / (DAYS * 24)) * 580, Y = (v: number) => 240 - v * 200;
  const path = (f: (p: DayPoint) => number) => run.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Y(f(p)).toFixed(1)}`).join(' ');
  const band = `${path((p) => p.H)} ${run.slice().reverse().map((p) => `L${X(p.t).toFixed(1)},${Y(p.L).toFixed(1)}`).join(' ')} Z`;
  const sleeps: [number, number][] = [];
  let st: number | null = null;
  for (const p of run) { if (p.asleep && st === null) st = p.t; if (!p.asleep && st !== null) { sleeps.push([st, p.t]); st = null; } }
  if (st !== null) sleeps.push([st, run[run.length - 1].t]);
  const crossT = reading.crossingT;
  return (
    <svg className="tk-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <rect width={W} height={H} fill="#141927" />
      {sleeps.map(([a, b]) => <rect key={a} x={X(a)} y={30} width={X(b) - X(a)} height={210} fill="#2a3a6a" opacity={0.5} />)}
      <path d={band} fill="#f39a4a" opacity={0.18} />
      <path d={path((p) => p.H)} fill="none" stroke="#f39a4a" strokeWidth={1.5} />
      <path d={path((p) => p.L)} fill="none" stroke="#9ad0f2" strokeWidth={1.5} />
      <path d={path((p) => p.S)} fill="none" stroke="#e6ecff" strokeWidth={2.5} />
      {placement.occurrences.map((o) => <rect key={o.startHour} x={X(o.startHour)} y={250} width={Math.max(2, X(o.endHour) - X(o.startHour))} height={14} fill={STAGE_COLOUR[stage]} />)}
      {crossT !== null && <circle cx={X(crossT)} cy={Y(run[Math.min(run.length - 1, Math.round(crossT / 0.1))].S)} r={6} fill="#ffd34d" />}
      <line x1={X(now)} y1={30} x2={X(now)} y2={240} stroke="#ffd34d" strokeDasharray="4 4" />
      {Array.from({ length: DAYS + 1 }, (_, d) => <text key={d} x={X(d * 24)} y={285} fontSize={12} fill="#9aa4c8" textAnchor="middle">{d < DAYS ? `day ${d + 1} 00:00` : ''}</text>)}
      <text x={44} y={24} fontSize={12} fill="#e6ecff">S (white), upper H (orange), lower L (blue); shaded: scheduled sleep</text>
      <text x={44} y={278} fontSize={11} fill={STAGE_COLOUR[stage]}>{stage} periods (illustrative night)</text>
    </svg>
  );
}
