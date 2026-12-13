/**
 * weather-front: qualitative cross-section of a cold front, warm sector and warm front moving past an observer
 * (fronts.ts). Time and distance are schematic "model" units; nothing here is to scale.
 */
import { useRef, useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import { useSimClock } from '@/shared/simulation/useSimClock';
import type { ControlDef, Preset, Readout, SimClock, Stage } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import {
  DEFAULT_FRONTS, frontsAt, occlusionTime, surfaceAirMass, warmAirBase, frontSurfaceHeight, observerPhase, timeForPhase,
  PHASE_TEXT, PHASE_ORDER, CUMULIFORM_BAND, STRATIFORM_EXTENT, WARM_RAIN_EXTENT, type FrontParams, type ObserverPhase,
} from './fronts';

const spec = SPECS.find((s) => s.slug === 'weather-front')!;
const X_MAX = 120, Z_MAX = 14;
const W = 720, H = 360, GROUND = H - 40;
const sx = (x: number) => (x / X_MAX) * W;
const sz = (z: number) => GROUND - (Math.min(z, Z_MAX) / Z_MAX) * (GROUND - 20);
const T_END = 60;
const COLORS = { cold: '#3f7fd6', cool: '#7fb2e5', warm: '#e0884a' };
const STAGE_PHASES: ObserverPhase[] = [...PHASE_ORDER, 'occlusion-passage'];

export default function FrontView() {
  const [t, setT] = useState(0);
  const [xObs, setXObs] = useState(70);
  const [ratio, setRatio] = useState(DEFAULT_FRONTS.vc / DEFAULT_FRONTS.vw);
  const [labels, setLabels] = useState(true);
  const params: FrontParams = { ...DEFAULT_FRONTS, vc: DEFAULT_FRONTS.vw * ratio };

  const clockRef = useRef<SimClock | null>(null);
  const clock = useSimClock({
    rate: 1, dt: 1 / 30,
    onStep: (dt) => setT((v) => { const n = v + dt; if (n >= T_END) { clockRef.current?.pause(); return T_END; } return n; }),
  });
  clockRef.current = clock;

  const s = frontsAt(t, params);
  const phase = observerPhase(xObs, s);
  const info = PHASE_TEXT[phase];
  const tOcc = occlusionTime(params);

  // sample the section
  const N = 240;
  const xs = Array.from({ length: N + 1 }, (_, i) => (i / N) * X_MAX);
  const base = xs.map((x) => warmAirBase(x, s, params));
  const wedge = (pick: 'cold' | 'cool') => {
    const pts = xs.map((x) => `${sx(x)},${sz(frontSurfaceHeight(x, s, params)[pick])}`);
    return `${sx(0)},${GROUND} ${pts.join(' ')} ${sx(X_MAX)},${GROUND}`;
  };
  const warmTop = `${xs.map((x) => `${sx(x)},${sz(Z_MAX)}`).join(' ')} ${xs.slice().reverse().map((x, i) => `${sx(x)},${sz(base[N - i])}`).join(' ')}`;

  // cloud shapes (schematic)
  const strat = { x0: s.xw, x1: Math.min(X_MAX, s.xw + STRATIFORM_EXTENT) };
  const stratPts = (() => {
    const out: string[] = [];
    for (let x = strat.x0; x <= strat.x1; x += 0.5) out.push(`${sx(x)},${sz(warmAirBase(x, s, params) + 1.2)}`);
    for (let x = strat.x1; x >= strat.x0; x -= 0.5) out.push(`${sx(x)},${sz(warmAirBase(x, s, params) + 0.3)}`);
    return out.join(' ');
  })();
  const cumX0 = s.xc - CUMULIFORM_BAND.behind, cumX1 = s.xc + CUMULIFORM_BAND.ahead;

  const stageIdx = Math.max(0, STAGE_PHASES.indexOf(phase));
  const stages: Stage[] = STAGE_PHASES.map((ph) => ({ id: ph, label: PHASE_TEXT[ph].label, description: PHASE_TEXT[ph].weather }));
  const selectStage = (i: number) => {
    clock.pause();
    const tt = timeForPhase(STAGE_PHASES[i], xObs, params);
    if (tt !== null) setT(Math.min(tt, T_END));
  };

  const controls: ControlDef[] = [
    { kind: 'slider', id: 'obs', label: 'Observer position', min: 40, max: 110, step: 1, value: xObs, unit: 'section units', onChange: setXObs },
    { kind: 'slider', id: 'ratio', label: 'Cold-front speed ÷ warm-front speed', min: 0.8, max: 3, step: 0.1, value: Number(ratio.toFixed(1)), hint: 'Above 1 the cold front catches up and the system occludes. Illustrative.', onChange: (v) => { setRatio(v); setT(0); clock.reset(); } },
    { kind: 'slider', id: 't', label: 'Model time', min: 0, max: T_END, step: 0.1, value: Number(t.toFixed(1)), unit: 'model s', onChange: (v) => { clock.pause(); setT(v); } },
  ];
  const presets: Preset[] = [
    { id: 'start', label: 'Young low', description: 'Fronts well apart', apply: () => { clock.pause(); setT(0); } },
    { id: 'occluded', label: 'Occluding', description: 'Just after the cold front catches the warm front', apply: () => { clock.pause(); if (Number.isFinite(tOcc)) setT(Math.min(T_END, tOcc + 3)); } },
    { id: 'equal', label: 'Equal speeds', description: 'Cold front no faster than the warm front: no occlusion', apply: () => { setRatio(1); setT(0); clock.reset(); } },
  ];
  const readouts: Readout[] = [
    { label: 'Observer', value: info.label },
    { label: 'Air at the ground', value: surfaceAirMass(xObs, s) },
    { label: 'Weather (typical)', value: info.weather },
    { label: 'Wind', value: info.wind },
    { label: 'Occluded', value: s.occluded ? 'yes' : Number.isFinite(tOcc) ? `in ${(tOcc - t).toFixed(1)} model s` : 'never (cold front not faster)' },
  ];
  const annotations = [
    `${info.label}: ${info.air}.`,
    'The warm-front surface slopes gently, so lifting is gradual and widespread layered (stratiform) cloud and rain spread far ahead of it.',
    'The cold-front surface is much steeper and lifts air abruptly: a narrow band of showers and thunderstorms along or just ahead of it.',
    'Educational demonstration, not a forecast. Not to scale; vertical scale greatly exaggerated.',
  ];

  const aria = `Weather front cross-section, system moving left to right. ${s.occluded ? 'The cold front has caught the warm front and the warm air is lifted off the ground.' : 'From left: cold air, the cold front, the warm sector, the warm front, then cool air.'} The observer is ${info.label.toLowerCase()}: ${info.weather}`;

  return (
    <SimShell spec={spec} clock={clock} timeUnit="model s" onReset={() => setT(0)} controls={controls} readouts={readouts} presets={presets}
      stages={{ list: stages, current: stageIdx, onSelect: selectStage }} labels={{ value: labels, onChange: setLabels }} annotations={annotations}>
      <div className="sim-canvas-wrap">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
          <polygon points={warmTop} fill={COLORS.warm} fillOpacity={0.35} />
          <polygon points={wedge('cool')} fill={COLORS.cool} fillOpacity={0.55} />
          <polygon points={wedge('cold')} fill={COLORS.cold} fillOpacity={0.7} />
          {strat.x1 > strat.x0 && <polygon points={stratPts} fill="#d8dde6" fillOpacity={0.8} />}
          {/* rain under the near part of the stratiform shield */}
          {!s.occluded && Array.from({ length: 12 }, (_, i) => s.xw + (i + 0.5) * (WARM_RAIN_EXTENT / 12)).filter((x) => x < X_MAX).map((x) => (
            <line key={`r${x}`} x1={sx(x)} x2={sx(x) - 4} y1={sz(warmAirBase(x, s, params) + 0.3)} y2={GROUND} stroke="#9fc4ff" strokeOpacity={0.5} strokeDasharray="3 5" />
          ))}
          {cumX1 > 0 && cumX0 < X_MAX && (
            <g>
              <rect x={sx(Math.max(0, cumX0))} y={sz(12)} width={sx(cumX1) - sx(Math.max(0, cumX0))} height={sz(Math.max(0.5, warmAirBase(s.xc, s, params))) - sz(12)} fill="#eef1f6" fillOpacity={0.85} rx={6} />
              {Array.from({ length: 6 }, (_, i) => cumX0 + (i + 0.5) * ((cumX1 - cumX0) / 6)).filter((x) => x > 0 && x < X_MAX).map((x) => (
                <line key={`c${x}`} x1={sx(x)} x2={sx(x) - 5} y1={sz(warmAirBase(x, s, params) + 0.5)} y2={GROUND} stroke="#9fc4ff" strokeOpacity={0.8} strokeWidth={2} />
              ))}
            </g>
          )}
          <line x1={0} x2={W} y1={GROUND} y2={GROUND} stroke="var(--text-dim)" />
          {/* surface front symbols */}
          {s.xc > 0 && s.xc < X_MAX && <polygon points={`${sx(s.xc)},${GROUND} ${sx(s.xc) - 9},${GROUND + 10} ${sx(s.xc) - 9},${GROUND - 1}`} fill={COLORS.cold} />}
          {!s.occluded && s.xw > 0 && s.xw < X_MAX && <circle cx={sx(s.xw)} cy={GROUND + 4} r={6} fill={COLORS.warm} />}
          {/* observer */}
          <g>
            <line x1={sx(xObs)} x2={sx(xObs)} y1={GROUND} y2={GROUND + 18} stroke="var(--accent)" strokeWidth={2} />
            <circle cx={sx(xObs)} cy={GROUND + 22} r={4} fill="var(--accent)" />
          </g>
          {labels && <>
            <text x={10} y={20} fill="var(--text-dim)" fontSize={12}>system moves →</text>
            {s.xc > 4 && <text x={sx(Math.max(4, s.xc - 10))} y={GROUND - 8} fill="#fff" fontSize={12} textAnchor="middle">cold air</text>}
            {!s.occluded && s.xw - s.xc > 10 && <text x={sx((s.xc + s.xw) / 2)} y={GROUND - 8} fill="var(--text)" fontSize={12} textAnchor="middle">warm sector</text>}
            {s.xw < X_MAX - 10 && <text x={sx(Math.min(X_MAX - 6, s.xw + 20))} y={GROUND - 8} fill="var(--text)" fontSize={12} textAnchor="middle">cool air</text>}
            <text x={sx(Math.min(X_MAX - 8, Math.max(8, s.xc)))} y={sz(12.6)} fill="var(--text)" fontSize={11} textAnchor="middle">{s.occluded ? 'occluded front' : 'cold front: cumuliform band'}</text>
            {!s.occluded && strat.x1 > strat.x0 + 8 && <text x={sx((strat.x0 + strat.x1) / 2)} y={sz(warmAirBase((strat.x0 + strat.x1) / 2, s, params) + 2.2)} fill="var(--text)" fontSize={11} textAnchor="middle">warm front: stratiform cloud</text>}
            <text x={sx(xObs)} y={GROUND + 36} fill="var(--accent)" fontSize={11} textAnchor="middle">observer</text>
            <text x={W - 8} y={20} fill="var(--text-dim)" fontSize={11} textAnchor="end">schematic · vertical scale exaggerated</text>
          </>}
        </svg>
      </div>
      <p className="note">
        Related: staged storm life cycles and fronts at <a href="#/meteorology/storms">Meteorology → Storms</a>; why lifted air makes cloud at <a href="#/meteorology/air">Meteorology → Air</a>.
      </p>
    </SimShell>
  );
}
