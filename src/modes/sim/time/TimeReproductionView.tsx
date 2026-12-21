/**
 * time-reproduction view: a self-experiment. A target square is shown for a duration drawn from TARGETS; the user then
 * holds space or presses on the pad for the same time. Results live only in React state. Statistics: perceptionStats.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { byTarget, cv, indifferencePoint, linearFit } from './perceptionStats';

const spec = SPECS.find((s) => s.slug === 'time-reproduction')!;
const TARGETS = [0.4, 0.7, 1.0, 1.4, 2.0];
const MIN_TRIALS = 10, MIN_S = 0.1, MAX_S = 4;
type Phase = 'idle' | 'wait' | 'flash' | 'ready' | 'holding';
interface Trial { target: number; value: number }

export default function TimeReproductionView() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [trials, setTrials] = useState<Trial[]>([]);
  const [msg, setMsg] = useState('Press “Start trial” (or the space bar) to begin.');
  const target = useRef(1), pressAt = useRef(0), timers = useRef<number[]>([]), phaseRef = useRef<Phase>('idle');
  const go = (p: Phase) => { phaseRef.current = p; setPhase(p); };
  const clearTimers = () => { timers.current.forEach((id) => window.clearTimeout(id)); timers.current = []; };
  useEffect(() => clearTimers, []);

  const start = useCallback(() => {
    clearTimers();
    target.current = TARGETS[Math.floor(Math.random() * TARGETS.length)];
    go('wait'); setMsg('Watch the square…');
    const delay = 700 + Math.random() * 600;
    timers.current.push(window.setTimeout(() => {
      go('flash');
      timers.current.push(window.setTimeout(() => { go('ready'); setMsg('Now hold the space bar or press and hold the pad for the same time.'); }, target.current * 1000));
    }, delay));
  }, []);
  const down = useCallback(() => {
    const p = phaseRef.current;
    if (p === 'idle') { start(); return; }
    if (p === 'wait' || p === 'flash') { clearTimers(); go('idle'); setMsg('Trial cancelled: you pressed before the square had disappeared. Start again.'); return; }
    if (p === 'ready') { pressAt.current = performance.now(); go('holding'); setMsg('Holding… release when the time matches.'); }
  }, [start]);
  const up = useCallback(() => {
    if (phaseRef.current !== 'holding') return;
    const value = (performance.now() - pressAt.current) / 1000;
    go('idle');
    if (value < MIN_S) setMsg(`Trial cancelled: held only ${value.toFixed(2)} s (below ${MIN_S} s, probably an accidental tap).`);
    else if (value > MAX_S) setMsg(`Trial cancelled: held ${value.toFixed(2)} s (above ${MAX_S} s, longer than any target allows).`);
    else { setTrials((t) => [...t, { target: target.current, value }]); setMsg(`Recorded: target ${target.current.toFixed(1)} s, you held ${value.toFixed(2)} s. Start the next trial.`); }
  }, []);

  useEffect(() => {
    const skip = (e: KeyboardEvent) => e.code !== 'Space' || e.repeat || (e.target instanceof HTMLElement && (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || (e.target.tagName === 'BUTTON' && phaseRef.current === 'idle')));
    const kd = (e: KeyboardEvent) => { if (skip(e)) return; e.preventDefault(); down(); };
    const ku = (e: KeyboardEvent) => { if (e.code !== 'Space' || phaseRef.current !== 'holding') return; e.preventDefault(); up(); };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); };
  }, [down, up]);

  const fit = trials.length >= MIN_TRIALS ? linearFit(trials.map((t) => t.target), trials.map((t) => t.value)) : null;
  const ip = fit ? indifferencePoint(fit) : null;
  const groups = byTarget(trials);
  const readouts: Readout[] = [
    { label: 'Trials recorded', value: `${trials.length}${trials.length < MIN_TRIALS ? ` (fit after ${MIN_TRIALS})` : ''}` },
    ...(fit ? [
      { label: 'Fitted slope b', value: fit.slope.toFixed(3) },
      { label: 'Intercept a', value: fit.intercept.toFixed(3), unit: 's' },
      { label: 'Regression index ρ = 1 − b', value: (1 - fit.slope).toFixed(3) },
      { label: 'Indifference point a/(1 − b)', value: ip === null ? 'not defined (slope not between 0 and 1)' : ip.toFixed(2), unit: ip === null ? undefined : 's' },
      { label: 'Fit R²', value: fit.r2.toFixed(3) },
    ] : [{ label: 'Linear fit', value: fit === null && trials.length >= MIN_TRIALS ? 'needs at least two different targets' : 'not yet shown' }]),
    ...groups.map((g) => {
      const c = cv(trials.filter((t) => t.target === g.target).map((t) => t.value));
      return { label: `Target ${g.target.toFixed(1)} s (n = ${g.n})`, value: `mean ${g.mean.toFixed(2)} s, CV ${Number.isFinite(c) ? c.toFixed(2) : '— (needs 2 trials)'}` };
    }),
  ];

  const ok = fit !== null;
  const aria = `Reproduced versus target duration: ${trials.length} trials${ok ? `, fitted slope ${fit.slope.toFixed(2)}` : ''}. ${msg}`;
  const padStyle = { width: '100%', maxWidth: 360, minHeight: 120, margin: '8px auto', display: 'grid', placeItems: 'center', borderRadius: 12, border: '1px solid var(--line)', userSelect: 'none' as const, touchAction: 'none', cursor: 'pointer',
    background: phase === 'holding' ? 'rgba(111,211,255,0.25)' : 'rgba(255,255,255,0.03)' };

  return (
    <SimShell spec={spec} personal readouts={readouts}
      annotations={[
        'Your results never leave this tab: they are kept only in memory and disappear when you leave or press “Clear results”.',
        `Each trial: a square appears for one of ${TARGETS.join(', ')} s. When it disappears, hold the space bar or press and hold the pad for the same time.`,
        `Trials shorter than ${MIN_S} s or longer than ${MAX_S} s are cancelled. The fit appears after ${MIN_TRIALS} trials.`,
        'In the plot, the dashed line is perfect reproduction (reproduced = target); dots with bars are your mean ± SD per target.',
      ]}>
      <div role="img" aria-label={phase === 'flash' ? 'Target square showing' : 'Target area empty'} style={{ display: 'grid', placeItems: 'center', height: 110 }}>
        <div style={{ width: 90, height: 90, borderRadius: 8, background: phase === 'flash' ? 'var(--accent)' : 'transparent', border: '1px dashed var(--line)' }} />
      </div>
      <p className="note" aria-live="polite" style={{ textAlign: 'center' }}>{msg}</p>
      <div role="button" tabIndex={-1} aria-label="Response pad: press and hold" style={padStyle}
        onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); down(); }} onPointerUp={up} onPointerCancel={up}>
        <span className="note">{phase === 'holding' ? 'Holding…' : phase === 'ready' ? 'Press and hold' : phase === 'idle' ? 'Tap to start a trial' : 'Wait…'}</span>
      </div>
      <div className="chip-row" style={{ justifyContent: 'center' }}>
        <button className="chip" onClick={start} disabled={phase !== 'idle'}>Start trial</button>
        <button className="chip" onClick={() => { clearTimers(); go('idle'); setTrials([]); setMsg('Results cleared.'); }}>Clear results</button>
      </div>
      <LinePlot width={640} height={300} xLabel="target duration (s)" yLabel="reproduced duration (s)" ariaLabel={aria} xDomain={[0, 2.4]} yDomain={[0, Math.max(2.4, ...trials.map((t) => t.value))]} legend="tl"
        series={[
          { points: [[0, 0], [4, 4]], color: 'var(--text-dim)', dashed: true, label: 'reproduced = target' },
          ...(ok ? [{ points: [[0, fit.intercept], [2.4, fit.intercept + 2.4 * fit.slope]] as [number, number][], color: 'var(--accent)', label: `fit: slope ${fit.slope.toFixed(2)}` }] : []),
        ]}
        markers={trials.map((t) => ({ x: t.target, y: t.value, color: 'rgba(160,160,170,0.6)' }))}
        errorBars={groups.map((g) => ({ x: g.target, y: g.mean, lo: Number.isFinite(g.sd) ? g.sd : 0, hi: Number.isFinite(g.sd) ? g.sd : 0, color: 'var(--warn)', title: `${g.target} s: mean ${g.mean.toFixed(2)} s` }))} />
    </SimShell>
  );
}
