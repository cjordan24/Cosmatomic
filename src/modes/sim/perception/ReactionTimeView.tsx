/**
 * reaction-time: a choice reaction-time self-experiment. Blocks of n = 1, 2, 4 or 8 possible targets (keys 1–8 or tap).
 * After a random foreperiod one target lights; the time to the correct response is recorded with performance.now().
 * Anticipations (< 100 ms) and wrong responses are discarded and counted. Results live in React state only.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { Readout } from '@/shared/simulation/contract';
import { LinePlot } from '@/ui/plots';
import { SPECS } from './specs';
import { byTarget, linearFit } from '../time/perceptionStats';

const spec = SPECS.find((s) => s.slug === 'reaction-time')!;
const SIZES = [1, 2, 4, 8];
const PER_BLOCK = 10;
const ANTICIPATION_MS = 100;
type Phase = 'idle' | 'wait' | 'go';
interface Trial { n: number; rt: number }

export default function ReactionTimeView() {
  const [n, setN] = useState(2);
  const [phase, setPhase] = useState<Phase>('idle');
  const [target, setTarget] = useState(-1);
  const [trials, setTrials] = useState<Trial[]>([]);
  const [errors, setErrors] = useState(0);
  const [early, setEarly] = useState(0);
  const [done, setDone] = useState(0);
  const [msg, setMsg] = useState('Choose a block size, then press Space or “Start block”.');
  const r = useRef({ phase: 'idle' as Phase, target: -1, n: 2, done: 0, t0: 0, timer: 0 });

  const go = useCallback((p: Phase) => { r.current.phase = p; setPhase(p); }, []);
  const stop = useCallback(() => { window.clearTimeout(r.current.timer); r.current.target = -1; setTarget(-1); go('idle'); }, [go]);
  const schedule = useCallback(() => {
    window.clearTimeout(r.current.timer);
    r.current.target = -1; setTarget(-1); go('wait');
    r.current.timer = window.setTimeout(() => {
      const k = Math.floor(Math.random() * r.current.n);
      r.current.target = k; setTarget(k);
      r.current.t0 = performance.now();
      go('go');
    }, 800 + Math.random() * 1200);
  }, [go]);
  const startBlock = useCallback(() => {
    r.current.done = 0; setDone(0);
    setMsg(`Block with ${r.current.n} possible target${r.current.n > 1 ? 's' : ''}: wait for a target to light, then press its key or tap it.`);
    schedule();
  }, [schedule]);

  const respond = useCallback((i: number) => {
    const s = r.current;
    if (s.phase === 'idle') return;
    if (s.phase === 'wait') { setEarly((e) => e + 1); setMsg('Too early: anticipation discarded. Wait for the target to light.'); schedule(); return; }
    const rt = performance.now() - s.t0;
    if (rt < ANTICIPATION_MS) { setEarly((e) => e + 1); setMsg(`Faster than ${ANTICIPATION_MS} ms: counted as an anticipation and discarded.`); }
    else if (i !== s.target) { setErrors((e) => e + 1); setMsg('Wrong target: error discarded.'); }
    else {
      setTrials((t) => [...t, { n: s.n, rt }]);
      s.done += 1; setDone(s.done);
      setMsg(`${Math.round(rt)} ms`);
    }
    if (s.done >= PER_BLOCK) { stop(); setMsg(`Block with ${s.n} target${s.n > 1 ? 's' : ''} complete. Choose another block size.`); }
    else schedule();
  }, [schedule, stop]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.metaKey || e.ctrlKey || e.altKey || (el && /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName))) return;
      if (e.key === ' ' && r.current.phase === 'idle') { e.preventDefault(); startBlock(); return; }
      const k = Number(e.key);
      if (Number.isInteger(k) && k >= 1 && k <= 8) { e.preventDefault(); respond(k - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(r.current.timer); };
  }, [respond, startBlock]);

  const pick = (k: number) => { stop(); r.current.n = k; setN(k); setMsg(`Block size ${k} selected. Press Space or “Start block”.`); };
  const clear = () => { stop(); setTrials([]); setErrors(0); setEarly(0); r.current.done = 0; setDone(0); setMsg('Results cleared.'); };

  const groups = byTarget(trials.map((t) => ({ target: Math.log2(t.n), value: t.rt })));
  const fit = linearFit(trials.map((t) => Math.log2(t.n)), trials.map((t) => t.rt));
  const readouts: Readout[] = [
    { label: 'Slope b', value: fit ? fit.slope.toFixed(0) : '—', unit: 'ms per doubling', hint: 'Least-squares fit to all valid trials; needs at least two block sizes.' },
    { label: 'Intercept a', value: fit ? fit.intercept.toFixed(0) : '—', unit: 'ms' },
    { label: 'r²', value: fit ? fit.r2.toFixed(2) : '—' },
    { label: 'Valid trials', value: String(trials.length) },
    { label: 'Errors (discarded)', value: String(errors) },
    { label: 'Anticipations (discarded)', value: String(early) },
    ...groups.map((g) => ({ label: `Mean RT, n = ${2 ** g.target}`, value: g.mean.toFixed(0), unit: `ms (${g.n} trials)` })),
  ];
  const state = phase === 'go' ? `target ${target + 1} is lit` : phase === 'wait' ? 'waiting for a target' : 'no block running';
  const plotAria = groups.length
    ? `Mean reaction time against log₂ of the number of targets: ${groups.map((g) => `${2 ** g.target} targets ${g.mean.toFixed(0)} ms`).join('; ')}${fit ? `; fitted slope ${fit.slope.toFixed(0)} ms per doubling` : ''}.`
    : 'No trials yet.';

  return (
    <SimShell spec={spec} personal readouts={readouts}
      annotations={[
        'Your results never leave this tab: they are held only in this page’s memory and vanish when you close it or press Clear results.',
        `Each block has ${PER_BLOCK} valid trials. After a random wait of 0.8–2 s one target lights: press its number key (1–${n}) or tap it.`,
        `Responses faster than ${ANTICIPATION_MS} ms and wrong targets are discarded and counted.`,
        'The plot shows your mean reaction time for each block size (bars: ±1 sd) and the straight-line fit RT = a + b·log₂(n).',
      ]}>
      <div className="chip-row" role="group" aria-label="Block size (number of possible targets)" style={{ marginBottom: 8 }}>
        {SIZES.map((k) => <button key={k} type="button" className={`chip${k === n ? ' active' : ''}`} aria-pressed={k === n} onClick={() => pick(k)}>{k} target{k > 1 ? 's' : ''}</button>)}
        <button type="button" className="chip" onClick={startBlock} disabled={phase !== 'idle'}>Start block (Space)</button>
        <button type="button" className="chip" onClick={clear}>Clear results</button>
      </div>
      <div className="sim-canvas-wrap" role="group" aria-label={`Reaction-time targets: ${n} possible, ${state}; ${done} of ${PER_BLOCK} trials in this block.`}
        style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(n, 4)}, 1fr)`, gap: 8, padding: 12 }}>
        {Array.from({ length: n }, (_, i) => (
          <button key={i} type="button" aria-label={`Target ${i + 1}${i === target ? ', lit' : ''}`}
            onPointerDown={(e) => { e.preventDefault(); respond(i); }}
            style={{ minHeight: 64, borderRadius: 10, fontSize: 18, border: '1px solid var(--line)', touchAction: 'manipulation',
              background: i === target ? 'var(--accent)' : 'rgba(255,255,255,0.03)', color: i === target ? '#04101a' : 'var(--text-dim)' }}>
            {i + 1}
          </button>
        ))}
      </div>
      <p className="sim-message inline" aria-live="polite">{msg} {phase !== 'idle' && `(${done}/${PER_BLOCK})`}</p>
      {groups.length ? (
        <LinePlot width={640} height={240} xLabel="log₂(number of targets n)" yLabel="mean reaction time (ms)" ariaLabel={plotAria} xDomain={[-0.25, 3.25]} legend="tl"
          series={fit ? [{ points: [[0, fit.intercept], [3, fit.intercept + 3 * fit.slope]], color: 'var(--text-dim)', dashed: true, label: 'fit a + b·log₂(n)' }] : []}
          errorBars={groups.map((g) => ({ x: g.target, y: g.mean, lo: Number.isFinite(g.sd) ? g.sd : 0, hi: Number.isFinite(g.sd) ? g.sd : 0, color: 'var(--accent)', title: `${2 ** g.target} targets: ${g.mean.toFixed(0)} ms` }))} />
      ) : <p className="note">No trials yet: the plot appears after your first valid response.</p>}
    </SimShell>
  );
}
