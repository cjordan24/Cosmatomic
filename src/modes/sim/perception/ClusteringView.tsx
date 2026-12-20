/**
 * clustering-illusion: one uniform random pattern and one jittered-grid ("even") pattern, randomly placed left/right.
 * The user guesses which is random; the reveal shows the Clark–Evans ratio R of each against a Monte Carlo
 * random-pattern expectation (150 patterns of the same n), and optionally the nearest-neighbour links.
 */
import { useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useCanvas2D, themeColor } from '@/shared/simulation/canvas';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { clarkEvans, evenPattern, randomExpectation, randomPattern, type Pt } from './clusteringModel';
import { rng } from '@/modes/sim/time/entropyModel';

const spec = SPECS.find((s) => s.slug === 'clustering-illusion')!;
type Side = 'left' | 'right';

function nearestIndex(pts: Pt[]): number[] {
  return pts.map((p, i) => {
    let best = Infinity, bi = i;
    pts.forEach((q, j) => { if (j !== i) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) { best = d; bi = j; } } });
    return bi;
  });
}

function PatternCanvas({ pts, lines, label, ring }: { pts: Pt[]; lines: boolean; label: string; ring: string | null }) {
  const nn = useMemo(() => (lines ? nearestIndex(pts) : []), [pts, lines]);
  const ref = useCanvas2D((ctx, { width, height }) => {
    const s = Math.min(width, height) - 16, ox = (width - s) / 2, oy = (height - s) / 2;
    const dot = themeColor('--text', '#e8eef5');
    ctx.strokeStyle = 'rgba(160,160,170,0.4)'; ctx.lineWidth = 1; ctx.strokeRect(ox, oy, s, s);
    if (lines) {
      ctx.strokeStyle = themeColor('--accent', '#6fd3ff'); ctx.lineWidth = 1;
      pts.forEach((p, i) => { const q = pts[nn[i]]; ctx.beginPath(); ctx.moveTo(ox + p[0] * s, oy + p[1] * s); ctx.lineTo(ox + q[0] * s, oy + q[1] * s); ctx.stroke(); });
    }
    ctx.fillStyle = dot;
    for (const p of pts) { ctx.beginPath(); ctx.arc(ox + p[0] * s, oy + p[1] * s, 2.6, 0, Math.PI * 2); ctx.fill(); }
    if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.strokeRect(ox - 4, oy - 4, s + 8, s + 8); }
  }, [pts, lines, nn, ring]);
  return <canvas ref={ref} className="sim-canvas" style={{ aspectRatio: '1 / 1', minHeight: 0 }} role="img" aria-label={label} />;
}

export default function ClusteringView() {
  const [n, setN] = useState(80);
  const [seed, setSeed] = useState(1);
  const [guess, setGuess] = useState<Side | null>(null);
  const [lines, setLines] = useState(false);
  const [tally, setTally] = useState({ right: 0, wrong: 0 });

  const expected = useMemo(() => randomExpectation(n, 150), [n]);
  const pair = useMemo(() => {
    const randomSide: Side = rng(seed * 31 + 7)() < 0.5 ? 'left' : 'right';
    return { randomSide, random: randomPattern(n, seed * 2 + 1), even: evenPattern(n, seed * 2 + 2) };
  }, [n, seed]);
  const rRandom = clarkEvans(pair.random, expected.mean), rEven = clarkEvans(pair.even, expected.mean);
  const left = pair.randomSide === 'left' ? pair.random : pair.even, right = pair.randomSide === 'left' ? pair.even : pair.random;
  const revealed = guess !== null;

  const choose = (s: Side) => {
    if (revealed) return;
    setGuess(s);
    setTally((t) => (s === pair.randomSide ? { ...t, right: t.right + 1 } : { ...t, wrong: t.wrong + 1 }));
  };
  const newPair = (nn = n) => { setN(nn); setSeed((x) => x + 1); setGuess(null); setLines(false); };

  const name = (side: Side) => (side === pair.randomSide ? 'random (uniform placement)' : 'even (jittered grid)');
  const rOf = (side: Side) => (side === pair.randomSide ? rRandom : rEven);
  const controls: ControlDef[] = [
    { kind: 'slider', id: 'n', label: 'Points per pattern n', min: 30, max: 200, step: 10, value: n, unit: 'points', onChange: (v) => newPair(v), hint: 'Draws a new pair.' },
    { kind: 'toggle', id: 'nn', label: 'Show nearest-neighbour links', value: lines, onChange: setLines },
  ];
  const readouts: Readout[] = [
    { label: 'Your guesses', value: `${tally.right} correct, ${tally.wrong} incorrect` },
    { label: 'Expected mean NN distance (random)', value: expected.mean.toFixed(4), unit: 'side lengths', hint: `Monte Carlo over 150 random patterns of ${n} points; standard error ${expected.se.toFixed(4)}.` },
    { label: 'Clark–Evans R, left', value: revealed ? rOf('left').toFixed(2) : 'hidden until you guess' },
    { label: 'Clark–Evans R, right', value: revealed ? rOf('right').toFixed(2) : 'hidden until you guess' },
  ];
  const label = (side: Side, pts: Pt[]) => `${side === 'left' ? 'Left' : 'Right'} pattern of ${pts.length} dots${revealed ? `: ${name(side)}, Clark–Evans R ${rOf(side).toFixed(2)}` : ''}${lines ? ', nearest-neighbour links drawn' : ''}.`;
  const ring = (side: Side) => (revealed ? (side === pair.randomSide ? themeColor('--accent', '#6fd3ff') : 'rgba(160,160,170,0.6)') : null);

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts}
      annotations={[
        'One pattern places every dot independently and uniformly at random; the other is a jittered grid. Which is random?',
        'R = mean nearest-neighbour distance ÷ the same mean expected for random dots: R < 1 clustered, R ≈ 1 random, R > 1 regular.',
        revealed ? `${guess === pair.randomSide ? 'Correct' : 'Not this time'}: the ${pair.randomSide} pattern is the random one (outlined in the accent colour).` : 'Pick the one you think is random.',
      ]}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
        {(['left', 'right'] as Side[]).map((side) => (
          <div key={side} className="sim-canvas-wrap" style={{ margin: 0 }}>
            <PatternCanvas pts={side === 'left' ? left : right} lines={lines} label={label(side, side === 'left' ? left : right)} ring={ring(side)} />
            <p className="note" style={{ textAlign: 'center', margin: 6 }}>
              {revealed ? `${name(side)} · R = ${rOf(side).toFixed(2)}` : <button type="button" className="chip" onClick={() => choose(side)}>This one ({side}) is random</button>}
            </p>
          </div>
        ))}
      </div>
      <div className="chip-row" style={{ margin: '8px 0' }}>
        <button type="button" className="chip" onClick={() => newPair()}>New pair</button>
        <button type="button" className="chip" aria-pressed={lines} onClick={() => setLines((v) => !v)}>{lines ? 'Hide' : 'Draw'} nearest-neighbour lines</button>
      </div>
    </SimShell>
  );
}
