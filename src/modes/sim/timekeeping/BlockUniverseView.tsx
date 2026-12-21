/**
 * block-universe view (Phase 32, Stage 7, time/philosophy). #/time/block-universe
 *
 * Conceptual only. Entries (`do=`):
 *   views (default)  a block of invented events (x, y, time up); choose presentism, the growing block or eternalism and
 *                    slide the present to see which events the chosen view counts as existing
 *   loop             an ILLUSTRATIVE closed loop through tilted light cones, with the assumptions the picture needs as a
 *                    checklist; switching any one off breaks the loop. No such spacetime has been observed.
 * The views and the assumptions are worded from the concept pages at runtime (ConceptQuote / conceptSentence).
 * Address (shareable): do, v, now, seed, tilt, off.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Preset, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { ConceptQuote } from './ConceptQuote';
import { conceptHref, conceptSentence } from './conceptText';
import {
  ALL_ON, ASSUMPTIONS, CONE, T_MAX, VIEW_LABEL, existing, loopFor, makeEvents, makeWorldlines,
  type Assumption, type AssumptionSet, type View,
} from './blockModel';
import type { BlockDrawProps } from './BlockUniverse3D';
import './timekeeping.css';

const spec = SPECS.find((s) => s.slug === 'block-universe')!;
const BlockUniverse3D = lazy(() => import('./BlockUniverse3D'));
const DEFAULT_SEED = seedFromString('block');
const VIEWS: View[] = ['presentism', 'growing', 'eternalism'];
const PE = 'presentism-eternalism-block-universe', CTC = 'closed-timelike-curves';
/** where each view and each assumption is worded on the concept pages */
export const VIEW_FIND: Record<View, string> = { presentism: 'Presentism is the view', growing: 'Growing-block theorists accept', eternalism: 'Eternalists hold' };
export const ASSUMPTION_FIND: Record<Assumption, { slug: string; find: string; label: string }> = {
  gr: { slug: CTC, find: 'geometry of spacetime depends', label: 'Spacetime geometry depends on how matter is arranged (general relativity)' },
  rotation: { slug: CTC, find: 'tilting of light cones', label: 'Matter is arranged so that the light cones tilt' },
  idealised: { slug: CTC, find: 'artifact of an idealized model', label: 'The idealised model is taken at face value' },
  noProtection: { slug: CTC, find: 'chronology protection', label: 'No law of physics forbids the loop' },
};
const LETTER: Record<Assumption, string> = { gr: 'g', rotation: 'r', idealised: 'i', noProtection: 'p' };
const D = { v: 'eternalism', now: 5, seed: DEFAULT_SEED, tilt: 60, off: '' } as const;

