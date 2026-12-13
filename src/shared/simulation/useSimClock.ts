/**
 * Fixed-step simulation clock (Expansion T-C1). Contract: ./contract.ts (SimClockOptions, SimClock).
 *
 * Real time from requestAnimationFrame is scaled by `rate × speed` and fed into an accumulator; the model advances
 * only in whole steps of `dt` simulated seconds, so results do not depend on the frame rate. A long frame (tab in the
 * background, a slow device) is capped at MAX_FRAME_S real seconds and at MAX_STEPS_PER_FRAME steps, so the model
 * never tries to "catch up" on minutes of missed time in one go.
 *
 * Reduced motion (settings.reducedMotion): the clock never autoplays and pauses if the setting is switched on while it
 * runs. The user can still press play or step one frame at a time.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useVoyager } from '@/shared/store';
import type { SimClock, SimClockOptions } from './contract';

/** speed multipliers offered in the shell */
export const SIM_SPEEDS = [0.25, 0.5, 1, 2, 4] as const;
/** longest real frame (s) that is integrated; anything longer is treated as this */
export const MAX_FRAME_S = 0.1;
/** cap on fixed steps per animation frame */
export const MAX_STEPS_PER_FRAME = 240;

export interface AccumulatorResult { steps: number; acc: number }

/**
 * Pure accumulator step. `acc` is leftover simulated time (s) from the previous frame; `realDt` is the real frame
 * time (s). Returns how many fixed steps to run now and the new leftover. Leftover time beyond the step cap is
 * dropped (the simulation slows down instead of freezing the page).
 */
export function advanceAccumulator(acc: number, realDt: number, rate: number, speed: number, dt: number, maxSteps = MAX_STEPS_PER_FRAME): AccumulatorResult {
  if (!(dt > 0) || !Number.isFinite(realDt) || realDt <= 0) return { steps: 0, acc };
  const frame = Math.min(realDt, MAX_FRAME_S);
  let a = acc + frame * rate * speed;
  // tolerate floating-point shortfall so 10 × 0.1 makes exactly 10 steps of 0.1
  const eps = dt * 1e-9;
  let steps = Math.floor((a + eps) / dt);
  if (steps > maxSteps) { steps = maxSteps; a = steps * dt; }
  a -= steps * dt;
  if (a < 0) a = 0;
  return { steps, acc: a };
}

/** nearest offered speed (setSpeed accepts any value but the shell only offers SIM_SPEEDS) */
export const clampSpeed = (s: number) => (Number.isFinite(s) && s > 0 ? Math.min(Math.max(s, SIM_SPEEDS[0]), SIM_SPEEDS[SIM_SPEEDS.length - 1]) : 1);

export function useSimClock(opts: SimClockOptions): SimClock {
  const { rate = 1, dt = 1 / 60, autoplay = true } = opts;
  const reducedMotion = useVoyager((s) => s.settings.reducedMotion);
  const [playing, setPlaying] = useState(() => autoplay && !reducedMotion);
  const [speed, setSpeedState] = useState(1);
  const [t, setT] = useState(0);

  // the latest callback / parameters, read inside the animation loop without restarting it
  const onStepRef = useRef(opts.onStep);
  const params = useRef({ rate, dt, speed });
  useLayoutEffect(() => { onStepRef.current = opts.onStep; params.current = { rate, dt, speed }; });
  const tRef = useRef(0);
  const accRef = useRef(0);

  // reduced motion switched on while running → stop
  useEffect(() => { if (reducedMotion) setPlaying(false); }, [reducedMotion]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last: number | null = null;
    const frame = (now: number) => {
      const realDt = last === null ? 0 : (now - last) / 1000;
      last = now;
      const p = params.current;
      const { steps, acc } = advanceAccumulator(accRef.current, realDt, p.rate, p.speed, p.dt);
      accRef.current = acc;
      for (let i = 0; i < steps; i++) {
        tRef.current += p.dt;
        onStepRef.current(p.dt, tRef.current);
      }
      if (steps > 0) setT(tRef.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const play = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const step = useCallback(() => {
    setPlaying(false);
    const d = params.current.dt;
    tRef.current += d;
    onStepRef.current(d, tRef.current);
    setT(tRef.current);
  }, []);
  const reset = useCallback(() => {
    tRef.current = 0;
    accRef.current = 0;
    setT(0);
  }, []);
  const setSpeed = useCallback((s: number) => setSpeedState(clampSpeed(s)), []);

  return useMemo<SimClock>(() => ({ t, playing, speed, play, pause, toggle, step, reset, setSpeed }), [t, playing, speed, play, pause, toggle, step, reset, setSpeed]);
}

export default useSimClock;
