/**
 * Phase 32, Stage 9: Game of Life experiments for the atomic mode's routes (one per route; key = 'atomic/<route>').
 *
 * Every stated outcome (`expect`) is checked against the engine in tests/science/phase32-s9-atomic.test.ts. Each
 * experiment says where the comparison with its page stops: Life is a pattern experiment, never chemistry or physics.
 */
import { CONWAY, PATTERNS, makeGrid, place, seededGrid, wallColumn, type Cell, type LifeGrid, type LifeRule } from '@/core/simulation/life';
import type { LifePreset } from '../presets';

/** labelled variant: births on 3 neighbours, and no live cell ever dies */
export const NO_DEATH: LifeRule = { id: 'B3/S012345678', label: 'Variant B3/S012345678 (no cell ever dies)', birth: [3], survive: [0, 1, 2, 3, 4, 5, 6, 7, 8] };

export const BEEHIVE_S9: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];
export const L_TROMINO: Cell[] = [[0, 0], [1, 0], [0, 1]];
export const DOMINO: Cell[] = [[0, 0], [1, 0]];
export const T_TETROMINO: Cell[] = [[0, 0], [1, 0], [2, 0], [1, 1]];
export const I_PENTOMINO: Cell[] = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]];
/** lightweight spaceship */
export const LWSS: Cell[] = [[1, 0], [4, 0], [0, 1], [0, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3]];
/** pulsar (period 3, 48 cells, 13 × 13) */
export const PULSAR: Cell[] = (() => {
  const c: Cell[] = [];
  for (const r of [0, 5, 7, 12]) for (const k of [2, 3, 4, 8, 9, 10]) { c.push([k, r]); c.push([r, k]); }
  return c;
})();
/** the glider turned half round (travels up and to the left) */
export const GLIDER_BACK_S9: Cell[] = PATTERNS.glider.map(([x, y]) => [2 - x, 2 - y]);

const blockLattice = (w: number, h: number, missing?: Cell): LifeGrid => {
  let g = makeGrid(w, h);
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) g = place(g, PATTERNS.block, x, y);
  if (missing) g.cells[missing[1] * w + missing[0]] = 0;
  return g;
};

