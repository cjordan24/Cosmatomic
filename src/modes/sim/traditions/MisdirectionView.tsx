/**
 * misdirection-stage view (Phase 32, Stage 6, traditions/science). #/traditions/misdirection-stage
 *
 * Watch from the audience seat; the page pauses and asks where the token is; then replay from a second camera with the
 * route and the line of sight drawn. Changing the wall height changes how much of the move the audience camera can
 * see (computed, misdirectionModel.tripVisibility). The cue can be switched off.
 *
 * Address (shareable, nothing personal): do (watch | second), cam, wall (hundredths), cue. The guess is React state
 * only, inside `data-private`; it is never stored or sent.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { use3DAvailable } from '@/rendering/Scene3D';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import {
  CAMERAS, CUP_X, CUP_Z, DURATION, FPS, T, WALL, WALL_H_DEFAULT, WALL_H_MAX, cueOverlap, lowestHidingWall, stageAt, tripVisibility, type CameraId,
} from './misdirectionModel';
import './traditionsSims.css';

const spec = SPECS.find((s) => s.slug === 'misdirection-stage')!;
const Misdirection3D = lazy(() => import('./Misdirection3D'));
const CAM_IDS = Object.keys(CAMERAS) as CameraId[];
type Guess = 'left' | 'right' | 'unsure';
const GUESS_LABEL: Record<Guess, string> = { left: 'Under the left cup', right: 'Under the right cup', unsure: 'I could not tell' };

/** front and top elevations (the fallback): the same state, drawn flat */
function FlatStage({ t, wallH, cue, showPath, label }: { t: number; wallH: number; cue: boolean; showPath: boolean; label: string }) {
  const s = stageAt(t, wallH, cue);
  const X = (x: number) => 150 + x * 50, Yf = (y: number) => 120 - y * 80, Zt = (z: number) => 210 + z * 50;
  return (
    <svg className="tsim-flat tsim-flat-wide" viewBox="0 0 300 290" role="img" aria-label={label}>
      <text x={6} y={14} fontSize={11} fill="#9aa6c8">From the audience seat (front)</text>
      <rect x={X(-2.8)} y={Yf(0)} width={280} height={4} fill="#2a2f44" />
      {[-1, 1].map((k, i) => <rect key={k} x={X(k * CUP_X - 0.36)} y={Yf(s.cupLift[i] + 0.62)} width={36} height={50} fill="#b4552d" />)}
      {!s.hidden && <circle cx={X(s.token[0])} cy={Yf(s.token[1])} r={6} fill="#5fd09a" />}
      {wallH > 0 && <rect x={X(WALL.x0)} y={Yf(wallH)} width={(WALL.x1 - WALL.x0) * 50} height={wallH * 80} fill="#56628f" />}
      {s.cue > 0 && <polygon points="30,60 40,45 50,60 40,75" fill="#ffd34d" />}
      <text x={6} y={162} fontSize={11} fill="#9aa6c8">From above (second camera)</text>
      <rect x={X(-2.8)} y={Zt(-1.2)} width={280} height={120} fill="#2a2f44" />
      <rect x={X(WALL.x0)} y={Zt(WALL.z0)} width={(WALL.x1 - WALL.x0) * 50} height={5} fill="#56628f" />
      {[-1, 1].map((k) => <circle key={k} cx={X(k * CUP_X)} cy={Zt(CUP_Z)} r={18} fill="none" stroke="#b4552d" strokeWidth={3} />)}
      {showPath && <line x1={X(-CUP_X)} y1={Zt(CUP_Z)} x2={X(CUP_X)} y2={Zt(CUP_Z)} stroke="#5fd09a" strokeDasharray="5 4" />}
      <circle cx={X(s.token[0])} cy={Zt(s.token[2])} r={6} fill="#5fd09a" />
    </svg>
  );
}

