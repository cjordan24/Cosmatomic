/** Phase 32: the Game of Life laboratory. Opens in place at #/<environment>/game-of-life?p=<preset> and at #/sim/game-of-life. */
import type { SimulationSpec } from '@/shared/knowledge/schema';
import { LIFE_SLUG } from './route';

export const SPECS: SimulationSpec[] = [
  {
    slug: LIFE_SLUG, title: 'Game of Life experiments', discipline: 'mathematics', fidelity: 'quantitative',
    summary: 'Conway’s cellular automaton on a finite grid: draw cells, seed a board, step it and compare runs. Each environment section has its own experiment with its own question.',
    limitations: [
      'A finite grid with an explicit edge rule (dead edges, a torus or a cylinder). The textbook Life board is infinite.',
      'Life is an invented rule. Each experiment says where its comparison with the section’s subject stops; nothing here measures or predicts anything physical, biological, historical or psychological.',
      'Rule variants other than B3/S23 are labelled as variants.',
      'Boards you draw or paint stay in this page; nothing is stored or sent.',
    ],
    equations: [
      { expr: 'alive′ = (alive ∧ N ∈ S) ∨ (¬alive ∧ N ∈ B)', name: 'update of every cell at once', variables: [{ symbol: 'N', meaning: 'live cells among the eight neighbours' }, { symbol: 'B, S', meaning: 'birth and survival counts; Conway: B = {3}, S = {2, 3}' }] },
    ],
    concepts: [],
    keywords: ['Conway', 'Game of Life', 'cellular automaton', 'B3/S23', 'glider', 'blinker'],
    sources: [],
    load: () => import('./LifeLab'),
  },
];
