/**
 * Stage player for the staged (conceptual) biology demos: the sim clock advances a 0…1 progress within the current
 * stage and moves to the next stage when it reaches 1, stopping at the last. With reduced motion the clock does not
 * autoplay (useSimClock) and the drawing shows each stage settled (progress 1) instead of interpolating.
 */
import { useCallback, useRef, useState } from 'react';
import { useSimClock } from '@/shared/simulation/useSimClock';
import { useVoyager } from '@/shared/store';
import type { SimClock } from '@/shared/simulation/contract';

export interface StagePlayer { index: number; progress: number; select(i: number): void; restart(): void; clock: SimClock; reducedMotion: boolean }

export function useStagePlayer(nStages: number, secondsPerStage = 3): StagePlayer {
  const reducedMotion = useVoyager((s) => s.settings.reducedMotion);
  const st = useRef({ index: 0, progress: 0 });
  const [, setTick] = useState(0);
  const clockRef = useRef<SimClock | null>(null);
  const nRef = useRef(nStages);
  nRef.current = nStages;

  const clock = useSimClock({
    rate: 1,
    dt: 1 / 30,
    onStep: (dt) => {
      const s = st.current;
      s.progress += dt / secondsPerStage;
      if (s.progress >= 1) {
        if (s.index < nRef.current - 1) { s.index += 1; s.progress = 0; } else { s.progress = 1; clockRef.current?.pause(); }
      }
      setTick((t) => t + 1);
    },
  });
  clockRef.current = clock;

  const select = useCallback((i: number) => {
    st.current = { index: Math.max(0, Math.min(nRef.current - 1, i)), progress: clockRef.current?.playing ? 0 : 1 };
    setTick((t) => t + 1);
  }, []);
  const restart = useCallback(() => { st.current = { index: 0, progress: 0 }; setTick((t) => t + 1); }, []);

  const index = Math.min(st.current.index, nStages - 1);
  return { index, progress: reducedMotion ? 1 : st.current.progress, select, restart, clock, reducedMotion };
}
