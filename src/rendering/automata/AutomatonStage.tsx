/**
 * One living model (Phase 36): colony, drawing, camera input and a small row of buttons. It runs only while it is on
 * screen in a visible tab. With reduced motion it starts still, already grown, and runs if the visitor asks for it.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { createColony } from '@/core/simulation/colony';
import { useVoyager } from '@/shared/store';
import { Viewport } from '../Viewport';
import { CellField } from './CellField';
import { FlatField } from './FlatField';
import type { AutomatonPreset } from './look';
import { FOV, makeOrbit, reset, turn, zoom } from './orbit';
import { useOrbitInput } from './useOrbitInput';
import './automaton.css';

const STEP = Math.PI / 12, CLOSER = 1 / 1.2;

export function AutomatonStage({ preset, name, description, low = false }: { preset: AutomatonPreset; name: string; description: string; /** a phone or a small machine: draw at a lower resolution */ low?: boolean }) {
  const reduced = useVoyager((s) => s.settings.reducedMotion);
  const [held, setHeld] = useState(reduced), [seen, setSeen] = useState(false), [awake, setAwake] = useState(!document.hidden);
  const root = useRef<HTMLDivElement>(null), view = useRef<HTMLDivElement>(null), wake = useRef<() => void>(() => {});
  const colony = useMemo(() => createColony(preset.sim, preset.seed), [preset]);
  const orbit = useMemo(() => makeOrbit(preset.camera), [preset]);
  const nudge = useCallback(() => wake.current(), []);
  useOrbitInput(view, orbit, nudge);

  useEffect(() => setHeld(reduced), [reduced]);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.05 }); io.observe(root.current!);
    const vis = () => setAwake(!document.hidden); document.addEventListener('visibilitychange', vis);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, []);

  const report = useCallback(() => { const d = root.current?.dataset; if (d) { d.generation = String(colony.generation); d.population = String(colony.population); } }, [colony]);
  useEffect(report, [report]);

  const act = (f: () => void) => () => { f(); nudge(); };
  const left = act(() => turn(orbit, -STEP, 0)), right = act(() => turn(orbit, STEP, 0)), up = act(() => turn(orbit, 0, STEP)), downward = act(() => turn(orbit, 0, -STEP));
  const nearer = act(() => zoom(orbit, CLOSER)), farther = act(() => zoom(orbit, 1 / CLOSER)), home = act(() => reset(orbit));
  const key = (e: KeyboardEvent) => {
    const f = ({ ArrowLeft: left, ArrowRight: right, ArrowUp: up, ArrowDown: downward, '+': nearer, '=': nearer, '-': farther, _: farther, '0': home } as Record<string, () => void>)[e.key];
    if (f && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); f(); }
  };

  const running = !held && seen && awake;
  const field = { colony, preset, orbit, running, drift: reduced ? 0 : preset.drift, wake, onGeneration: report };
  return (
    <div className="automaton" ref={root} data-automaton={preset.sim.mode} data-running={running}>
      <div className="automaton-view" ref={view} tabIndex={0} role="application" aria-label={`Living model: ${name}. Arrow keys turn it, plus and minus move closer and back, zero resets it.`} aria-description={description} onKeyDown={key}>
        <Viewport className="automaton-canvas" frameloop="demand" maxDpr={low ? 1.5 : 2} camera={{ fov: FOV, near: 0.1, far: 200, position: [0, 0, preset.camera.dist] }} flatView={<FlatField {...field} />}>
          <CellField {...field} />
        </Viewport>
      </div>
      <div className="automaton-bar" role="group" aria-label="Model view">
        <button onClick={left} aria-label="Rotate model left">◀</button>
        <button onClick={right} aria-label="Rotate model right">▶</button>
        <button onClick={up} aria-label="Look from higher">▲</button>
        <button onClick={downward} aria-label="Look from lower">▼</button>
        <button onClick={nearer} aria-label="Move closer">＋</button>
        <button onClick={farther} aria-label="Move back">−</button>
        <button onClick={home} aria-label="Reset model" title="Back to the starting view">⟲</button>
        <button onClick={() => setHeld((h) => !h)} aria-pressed={held} aria-label="Hold model still" title={held ? 'Let it run' : 'Hold it still'}>{held ? '▷' : '❙❙'}</button>
      </div>
    </div>
  );
}
