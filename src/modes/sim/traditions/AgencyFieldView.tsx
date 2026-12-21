/**
 * agency-field view (Phase 32, Stage 6, traditions/mind). #/traditions/agency-field
 *
 * Watch → Read → Reveal → Compare. Plain shapes move by hidden rules (agencyModel.ts). The reader says, for each one,
 * whether it seems to go after another mover, keep away, or have no aim; then reveals the rules. Changing the noise
 * makes the same rules harder or easier to read; a new seed deals new rules.
 *
 * Address (shareable, nothing personal): do (watch | read), seed, n, noise. The readings and the comparison are React
 * state only, inside `data-private` so the notebook snapshot skips them; they are never stored or sent.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import { seedFromString } from '@/core/simulation/random';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import {
  ARENA, DT, DURATION, MAX_MOVERS, MIN_MOVERS, READING_LABEL, RULE_LABEL, STEPS, chaseCloseness, makeMovers, ruleText, scoreReadings, simulate,
  type Frame, type Mover, type Reading,
} from './agencyModel';
import './traditionsSims.css';

const spec = SPECS.find((s) => s.slug === 'agency-field')!;
const AgencyField3D = lazy(() => import('./AgencyField3D'));
const DEFAULT_SEED = seedFromString('agency');
const TRAIL = Math.round(3 / DT); // three seconds of trail
const READINGS: Reading[] = ['seeks', 'avoids', 'none'];

/** top view (the fallback, and the "Flat view" switch): same frame, same trails */
function FlatField({ movers, frame, trails, showTargets, label }: { movers: Mover[]; frame: Frame; trails: Frame[]; showTargets: boolean; label: string }) {
  const S = 40, W = ARENA * 2 * S, P = (v: number) => (v + ARENA) * S;
  return (
    <svg className="tsim-flat" viewBox={`0 0 ${W} ${W}`} role="img" aria-label={label}>
      <rect x={0} y={0} width={W} height={W} fill="#1b2030" stroke="#3a4566" />
      {movers.map((m) => (
        <g key={m.id}>
          <polyline points={trails.map((f) => `${P(f.x[m.id])},${P(f.z[m.id])}`).join(' ')} fill="none" stroke={m.look.colour} strokeOpacity={0.55} strokeWidth={2} />
          <circle cx={P(frame.x[m.id])} cy={P(frame.z[m.id])} r={9} fill={m.look.colour} />
          <line x1={P(frame.x[m.id])} y1={P(frame.z[m.id])} x2={P(frame.x[m.id]) + Math.cos(frame.h[m.id]) * 16} y2={P(frame.z[m.id]) + Math.sin(frame.h[m.id]) * 16} stroke="#fff" strokeWidth={2} />
          <text x={P(frame.x[m.id]) + 11} y={P(frame.z[m.id]) - 9} fontSize={13} fill="#e6ecff">{m.id + 1}</text>
        </g>
      ))}
      {showTargets && movers.filter((m) => m.rule === 'chase').map((m) => (
        <line key={`t${m.id}`} x1={P(frame.x[m.id])} y1={P(frame.z[m.id])} x2={P(frame.x[m.target!])} y2={P(frame.z[m.target!])} stroke="#ffd34d" strokeWidth={2.5} strokeDasharray="7 5" />
      ))}
    </svg>
  );
}