export default function MisdirectionView() {
  const q = useSimQuery();
  const has3D = use3DAvailable();
  const [entry] = useState(() => q.str('do', 'watch', ['watch', 'second']));
  const [cam, setCam] = useState<CameraId>(() => q.str('cam', entry === 'second' ? 'above' : 'audience', CAM_IDS) as CameraId);
  const [wall, setWall] = useState(() => Math.round(q.num('wall', WALL_H_DEFAULT * 100, 0, WALL_H_MAX * 100)));
  const [cue, setCue] = useState(() => q.flag('cue', true));
  const [frame, setFrame] = useState(0);
  const [flat, setFlat] = useState(false);
  // private: the guess, and whether the method is shown
  const [guess, setGuess] = useState<Guess | null>(null);
  const [asked, setAsked] = useState(false);
  const [showPath, setShowPath] = useState(entry === 'second');

  useEffect(() => { q.write({ do: entry, cam, wall, cue }, { do: 'watch', cam: entry === 'second' ? 'above' : 'audience', wall: WALL_H_DEFAULT * 100, cue: true }); }, [cam, wall, cue]); // eslint-disable-line react-hooks/exhaustive-deps

  const wallH = wall / 100;
  const t = frame / FPS;
  const clock = useSimClock({
    dt: 1 / FPS, rate: 1, autoplay: false,
    onStep: () => setFrame((f) => (f + 1 > DURATION * FPS ? 0 : f + 1)),
  });
  // the first watch from the audience seat stops where the question is asked
  useEffect(() => {
    if (!asked && cam === 'audience' && clock.playing && t >= T.ask) { setAsked(true); clock.pause(); setFrame(Math.round(T.ask * FPS)); }
  }, [t, asked, cam, clock]);
  const state = useMemo(() => stageAt(t, wallH, cue), [t, wallH, cue]);
  const vis = useMemo(() => tripVisibility(wallH), [wallH]);
  const lowest = useMemo(() => lowestHidingWall(), []);

  const replayFrom = (c: CameraId) => { clock.pause(); clock.reset(); setCam(c); setFrame(0); setShowPath(c !== 'audience'); };
  const reset = () => { clock.pause(); clock.reset(); setFrame(0); setCam('audience'); setWall(WALL_H_DEFAULT * 100); setCue(true); setGuess(null); setAsked(false); setShowPath(false); setFlat(false); };

  const where = state.blocker === 'wall' ? 'hidden from the audience seat by the wall' : state.blocker === 'cup' ? 'covered by a cup' : 'in view of the audience seat';
  const description = [
    `Camera: ${CAMERAS[cam].label}. Time ${t.toFixed(1)} of ${DURATION} s.`,
    `The token is at x ${state.token[0].toFixed(2)}, ${where}.`,
    `Wall height ${wallH.toFixed(2)} units. Cue ${cue ? (state.cue > 0 ? 'showing' : 'on, not showing now') : 'off'}.`,
    showPath ? 'The token’s route and the line of sight from the audience seat are drawn.' : '',
  ].filter(Boolean).join(' ');

  const controls: ControlDef[] = [
    { kind: 'slider', id: 't', label: 'Time', min: 0, max: DURATION * FPS, step: 1, value: frame, onChange: (v) => { clock.pause(); setFrame(v); }, hint: `${t.toFixed(1)} s of ${DURATION} s` },
    { kind: 'select', id: 'cam', label: 'Camera', value: cam, options: CAM_IDS.map((c) => ({ value: c, label: CAMERAS[c].label })), onChange: (v) => replayFrom(v as CameraId) },
    { kind: 'slider', id: 'wall', label: 'Front wall height', min: 0, max: WALL_H_MAX * 100, step: 1, value: wall, unit: '× 0.01', onChange: (v) => setWall(v), hint: 'Lower it and the audience seat can see part of the move.' },
    { kind: 'toggle', id: 'cue', label: 'Bright cue at the far left during the move', value: cue, onChange: setCue },
    { kind: 'toggle', id: 'path', label: 'Show the route and the line of sight', value: showPath, onChange: setShowPath },
    { kind: 'toggle', id: 'flat', label: 'Flat view (front and top)', value: flat || !has3D, onChange: setFlat },
  ];
  const readouts: Readout[] = [
    { label: 'Time', value: t.toFixed(1), unit: 's' },
    { label: 'Token from the audience seat', value: state.hidden ? `hidden (${state.blocker})` : 'in view' },
    { label: 'Share of the move hidden from the audience seat', value: `${Math.round(vis.hiddenShare * 100)}%` },
    { label: 'Seconds of the move in view', value: vis.seenSeconds.toFixed(1), unit: 's' },
    { label: 'Cue shown during the move', value: cueOverlap(cue).toFixed(1), unit: 's' },
    { label: 'Lowest wall that hides the whole move', value: lowest === null ? 'none' : lowest.toFixed(2) },
  ];

  const three = has3D && !flat;
  const flatView = <FlatStage t={t} wallH={wallH} cue={cue} showPath={showPath} label={description} />;
  return (
    <SimShell spec={spec} clock={clock} onReset={reset} controls={controls} readouts={readouts}
      presets={[
        { id: 'audience', label: 'Watch from the audience seat', apply: () => { replayFrom('audience'); setAsked(false); setGuess(null); } },
        { id: 'above', label: 'Replay from above', apply: () => replayFrom('above') },
        { id: 'side', label: 'Replay from the side', apply: () => replayFrom('side') },
      ]}
      annotations={[
        'Watch: press Play from the audience seat. The page pauses after the cups come down and asks where the token is.',
        'Replay from a second camera: the route and the line of sight show how the move was hidden.',
        'Change one thing: lower the front wall, or switch off the cue, and replay.',
      ]}>
      <div className="tsim-wrap" data-renderer={three ? '3d' : '2d'} data-testid="misdirection-scene">
        {three ? (
          <Suspense fallback={flatView}>
            <Misdirection3D key={cam} description={description} fallback={flatView} state={state} wallH={wallH} camera={CAMERAS[cam].pos} showPath={showPath} />
          </Suspense>
        ) : flatView}
      </div>
      <section className="tsim-panel" data-private aria-labelledby="mis-guess-h">
        <h3 id="mis-guess-h" tabIndex={-1}>Where is the token?</h3>
        {asked || guess ? (
          <>
            <div className="chip-row" role="group" aria-label="Your guess">
              {(Object.keys(GUESS_LABEL) as Guess[]).map((g) => <button key={g} className={`chip ${guess === g ? 'active' : ''}`} aria-pressed={guess === g} data-testid={`mis-guess-${g}`} onClick={() => setGuess(g)}>{GUESS_LABEL[g]}</button>)}
            </div>
            <div role="status" data-testid="mis-result">
              {guess && <p>{guess === 'right' ? 'Right: it is under the right cup.' : 'It is under the right cup.'} Replay from above or from the side to see the route it took behind the wall, while the cue rose at the far left.</p>}
            </div>
          </>
        ) : <p className="note">Press Play from the audience seat. The question appears when the cups are down.</p>}
        <p className="note">Your guess stays on this page only. The page computes what the wall and cups block from the audience seat; it does not model where anyone looks or what they notice.</p>
      </section>
    </SimShell>
  );
}