export const PRESETS_ATOMIC: LifePreset[] = [
  {
    id: 'atomic-table', key: 'atomic/table', title: 'A row that repeats',
    question: 'If the same small pattern repeats along a row, does the whole row also repeat in time, and after how many generations?',
    expect: 'Four blinkers sit in a row. Every generation has 12 live cells, and every second generation is identical to the start: in the stack, generations 0, 2, 4 … look the same, while 1, 3, 5 … show the blinkers turned upright.',
    breaks: 'The periodic table repeats because electron shells fill in a regular order; these blinkers repeat only because each flips on its own under an invented rule. Nothing about elements can be read from the stack.',
    presentation: 'stack', w: 24, h: 12, boundary: 'dead', rule: CONWAY, seed: 'table-row',
    start: (w, h) => [2, 7, 12, 17].reduce((g, x) => place(g, PATTERNS.blinker, x, 5), makeGrid(w, h)),
  },
  {
    id: 'atomic-element', key: 'atomic/element', title: 'What is under the mask',
    question: 'Part of the board is hidden: can you work out what the hidden cells are doing, and do they come back to where they started?',
    expect: 'Under the amber square sit a beehive (6 cells, never changes) and a blinker (3 cells, flips every generation). The square holds 9 live cells in every generation, and at every even generation exactly the same 9 cells as at the start.',
    breaks: 'An atom’s inside is inferred from spectra and scattering with quantum theory, not guessed from a grid. The shell, cloud and nucleus views on the element page are models with their stated limits.',
    presentation: 'mask', w: 20, h: 20, boundary: 'dead', rule: CONWAY, seed: 'element-mask',
    mask: { x0: 5, y0: 5, x1: 14, y1: 15 },
    start: (w, h) => place(place(place(makeGrid(w, h), BEEHIVE_S9, 7, 7), PATTERNS.blinker, 8, 13), PATTERNS.block, 1, 1),
  },
  {
    id: 'atomic-molecules', key: 'atomic/molecules', title: 'Two blocks, apart and together',
    question: 'Two blocks one cell apart sit still; pushed together until they touch, do they still sit still?',
    expect: 'On board A the two blocks are one empty column apart: nothing ever changes (8 cells). On board B the same two blocks touch and form a 2 × 4 rectangle: it changes shape at the very first generation.',
    breaks: 'Touching blocks are not a chemical bond. Real bond lengths and angles come from measured or computed geometries in the molecule library, and nothing here has charge, electrons or energy.',
    presentation: 'compare', w: 20, h: 12, boundary: 'dead', rule: CONWAY, seed: 'two-blocks',
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.block, 6, 5), PATTERNS.block, 9, 5),
    compare: { labels: ['Board A: one cell apart', 'Board B: touching'], second: (w, h) => place(place(makeGrid(w, h), PATTERNS.block, 6, 5), PATTERNS.block, 8, 5) },
  },
  {
    id: 'atomic-lab', key: 'atomic/lab', title: 'Build the next generation',
    question: 'Can you build the next generation of a small structure by hand, cell by cell, before the hidden rule shows it?',
    expect: 'Inside the square is a toad of 6 cells. Its next generation also has 6 cells but a different, taller shape; the generation after that is the start again.',
    breaks: 'The laboratory checks structures against valence rules and optimises geometry with a force field. Life’s next generation follows one counting rule and checks nothing about chemistry.',
    presentation: 'predict', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'lab-toad',
    mask: { x0: 4, y0: 5, x1: 11, y1: 10 },
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.toad, 6, 7), PATTERNS.block, 1, 1),
  },
  {
    id: 'atomic-reactions', key: 'atomic/reactions', title: 'Nothing is conserved',
    question: 'Is the number of live cells conserved from one generation to the next, the way atoms are conserved in a balanced equation?',
    expect: 'Board B (a block and a blinker) has 7 live cells in every generation. Board A starts from a 5-cell R-pentomino and its count changes within the first three generations and keeps changing: the curve under the boards shows it.',
    breaks: 'A balanced equation conserves every atom and the total charge; Life conserves nothing, cells appear and vanish by the neighbour count. The atom and charge bookkeeping is in the reaction chamber.',
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'conserve', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.rpentomino, 10, 10),
    compare: { labels: ['Board A: R-pentomino', 'Board B: block and blinker'], second: (w, h) => place(place(makeGrid(w, h), PATTERNS.block, 4, 4), PATTERNS.blinker, 14, 14) },
  },
  {
    id: 'atomic-materials', key: 'atomic/materials', title: 'A lattice with a missing cell',
    question: 'In a regular lattice of blocks, what happens to the one block that has a cell missing?',
    expect: 'Both boards wrap round (a torus). Board A is a lattice of 36 blocks (144 cells) that never changes. On board B one block lacks a cell; it regrows it in one generation, and from then on board B is identical to board A.',
    breaks: 'Real crystal defects (vacancies, dislocations) move and anneal by diffusion and energy. This lattice heals because of one counting rule, and the wrapped board is not a crystal’s unit cell.',
    presentation: 'compare', w: 24, h: 24, boundary: 'torus', rule: CONWAY, seed: 'lattice-defect',
    start: (w, h) => blockLattice(w, h),
    compare: { labels: ['Board A: perfect lattice', 'Board B: one cell missing'], second: (w, h) => blockLattice(w, h, [9, 9]) },
  },
  {
    id: 'atomic-phases', key: 'atomic/phases', title: 'Sparse or crowded',
    question: 'With the same rule and the same random draw, does a sparsely filled board behave differently from a crowded one?',
    expect: 'Board A is seeded at 5 % density and board B at 35 %, from the same random draw. By generation 10 board A has settled to 10 live cells that stay 10 from then on; board B is still changing after 100 generations.',
    breaks: 'Phase boundaries on the diagrams come from measured and fitted equations of state for water and carbon dioxide; a Life board has no temperature, pressure or density in that sense.',
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'phases-density', curve: true,
    start: (w, h, seed) => seededGrid(w, h, seed, 0.05),
    compare: { labels: ['Board A: 5 % filled', 'Board B: 35 % filled'], second: (w, h, seed) => seededGrid(w, h, seed, 0.35) },
  },
  {
    id: 'atomic-phases-lj', key: 'atomic/phases-lj', title: 'If nothing ever died',
    question: 'What happens when cells can be born but never die, as if nothing ever pushed them apart?',
    expect: 'Under the classic rule the live count goes down as well as up. Switch to the labelled variant B3/S012345678: no live cell ever dies, so the count never falls, and every cell once born stays.',
    breaks: 'The Lennard-Jones fluid moves atoms by forces that attract at long range and repel at short range; Life has no forces, motion or temperature. A rule where nothing dies is not a model of anything physical.',
    presentation: 'board', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'lj-no-death', rules: [CONWAY, NO_DEATH], curve: true,
    start: (w, h, seed) => seededGrid(w, h, seed, 0.12, { x0: 8, y0: 8, x1: 21, y1: 21 }),
  },
  {
    id: 'atomic-particles', key: 'atomic/particles', title: 'Two moving patterns',
    question: 'Do the moving patterns of Life travel at fixed speeds, and does the bigger one move faster?',
    expect: 'The glider (5 cells) moves one cell diagonally every 4 generations: after 20 generations it has the same shape, 5 cells across and 5 down. The lightweight spaceship (9 cells) moves 2 cells to the left every 4 generations, twice the glider’s sideways speed.',
    breaks: 'Standard Model particles have measured masses, charges and spins. Gliders and spaceships are shapes a rule copies along the grid; their speeds are cells per generation, not velocities.',
    presentation: 'board', w: 44, h: 26, boundary: 'dead', rule: CONWAY, seed: 'movers',
    regions: [{ label: 'Glider lane (top)', rect: { x0: 0, y0: 0, x1: 43, y1: 13 } }, { label: 'Spaceship lane (bottom)', rect: { x0: 0, y0: 16, x1: 43, y1: 25 } }],
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 1), LWSS, 36, 19),
  },
  {
    id: 'atomic-quantum-states', key: 'atomic/quantum-states', title: 'Two periods on one board',
    question: 'When two oscillators with different periods share a board, after how many generations does the whole board repeat?',
    expect: 'A blinker (period 2) and a pulsar (period 3, 48 cells) share the board. The whole board is first identical to the start at generation 6, not at 2 or 3: the smallest number both periods divide.',
    breaks: 'Bound states have definite energies from the Schrödinger equation. A Life period comes from a counting rule: it is not an energy level, and nothing on the board is a wavefunction.',
    presentation: 'board', w: 36, h: 22, boundary: 'dead', rule: CONWAY, seed: 'periods',
    regions: [{ label: 'Blinker', rect: { x0: 1, y0: 7, x1: 8, y1: 13 } }, { label: 'Pulsar', rect: { x0: 13, y0: 2, x1: 34, y1: 20 } }],
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.blinker, 3, 10), PULSAR, 17, 4),
  },
  {
    id: 'atomic-quantum-tunnel', key: 'atomic/quantum-tunnel', title: 'A wall with and without a gap',
    question: 'A glider meets a wall of always-dead cells: can anything get through without an opening?',
    expect: 'On board A the wall is solid: no live cell ever appears to its right. On board B the same wall has an opening and the glider’s cells reach the far side.',
    breaks: 'A quantum particle crosses a barrier with a probability that falls with its height and width (the transmission T on the tunnelling page). A Life wall is absolute; only an opening lets a pattern through.',
    presentation: 'compare', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'wall',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 6),
    compare: { labels: ['Board A: solid wall', 'Board B: wall with an opening'], blocked: [(w, h) => wallColumn(w, h, 15), (w, h) => wallColumn(w, h, 15, [14, 26])] },
  },
  {
    id: 'atomic-nuclei-binding', key: 'atomic/nuclei-binding', title: 'Which clusters hold together',
    question: 'Which small clusters of cells hold together, and which fall apart at once?',
    expect: 'After one generation: the 2-cell domino has vanished, the 3-cell L has become a 4-cell block, the straight 3-cell line has turned upright (still 3 cells), and the 4-cell block is unchanged. The new block then stays.',
    breaks: 'Nuclear binding comes from measured masses (binding energy per nucleon). Here holding together only means surviving a neighbour count; nothing on the board says which nucleus is stable.',
    presentation: 'board', w: 32, h: 12, boundary: 'dead', rule: CONWAY, seed: 'clusters',
    regions: [{ label: 'Domino', rect: { x0: 0, y0: 2, x1: 6, y1: 9 } }, { label: 'L of three', rect: { x0: 8, y0: 2, x1: 14, y1: 9 } }, { label: 'Line of three', rect: { x0: 16, y0: 2, x1: 22, y1: 9 } }, { label: 'Block', rect: { x0: 24, y0: 2, x1: 31, y1: 9 } }],
    start: (w, h) => place(place(place(place(makeGrid(w, h), DOMINO, 2, 5), L_TROMINO, 10, 5), PATTERNS.blinker, 18, 5), PATTERNS.block, 26, 5),
  },
  {
    id: 'atomic-nuclei-chart', key: 'atomic/nuclei-chart', title: 'Quick to settle, slow to settle',
    question: 'Two five-cell starts: does one settle quickly while the other keeps changing for a long time?',
    expect: 'Board B (five cells in a line) settles by generation 6 into four blinkers (12 cells) that repeat every two generations. Board A (the five-cell R-pentomino) is still changing at generation 100.',
    breaks: 'Half-lives on the chart of nuclides are measured for each nucleus. How long a Life pattern keeps changing is fixed by its exact shape and says nothing about nuclear stability.',
    presentation: 'compare', w: 40, h: 40, boundary: 'dead', rule: CONWAY, seed: 'settle', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.rpentomino, 18, 18),
    compare: { labels: ['Board A: R-pentomino', 'Board B: five in a line'], second: (w, h) => place(makeGrid(w, h), I_PENTOMINO, 18, 20) },
  },
  {
    id: 'atomic-nuclei-decay', key: 'atomic/nuclei-decay', title: 'The same stages every time',
    question: 'Does a pattern pass through the same stages to the same end every time it is run?',
    expect: 'A 4-cell T passes through the live counts 4, 7, 6, 6, 8, 8, 12, 12, 20, 12 and from generation 9 repeats every two generations as four separate blinkers (12 cells). Reset and run again: the stages come at exactly the same generations.',
    breaks: 'Radioactive decay is random for each nucleus; only the half-life of many is predictable. Life is fully deterministic, so the same start gives the same stages at the same generations every time.',
    presentation: 'board', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'stages', curve: true,
    start: (w, h) => place(makeGrid(w, h), T_TETROMINO, 13, 13),
  },
  {
    id: 'atomic-nuclei-stars', key: 'atomic/nuclei-stars', title: 'Two gliders collide',
    question: 'Two gliders collide head on: do their 10 cells join into something bigger, or end as less?',
    expect: 'On board A the two gliders (10 cells) end as a single 4-cell block. On board B one glider starts one row lower: the collision ends differently, with nothing left at all.',
    breaks: 'Fusion joins nuclei and releases energy given by measured masses (the Q values on this page). Life conserves neither cells nor anything like energy, and the block is not a heavier nucleus.',
    presentation: 'compare', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'collide', curve: true,
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 5, 5), GLIDER_BACK_S9, 10, 10),
    compare: { labels: ['Board A: head on', 'Board B: one row lower'], second: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 5, 5), GLIDER_BACK_S9, 10, 11) },
  },
  {
    id: 'atomic-scale', key: 'atomic/scale', title: 'Through a coarse sensor',
    question: 'Seen through a coarse sensor, one pixel per 4 × 4 block of cells, how much of a pattern survives?',
    expect: 'Board B shows board A’s own run through a sensor that lights a pixel when any cell in its 4 × 4 block is live. It never shows more lit pixels than there are live cells: the 4-cell block always lights exactly one pixel, and the 5-cell glider never more than four.',
    breaks: 'The scale page compares sourced sizes of nuclei, atoms and objects across fifteen powers of ten. Coarse-graining a Life board loses detail but says nothing about real sizes or what an instrument resolves.',
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'coarse',
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), PATTERNS.block, 24, 4),
    compare: { labels: ['Board A: every cell', 'Board B: 4 × 4 sensor'], sameRun: true, subsampleB: 4 },
  },
];
