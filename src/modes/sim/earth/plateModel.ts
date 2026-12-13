/**
 * Plate boundaries — a conceptual, staged illustration (not a geodynamic model).
 * The only arithmetic is kinematic: at a constant relative plate speed v, the plates move d = v·t apart
 * (or together). The speed is a user-chosen value, not a measurement of any particular boundary.
 */
import type { Stage } from '@/shared/simulation/contract';

export type BoundaryKind = 'divergent' | 'convergent-oc' | 'convergent-oo' | 'convergent-cc' | 'transform';

export interface BoundaryInfo {
  kind: BoundaryKind;
  label: string;
  motion: 'apart' | 'together' | 'sideways';
  crust: string;
  features: string[];
  stages: Stage[];
}

export const BOUNDARIES: BoundaryInfo[] = [
  {
    kind: 'divergent', label: 'Divergent (spreading ridge)', motion: 'apart',
    crust: 'New oceanic crust is created.',
    features: ['mid-ocean ridge or continental rift valley', 'basaltic volcanism', 'shallow earthquakes'],
    stages: [
      { id: 'pull', label: 'Plates pull apart', description: 'Two plates move away from each other; the lithosphere between them thins.' },
      { id: 'melt', label: 'Mantle rises and melts', description: 'Hot mantle rock rises to fill the gap; the drop in pressure lets part of it melt.' },
      { id: 'crust', label: 'New crust forms', description: 'Magma erupts or solidifies at the ridge axis, forming new oceanic crust that is carried away on both sides.' },
    ],
  },
  {
    kind: 'convergent-oc', label: 'Convergent: ocean–continent', motion: 'together',
    crust: 'Oceanic crust is consumed by subduction.',
    features: ['deep ocean trench', 'volcanic mountain arc on the continent', 'earthquakes from shallow to deep along the sinking slab'],
    stages: [
      { id: 'meet', label: 'Plates converge', description: 'An oceanic plate and a continental plate move toward each other.' },
      { id: 'subduct', label: 'Denser plate subducts', description: 'The denser oceanic plate bends down beneath the continent, forming a trench.' },
      { id: 'arc', label: 'Volcanic arc forms', description: 'Water released from the sinking slab lowers the melting point of the mantle above it; the magma rises to build volcanoes on the continent.' },
    ],
  },
  {
    kind: 'convergent-oo', label: 'Convergent: ocean–ocean', motion: 'together',
    crust: 'Oceanic crust is consumed by subduction.',
    features: ['deep ocean trench', 'volcanic island arc', 'earthquakes along the sinking slab'],
    stages: [
      { id: 'meet', label: 'Plates converge', description: 'Two oceanic plates move toward each other.' },
      { id: 'subduct', label: 'One plate subducts', description: 'The older, denser plate sinks beneath the other, forming a trench.' },
      { id: 'arc', label: 'Island arc forms', description: 'Melting above the slab feeds a curved chain of volcanic islands on the overriding plate.' },
    ],
  },
  {
    kind: 'convergent-cc', label: 'Convergent: continent–continent', motion: 'together',
    crust: 'Continental crust is thickened; neither plate subducts far because continental crust is buoyant.',
    features: ['high mountain belt', 'folding and thrust faulting', 'widespread earthquakes, little volcanism'],
    stages: [
      { id: 'close', label: 'Ocean basin closes', description: 'The ocean between two continents is consumed by subduction until the continents meet.' },
      { id: 'collide', label: 'Continents collide', description: 'Buoyant continental crust resists sinking, so the plates crumple.' },
      { id: 'uplift', label: 'Crust thickens and rises', description: 'Folding and stacking of thrust sheets thicken the crust and raise a mountain range.' },
    ],
  },
  {
    kind: 'transform', label: 'Transform', motion: 'sideways',
    crust: 'Crust is neither created nor destroyed.',
    features: ['strike-slip fault', 'shallow earthquakes', 'offset ridge segments on the sea floor'],
    stages: [
      { id: 'lock', label: 'Plates slide past', description: 'Two plates move horizontally past each other along a fault.' },
      { id: 'strain', label: 'Strain builds', description: 'Friction locks the fault, so the rocks either side bend elastically as the plates keep moving.' },
      { id: 'slip', label: 'Sudden slip', description: 'When stress exceeds the fault strength, the rocks slip and release energy as an earthquake.' },
    ],
  },
];

export const boundary = (k: BoundaryKind) => BOUNDARIES.find((b) => b.kind === k)!;

/** distance moved (km) at relative speed v (cm/yr) over t (million years) */
export const plateDisplacementKm = (vCmPerYr: number, tMyr: number) => vCmPerYr * 1e-5 * tMyr * 1e6;
