/**
 * muller-lyer: method-of-adjustment self-experiment. A standard shaft of fixed length and a comparison shaft whose
 * length the user adjusts until they look equal. Which figure (fins out / fins in) is adjustable alternates by trial;
 * the start length is randomised. Illusion % = |standard − comparison| / standard × 100. Results live in React state only.
 */
import { useState, type KeyboardEvent } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { mean } from '../time/perceptionStats';

const spec = SPECS.find((s) => s.slug === 'muller-lyer')!;
const STD = 180, MIN = 100, MAX = 280, FIN = 28, MIN_TRIALS = 6;
type Config = 'in' | 'out'; // which figure is adjustable: fins in or fins out
interface Trial { config: Config; comparison: number }
const startLength = () => Math.round(STD * (Math.random() < 0.5 ? 0.7 + Math.random() * 0.15 : 1.15 + Math.random() * 0.15));
const illusion = (c: number) => (Math.abs(STD - c) / STD) * 100;

/** a horizontal shaft centred at (cx, y), with fins out (tails, opening away from the shaft) or in (arrowheads) */
function Figure({ cx, y, len, fins, angle, showFins, color }: { cx: number; y: number; len: number; fins: Config; angle: number; showFins: boolean; color: string }) {
  const x0 = cx - len / 2, x1 = cx + len / 2, a = (angle * Math.PI) / 180;
  const dx = FIN * Math.cos(a) * (fins === 'out' ? 1 : -1), dy = FIN * Math.sin(a);
  return (
    <g stroke={color} strokeWidth={3} strokeLinecap="round" fill="none">
      <line x1={x0} y1={y} x2={x1} y2={y} />
      {showFins && <path d={`M${x0 - dx},${y - dy} L${x0},${y} L${x0 - dx},${y + dy} M${x1 + dx},${y - dy} L${x1},${y} L${x1 + dx},${y + dy}`} />}
    </g>
  );
}

export default function MullerLyerView() {
  const [angle, setAngle] = useState(30);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [config, setConfig] = useState<Config>('in');
  const [len, setLen] = useState(startLength);
  const [truth, setTruth] = useState(false);
  const [msg, setMsg] = useState('Adjust the lower line until both lines look equally long, then press “Looks equal” (or Enter).');

  const last = trials.length ? trials[trials.length - 1].comparison : len;
  const stdFins: Config = config === 'in' ? 'out' : 'in';
  const record = () => {
    setTrials((t) => [...t, { config, comparison: len }]);
    setConfig((c) => (c === 'in' ? 'out' : 'in'));
    setLen(startLength()); setTruth(false);
    setMsg(`Recorded trial ${trials.length + 1}. The next trial starts with a new length; the adjustable figure has changed.`);
  };
  const clear = () => { setTrials([]); setTruth(false); setLen(startLength()); setMsg('Results cleared.'); };
  const nudge = (d: number) => setLen((l) => Math.min(MAX, Math.max(MIN, l + d)));
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); nudge(e.shiftKey ? -5 : -1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); nudge(e.shiftKey ? 5 : 1); }
    else if (e.key === 'Enter') { e.preventDefault(); record(); }
  };

  const enough = trials.length >= MIN_TRIALS;
  const per = (c: Config) => mean(trials.filter((t) => t.config === c).map((t) => illusion(t.comparison)));
  const fmt = (v: number) => (Number.isFinite(v) ? v.toFixed(1) : '—');
  const readouts: Readout[] = [
    { label: 'Trials recorded', value: String(trials.length) },
    { label: 'Fin angle', value: String(angle), unit: '°' },
    ...(enough ? [
      { label: 'Mean illusion, fins-in line adjusted', value: fmt(per('in')), unit: '%' },
      { label: 'Mean illusion, fins-out line adjusted', value: fmt(per('out')), unit: '%' },
      { label: 'Mean illusion, overall', value: fmt(mean(trials.map((t) => illusion(t.comparison)))), unit: '%' },
    ] : [{ label: 'Illusion', value: `after ${MIN_TRIALS} trials`, hint: 'Results are hidden until you have done enough trials, so they cannot steer your settings.' }]),
  ];
  const controls: ControlDef[] = [
    { kind: 'slider', id: 'angle', label: 'Fin angle (between fin and shaft)', min: 10, max: 80, step: 5, value: angle, unit: '°', onChange: setAngle, hint: 'Changes the figures, and with them the size of the illusion.' },
  ];
  const aria = truth
    ? `Truth shown: the fins are hidden and both shafts are drawn from the same starting point; the standard is ${STD} units and your last recorded setting is ${last} units.`
    : `Müller-Lyer figures: the upper line has fins ${stdFins} and a fixed length; the lower line has fins ${config} and is adjustable. Fin angle ${angle}°.`;

  return (
    <SimShell spec={spec} personal controls={controls} readouts={readouts}
      annotations={[
        'Your results never leave this tab: they are held only in this page’s memory and vanish when you close it or press Clear results.',
        'Drag the slider, or focus the figure and use the arrow keys (Shift for steps of 5); Enter records “Looks equal”.',
        `No feedback is given after a trial. After ${MIN_TRIALS} trials your mean illusion % = |standard − comparison| / standard × 100 appears for each configuration.`,
        '“Show the truth” removes the fins and lines up the standard and your last recorded setting so you can compare them directly.',
      ]}>
      <div className="sim-canvas-wrap">
        <svg viewBox="0 0 400 220" role="img" aria-label={aria} tabIndex={0} onKeyDown={onKey} style={{ width: '100%', height: 'auto', outline: 'none' }}>
          {truth ? (
            <g>
              <line x1={60} y1={80} x2={60 + STD} y2={80} stroke="var(--text)" strokeWidth={3} />
              <line x1={60} y1={140} x2={60 + last} y2={140} stroke="var(--accent)" strokeWidth={3} />
              <line x1={60 + STD} y1={60} x2={60 + STD} y2={160} stroke="var(--text-dim)" strokeDasharray="4 3" />
              <text x={20} y={190} style={{ fill: 'var(--text-dim)', fontSize: 12 }}>fins removed, left ends aligned; upper: standard,</text>
              <text x={20} y={206} style={{ fill: 'var(--text-dim)', fontSize: 12 }}>lower: your last setting; dashed: end of the standard</text>
            </g>
          ) : (
            <g>
              <Figure cx={200} y={70} len={STD} fins={stdFins} angle={angle} showFins color="var(--text)" />
              <Figure cx={200} y={150} len={len} fins={config} angle={angle} showFins color="var(--accent)" />
            </g>
          )}
        </svg>
      </div>
      <label className="sim-control" style={{ display: 'block' }}>
        <span className="sim-control-label">Adjustable (lower) line length, in drawing units — no number shown on purpose</span>
        <input type="range" min={MIN} max={MAX} step={1} value={len} onChange={(e) => setLen(Number(e.target.value))} aria-valuetext="adjustable line length" style={{ width: '100%' }} />
      </label>
      <div className="chip-row" style={{ margin: '8px 0' }}>
        <button type="button" className="chip active" onClick={record}>Looks equal</button>
        <button type="button" className="chip" onClick={() => setTruth((v) => !v)} disabled={!enough} aria-pressed={truth}>{truth ? 'Hide the truth' : 'Show the truth'}</button>
        <button type="button" className="chip" onClick={clear}>Clear results</button>
      </div>
      <p className="sim-message inline" aria-live="polite">{msg}</p>
    </SimShell>
  );
}