export default function BlockUniverseView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'views', ['views', 'loop']) as 'views' | 'loop');
  const [view, setView] = useState<View>(() => q.str('v', D.v, VIEWS) as View);
  const [now, setNow] = useState(() => q.num('now', D.now, 0, T_MAX));
  const [seed, setSeed] = useState(() => q.num('seed', D.seed, 0, 0xffffffff));
  const [tilt, setTilt] = useState(() => Math.round(q.num('tilt', D.tilt, 0, 80)));
  const [on, setOn] = useState<AssumptionSet>(() => {
    const off = q.str('off', '');
    return Object.fromEntries(ASSUMPTIONS.map((a) => [a, !off.includes(LETTER[a])])) as AssumptionSet;
  });
  const [part, setPart] = useState<'views' | 'loop'>(entry);
  const [flat, setFlat] = useState(false);
  const offStr = ASSUMPTIONS.filter((a) => !on[a]).map((a) => LETTER[a]).join('');

  useEffect(() => {
    q.write({ do: part, v: view, now: Math.round(now * 10) / 10, seed, tilt, off: offStr || null }, { do: 'views', ...D } as Record<string, string | number>);
  }, [part, view, now, seed, tilt, offStr]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry !== 'loop') return;
    const el = document.getElementById('block-loop-h');
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const lines = useMemo(() => makeWorldlines(seed), [seed]);
  const events = useMemo(() => makeEvents(lines), [lines]);
  const ex = useMemo(() => existing(view, events, now), [view, events, now]);
  const loop = useMemo(() => loopFor(tilt, on), [tilt, on]);
  const clock = useSimClock({ dt: 0.05, rate: 1, autoplay: false, onStep: (dt) => setNow((t) => (t + dt > T_MAX ? 0 : t + dt)) });

  const reset = () => { clock.pause(); setPart(entry); setView(D.v); setNow(D.now); setSeed(D.seed); setTilt(D.tilt); setOn(ALL_ON); setFlat(false); };
  const description = [
    `A block of ${events.length} invented events, time pointing up. View: ${VIEW_LABEL[view]}; present at t = ${now.toFixed(1)}; ${ex.length} events count as existing.`,
    `Illustrative loop diagram, no observed example: cones tilted ${loop.tilt.toFixed(0)}°; ${loop.closes ? 'the loop closes' : loop.blocked ? 'the loop is cut' : 'the path climbs as a helix and does not close'}.`,
  ].join(' ');

  const controls: ControlDef[] = [
    { kind: 'select', id: 'v', label: 'View of time', value: view, options: VIEWS.map((v) => ({ value: v, label: VIEW_LABEL[v] })), onChange: (v) => { setPart('views'); setView(v as View); } },
    { kind: 'slider', id: 'now', label: 'The present (diagram time)', min: 0, max: T_MAX, step: 0.1, value: Math.round(now * 10) / 10, onChange: (v) => { clock.pause(); setPart('views'); setNow(v); } },
    { kind: 'slider', id: 'tilt', label: 'Light-cone tilt (illustrative)', min: 0, max: 80, step: 1, value: tilt, unit: '°', onChange: (v) => { setPart('loop'); setTilt(v); }, hint: `The loop needs more than ${CONE}°.` },
    { kind: 'toggle', id: 'flat', label: 'Flat view', value: flat || !has3D, onChange: setFlat },
  ];
  const readouts: Readout[] = [
    { label: 'Events existing (selected view)', value: `${ex.length} of ${events.length}` },
    { label: 'Present', value: now.toFixed(1) },
    { label: 'Cone tilt used', value: loop.tilt.toFixed(0), unit: '°' },
    { label: 'Loop', value: loop.closes ? 'closes (illustrative)' : loop.blocked ? 'cut' : 'does not close' },
  ];
  const presets: Preset[] = [
    { id: 'pres', label: 'Presentism at t = 3', apply: () => { setView('presentism'); setNow(3); } },
    { id: 'grow', label: 'Growing block at t = 7', apply: () => { setView('growing'); setNow(7); } },
    { id: 'new', label: 'New invented objects', apply: () => setSeed((s) => (s + 1) >>> 0) },
    { id: 'upright', label: 'Upright cones (no tilt)', apply: () => setTilt(0) },
  ];

  const three = has3D && !flat;
  const draw: BlockDrawProps = { lines, events, view, now, loop, part };
  const flatView = <BlockFlat {...draw} label={description} />;
  const perObject = lines.map((w) => ({ w, n: ex.filter((e) => e.obj === w.obj).length }));
  return (
    <SimShell spec={spec} clock={clock} timeUnit="(diagram time)" onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'The objects and events are invented; the diagram shows what each view counts as existing, not which view is right.',
        'Slide the present, or press Play to move it up the block.',
        'In the loop diagram, switch the assumptions off one at a time and watch the loop open.',
      ]}>
      <div className="tk-tabs" role="group" aria-label="Scene">
        <button className="chip" aria-pressed={part === 'views'} onClick={() => setPart('views')} data-testid="block-universe-tab-views">Block of events</button>
        <button className="chip" aria-pressed={part === 'loop'} onClick={() => setPart('loop')} data-testid="block-universe-tab-loop">Loop diagram (illustrative)</button>
      </div>
      <div className="tk-wrap" data-renderer={three ? '3d' : '2d'} data-testid="block-universe-scene" data-part={part}>
        {three ? (
          <Suspense fallback={flatView}>
            <BlockUniverse3D description={description} fallback={flatView} {...draw} />
          </Suspense>
        ) : flatView}
      </div>

      <section className="tk-panel" aria-labelledby="block-views-h">
        <h3 id="block-views-h" tabIndex={-1}>Which events exist? Three views of time</h3>
        <fieldset className="tk-form" aria-label="View of time">
          {VIEWS.map((v) => <label key={v}><span><input type="radio" name="block-view" value={v} checked={view === v} onChange={() => { setPart('views'); setView(v); }} data-testid={`block-universe-view-${v}`} /> {VIEW_LABEL[v]}</span></label>)}
        </fieldset>
        <blockquote className="tk-quote" data-testid="block-universe-view-quote">
          <p>{conceptSentence(PE, VIEW_FIND[view]) ?? ''}</p>
          <footer className="note">From the concept page <a href={conceptHref(PE)}>Presentism, eternalism and the block universe</a> · a philosophical view, not a measurement</footer>
        </blockquote>
        <div className="tk-result" role="status" data-testid="block-universe-views-result">
          <p>Under <strong>{VIEW_LABEL[view]}</strong>, with the present at t = {now.toFixed(1)}, <strong data-testid="block-universe-count">{ex.length} of {events.length}</strong> events of the diagram count as existing.</p>
          <ul className="note">{perObject.map(({ w, n }) => <li key={w.obj}>{w.name}: {n} of {w.points.length} events</li>)}</ul>
        </div>
        <ConceptQuote slug={PE} find="what makes statements about the past true" />
      </section>

      <section className="tk-panel" aria-labelledby="block-loop-h">
        <h3 id="block-loop-h" tabIndex={-1}>Trace an illustrative closed loop <span className="tk-tag warn">no observed example</span></h3>
        <p className="note">The diagram needs every assumption below. Each is worded from the concept page; switch one off to see the loop break.</p>
        <ul className="tk-checklist" aria-label="Assumptions the diagram needs">
          {ASSUMPTIONS.map((a) => (
            <li key={a}>
              <label><input type="checkbox" checked={on[a]} onChange={(e) => { setPart('loop'); setOn((o) => ({ ...o, [a]: e.target.checked })); }} data-testid={`block-universe-assume-${a}`} /> <span>{ASSUMPTION_FIND[a].label}</span></label>
              <p className="note">From the concept page: “{conceptSentence(ASSUMPTION_FIND[a].slug, ASSUMPTION_FIND[a].find) ?? ''}”</p>
            </li>
          ))}
        </ul>
        <div className="tk-result" role="status" data-testid="block-universe-loop-result">
          <p><strong data-testid="block-universe-loop-state">{loop.closes ? 'The illustrative loop closes.' : loop.blocked ? 'The loop is cut.' : 'The path does not close.'}</strong> {loop.reason}</p>
          <p className="note">Diagram arithmetic: cones of {CONE}° tilted by {loop.tilt.toFixed(0)}°; the flattest future direction is {loop.maxAlpha.toFixed(0)}° from the vertical{loop.climb > 0 ? `, so each unit around the ring climbs at least ${loop.climb.toFixed(2)} units of time` : ''}. Illustrative, not a solution of Einstein’s equations.</p>
        </div>
        <ConceptQuote slug={CTC} find="unlike anything astronomers have observed" testid="block-universe-loop-quote" />
        <ConceptQuote slug={CTC} find="grandfather paradox" />
      </section>
    </SimShell>
  );
}

