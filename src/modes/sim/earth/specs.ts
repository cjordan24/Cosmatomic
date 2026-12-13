import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'plate-tectonics', title: 'Plate boundaries (conceptual)', discipline: 'earth',
    summary: 'Step through what happens at divergent, convergent and transform plate boundaries, in labelled cross-sections.',
    fidelity: 'conceptual',
    limitations: [
      'A labelled cartoon of a sequence, not a geodynamic model: no mantle flow, stresses or temperatures are computed.',
      'Not to scale; vertical relief is greatly exaggerated.',
      'The plate speed is an input used only for the displacement readout (d = v·t), not a measurement of any boundary.',
      'Real boundaries combine motions (oblique convergence, microplates) and evolve over time.',
    ],
    equations: [
      { expr: 'd = v·t', name: 'constant-speed displacement', variables: [{ symbol: 'v', meaning: 'relative plate speed', unit: 'cm yr⁻¹' }, { symbol: 't', meaning: 'time', unit: 'Myr' }, { symbol: 'd', meaning: 'relative displacement', unit: 'km' }] },
    ],
    concepts: ['plate-tectonics', 'plate-boundaries', 'earthquakes', 'volcanoes', 'mountain-building'],
    keywords: ['subduction', 'mid-ocean ridge', 'transform fault', 'continental collision', 'volcanic arc', 'trench', 'earthquakes'],
    sources: [],
    load: () => import('./PlateView'),
  },
];