export default function AgencyFieldView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'watch', ['watch', 'read']));
  const [seed, setSeed] = useState(() => q.num('seed', DEFAULT_SEED, 0, 0xffffffff));
  const [n, setN] = useState(() => Math.round(q.num('n', 4, MIN_MOVERS, MAX_MOVERS)));
  const [noise, setNoise] = useState(() => Math.round(q.num('noise', 0, 0, 100)));
  const [step, setStep] = useState(0);
  const [flat, setFlat] = useState(false);
  // private: the reader's readings and whether the rules are shown
  const [readings, setReadings] = useState<Record<number, Reading | undefined>>({});
  const [revealed, setRevealed] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);

  useEffect(() => { q.write({ do: entry, seed, n, noise }, { do: 'watch', seed: DEFAULT_SEED, n: 4, noise: 0 }); }, [seed, n, noise]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (entry !== 'read') return;
    const el = document.getElementById('agency-read-h');
    el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'start' });
  }, [entry]);

  const movers = useMemo(() => makeMovers(seed, n), [seed, n]);
  const frames = useMemo(() => simulate(movers, seed, noise / 100), [movers, seed, noise]);
  const clock = useSimClock({ dt: DT, rate: 1, autoplay: false, onStep: () => setStep((s) => (s >= STEPS ? 0 : s + 1)) });
  const frame = frames[Math.min(step, STEPS)];
  const trails = useMemo(() => frames.slice(Math.max(0, step - TRAIL), step + 1), [frames, step]);
  const closeness = useMemo(() => chaseCloseness(movers, frames), [movers, frames]);
  const score = useMemo(() => scoreReadings(movers, readings), [movers, readings]);

  /** a new deal or a new count clears the readings: they were about other movers */
  const clearReadings = () => { setReadings({}); setRevealed(false); setFocus(null); };
  const restart = () => { clock.pause(); clock.reset(); setStep(0); };
  const reset = () => { restart(); clearReadings(); setNoise(0); setN(4); setSeed(DEFAULT_SEED); setFlat(false); };

  const name = (m: Mover) => `${m.id + 1}: ${m.look.name}`;
  const description = [
    `${movers.length} movers on a square floor, seen from above and in front, at ${(step * DT).toFixed(1)} of ${DURATION} s.`,
    `Random turning added to every rule: ${noise}%.`,
    movers.map((m) => `Mover ${name(m)} at x ${frame.x[m.id].toFixed(1)}, z ${frame.z[m.id].toFixed(1)}.`).join(' '),
    revealed ? `Rules shown: ${movers.map((m) => `${m.id + 1} ${RULE_LABEL[m.rule]}`).join('; ')}.` : 'The rules are hidden.',
  ].join(' ');

  const controls: ControlDef[] = [
    { kind: 'slider', id: 't', label: 'Time', min: 0, max: STEPS, step: 1, value: step, onChange: (v) => { clock.pause(); setStep(v); }, hint: `${(step * DT).toFixed(1)} s of ${DURATION} s` },
    { kind: 'slider', id: 'noise', label: 'Random turning added to every rule', min: 0, max: 100, step: 5, value: noise, unit: '%', onChange: (v) => setNoise(v),
      hint: 'The rules stay the same; only the extra random turning changes. Your readings are kept.' },
    { kind: 'slider', id: 'n', label: 'Movers', min: MIN_MOVERS, max: MAX_MOVERS, step: 1, value: n, onChange: (v) => { setN(v); restart(); clearReadings(); } },
    { kind: 'toggle', id: 'flat', label: 'Flat view (from above)', value: flat || !has3D, onChange: (v) => setFlat(v) },
  ];
  const readouts: Readout[] = [
    { label: 'Time', value: (step * DT).toFixed(1), unit: 's' },
    { label: 'Movers', value: String(movers.length) },
    { label: 'Random turning', value: `${noise}%` },
    { label: 'Seed', value: String(seed) },
  ];
  const presets = [
    { id: 'new', label: 'New movers (next seed)', apply: () => { setSeed((s) => (s + 1) >>> 0); restart(); clearReadings(); } },
    { id: 'noisy', label: 'Same movers, much random turning', apply: () => setNoise(70) },
    { id: 'clean', label: 'Same movers, no random turning', apply: () => setNoise(0) },
  ];

  const three = has3D && !flat;
  const flatView = <FlatField movers={movers} frame={frame} trails={trails} showTargets={revealed} label={description} />;
  return (
    <SimShell spec={spec} clock={clock} onReset={reset} controls={controls} readouts={readouts} presets={presets}
      annotations={[
        'Watch: press Play (or drag Time). Each shape moves by one simple rule that is hidden for now.',
        'Read: for each mover, say what it seems to do. Then reveal the rules and compare.',
        'Change one thing: raise the random turning and watch the same chase become harder to read.',
      ]}>
      <div className="tsim-wrap" data-renderer={three ? '3d' : '2d'} data-testid="agency-scene">
        {three ? (
          <Suspense fallback={flatView}>
            <AgencyField3D description={description} fallback={flatView} movers={movers} frame={frame} trails={trails} showTargets={revealed} focus={focus} />
          </Suspense>
        ) : flatView}
      </div>
      <ul className="tsim-legend" aria-label="Movers">
        {movers.map((m) => <li key={m.id}><span className="tsim-dot" style={{ background: m.look.colour }} aria-hidden="true" />Mover {name(m)}</li>)}
      </ul>

      <section className="tsim-panel" data-private aria-labelledby="agency-read-h">
        <h3 id="agency-read-h" tabIndex={-1}>What does each one seem to do?</h3>
        <p className="note">Your readings stay on this page only. They are not a score of you: they compare a reading of motion with the program that made it.</p>
        <div className="tsim-readings">
          {movers.map((m) => (
            <fieldset key={m.id} className="tsim-reading" onFocus={() => setFocus(m.id)}>
              <legend><span className="tsim-dot" style={{ background: m.look.colour }} aria-hidden="true" />Mover {name(m)}</legend>
              {READINGS.map((r) => (
                <label key={r}><input type="radio" name={`reading-${m.id}`} value={r} checked={readings[m.id] === r} onChange={() => setReadings((x) => ({ ...x, [m.id]: r }))} data-testid={`agency-read-${m.id}-${r}`} />{READING_LABEL[r]}</label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className="chip-row">
          <button className="chip primary" data-testid="agency-reveal" onClick={() => setRevealed((v) => !v)}>{revealed ? 'Hide the rules' : 'Reveal the rules'}</button>
          <button className="chip" onClick={clearReadings}>Clear my readings</button>
        </div>
        <div role="status" data-testid="agency-result">
          {revealed ? (
            <>
              <p><strong>{score.matched} of {movers.length}</strong> readings match what the rules do{score.read < movers.length ? ` (${movers.length - score.read} not read)` : ''}.</p>
              <table className="tsim-table">
                <thead><tr><th scope="col">Mover</th><th scope="col">Your reading</th><th scope="col">The rule</th><th scope="col">Match</th></tr></thead>
                <tbody>
                  {score.rows.map((r) => { const m = movers[r.id]; return (
                    <tr key={r.id}><th scope="row">{name(m)}</th><td>{r.reading ? READING_LABEL[r.reading] : 'not read'}</td><td>{ruleText(m, movers)}</td><td>{r.match === null ? '—' : r.match ? 'yes' : 'no'}</td></tr>
                  ); })}
                </tbody>
              </table>
              {closeness.map((c) => (
                <p key={c.id} className="note">Over the whole run, the {movers[c.id].look.name} stays on average {c.toTarget.toFixed(1)} units from the mover it chases and {c.toOthers.toFixed(1)} units from the others. A dashed yellow line now joins each chaser to its target.</p>
              ))}
              <p className="note">Only two rules here pursue or avoid anything. The others follow fixed or random steering, yet circling and random turns can look like searching, and a noisy chase can look aimless. Seeing intention in a motion is a reading; the rule is what produced it.</p>
            </>
          ) : <p className="note">The rules are hidden. Read as many movers as you like, then reveal.</p>}
        </div>
      </section>
    </SimShell>
  );
}
