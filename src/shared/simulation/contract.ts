/**
 * Simulation framework contract (Expansion Wave 1). Implemented by Team C1 in this folder:
 *   useSimClock.ts  → export function useSimClock(opts: SimClockOptions): SimClock
 *   SimShell.tsx    → export function SimShell(props: SimShellProps): JSX.Element
 *   canvas.ts       → export function useCanvas2D(draw: (ctx, size) => void, deps): RefObject<HTMLCanvasElement>
 * Domain simulations (C2–C5) depend ONLY on these types and exports, never on each other.
 *
 * Rules every simulation follows:
 *  - Model maths lives in a pure .ts module (no React) next to the view, with a tests/science test.
 *  - The view renders <SimShell spec=…> and puts its canvas/SVG in children; SimShell draws the
 *    fidelity badge, limitations, controls, presets, play/pause/step/reset/speed and labels toggle.
 *  - Time advances only through useSimClock (respects settings.reducedMotion: starts paused, no autoplay).
 *  - Only scientifically meaningful controls. Units on every slider. Readouts show computed values.
 *  - Canvas/SVG has role="img" and an aria-label that states the current state in words
 *    (e.g. "Metaphase: 4 chromosomes aligned at the cell's equator").
 */
import type { ReactNode } from 'react';
import type { SimulationSpec } from '@/shared/knowledge/schema';

export interface SimClockOptions {
  /** simulated seconds advanced per real second at speed 1 */
  rate?: number;
  /** fixed physics step in simulated seconds (sub-stepped inside each frame) */
  dt?: number;
  /** called for every fixed step while playing */
  onStep: (dt: number, t: number) => void;
  /** start playing on mount unless reduced motion is on (default true) */
  autoplay?: boolean;
}
export interface SimClock {
  t: number; playing: boolean; speed: number;
  play(): void; pause(): void; toggle(): void;
  /** advance exactly one fixed step while paused */
  step(): void;
  /** t = 0; the caller resets its own model state in onReset */
  reset(): void;
  setSpeed(s: number): void;
}

export type ControlDef =
  | { kind: 'slider'; id: string; label: string; min: number; max: number; step: number; value: number; unit?: string; onChange(v: number): void; hint?: string }
  | { kind: 'select'; id: string; label: string; value: string; options: { value: string; label: string }[]; onChange(v: string): void; hint?: string }
  | { kind: 'toggle'; id: string; label: string; value: boolean; onChange(v: boolean): void; hint?: string };

export interface Readout { label: string; value: string; unit?: string; hint?: string }
export interface Preset { id: string; label: string; apply(): void; description?: string }
/** ordered stages for step-through demonstrations (mitosis phases, front passage …) */
export interface Stage { id: string; label: string; description: string }

export interface SimShellProps {
  /** Phase 32: the readouts and the drawing hold the reader's own trial results; both are marked `data-private` so notebook snapshots skip them */
  personal?: boolean;
  spec: SimulationSpec;
  /** omit for purely stage-driven (conceptual) demos */
  clock?: SimClock;
  /** unit shown after the clock time (W4 contract change, proposed by T-C2/T-C4/T-C5); default 's' */
  timeUnit?: string;
  onReset?: () => void;
  controls?: ControlDef[];
  readouts?: Readout[];
  presets?: Preset[];
  stages?: { list: Stage[]; current: number; onSelect(i: number): void };
  labels?: { value: boolean; onChange(v: boolean): void };
  /** short annotations rendered beside the canvas (what to notice now) */
  annotations?: string[];
  children: ReactNode;
}
