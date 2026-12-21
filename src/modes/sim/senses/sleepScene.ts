/**
 * The state both renderers of sleep-night draw (3D in SleepNight3D, flat SVG in SleepFlat). Decided by the view.
 */
import type { ReportMarker, Segment, Stage, TheoryId } from './sleepModel';

export const SLEEP_MODES = ['scrub', 'theories', 'reports', 'compare'] as const;
export type SleepMode = (typeof SLEEP_MODES)[number];

export interface SleepScene {
  mode: SleepMode;
  night: Segment[];
  total: number;
  t: number;
  markers: ReportMarker[];
  selected: number | null;
  spans: [number, number][];
  theory: TheoryId | null;
}

export const STAGE_COLOUR: Record<Stage, string> = { Wake: '#e6ecff', REM: '#f39a4a', N1: '#9fd8ff', N2: '#5aa7f2', N3: '#3a5bd0' };

/** Fixed node positions of the schematic "brain" (x forward = front). Regions are a drawing, not anatomy. */
export const NODES: { id: string; label: string; p: [number, number, number]; region: 'back' | 'front' | 'middle' }[] = [
  { id: 'b1', label: 'sensory area 1', p: [-1.6, 0.3, -0.6], region: 'back' },
  { id: 'b2', label: 'sensory area 2', p: [-1.7, -0.2, 0.5], region: 'back' },
  { id: 'b3', label: 'sensory area 3', p: [-1.1, 0.7, 0.4], region: 'back' },
  { id: 'm1', label: 'middle area 1', p: [-0.2, 0.8, -0.5], region: 'middle' },
  { id: 'm2', label: 'middle area 2', p: [0.1, -0.4, 0.7], region: 'middle' },
  { id: 'f1', label: 'front area 1', p: [1.5, 0.4, -0.3], region: 'front' },
  { id: 'f2', label: 'front area 2', p: [1.4, -0.2, 0.5], region: 'front' },
];
export const HUB: [number, number, number] = [0, 0.15, 0];