/* ------------------------------------------------------------------------------------------------ 2D fallback */

function BlockFlat({ lines, events, view, now, loop, part, label }: BlockDrawProps & { label: string }) {
  const X = (x: number) => 40 + (x + 4.5) * 26, Y = (t: number) => 270 - t * 24;
  const live = new Set(existing(view, events, now).map((e) => e.id));
  const LX = (u: number) => 340 + u * 40; // loop panel: ring position 0..6.28 → x
  const LY = (t: number) => 230 - t * 40;
  const climbRise = loop.closes ? 0 : Math.min(4, loop.climb * 2 * Math.PI * 0.6);
  return (
    <svg className="tk-flat" viewBox="0 0 620 300" role="img" aria-label={label}>
      <rect width={620} height={300} fill="#141927" />
      <g opacity={part === 'views' ? 1 : 0.5}>
        <rect x={X(-4.5)} y={Y(T_MAX)} width={X(4.5) - X(-4.5)} height={Y(0) - Y(T_MAX)} fill="none" stroke="#3a4566" />
        <rect x={X(-4.5)} y={Y(now + 0.5)} width={X(4.5) - X(-4.5)} height={24} fill="#ffd34d" opacity={0.18} />
        {lines.map((w) => <polyline key={w.obj} points={w.points.map(([x, , t]) => `${X(x)},${Y(t)}`).join(' ')} fill="none" stroke={w.colour} strokeOpacity={0.25} />)}
        {events.filter((e) => live.has(e.id)).map((e) => <circle key={e.id} cx={X(e.x)} cy={Y(e.t)} r={4} fill={lines[e.obj].colour} />)}
        <text x={X(-4.5)} y={290} fontSize={12} fill="#e6ecff">{VIEW_LABEL[view]} · present t = {now.toFixed(1)} (x across, time up)</text>
      </g>
      <g opacity={part === 'loop' ? 1 : 0.5}>
        {Array.from({ length: 7 }, (_, i) => {
          const u = i, t = 0.5, rad = (loop.tilt * Math.PI) / 180;
          const a1 = rad - Math.PI / 4, a2 = rad + Math.PI / 4;
          return <path key={i} d={`M${LX(u)},${LY(t)} l${Math.sin(a1) * 30},${-Math.cos(a1) * 30} M${LX(u)},${LY(t)} l${Math.sin(a2) * 30},${-Math.cos(a2) * 30}`} stroke="#9ad0f2" strokeWidth={1.5} />;
        })}
        <line x1={LX(0)} y1={LY(0.5)} x2={LX(6.28)} y2={LY(0.5) - climbRise * 40} stroke={loop.closes ? '#ffd34d' : '#f2785a'} strokeWidth={3} strokeDasharray={loop.blocked ? '6 6' : undefined} />
        <text x={330} y={30} fontSize={12} fill="#f2c88a">Illustrative · no observed example</text>
        <text x={330} y={290} fontSize={12} fill="#e6ecff">{loop.closes ? 'ends meet: loop closes' : loop.blocked ? 'cut where it would close' : 'end is later than start: no loop'}</text>
      </g>
    </svg>
  );
}
