/** pattern-evidence: scene types and constants shared by the view and the lazy 3D renderer (kept apart so the 3D chunk stays lazy). */
import type { Pt } from '@/modes/sim/perception/clusteringModel';
import type { Frame, Mover } from '@/modes/sim/traditions/agencyModel';
import type { Arm, Card, Part } from './patternModel';

export type ClusterView = 'top' | 'oblique' | 'low';
export const CLUSTER_VIEWS: Record<ClusterView, { pos: [number, number, number]; label: string }> = {
  top: { pos: [0, 9, 0.01], label: 'From above' },
  oblique: { pos: [0, 5, 6.5], label: 'At an angle' },
  low: { pos: [0, 0.9, 7.5], label: 'Low, near the plane' },
};

export type PatternScene =
  | { kind: 'select'; cards: Card[]; open: number[]; showAll: boolean }
  | { kind: 'placebo'; blinded: boolean; compared: [Arm, Arm]; standing: Part[] }
  | { kind: 'cluster'; pts: Pt[]; view: ClusterView; links: [number, number][] }
  | { kind: 'motion'; left: { movers: Mover[]; frame: Frame; trail: Frame[] }; right: { movers: Mover[]; frame: Frame; trail: Frame[] }; targetLine: 'left' | 'right' | null }
  | { kind: 'imitate'; finals: number[]; baseline: number[] };

export const PART_COLOUR: Record<Part, string> = { course: '#7d8db8', expectation: '#b48cf2', active: '#5fd09a' };
