/**
 * Phase 32, Stage 9: Game of Life experiments for the biologic mode's routes (one per route or tab;
 * key = 'biologic/<route>' or 'biologic/<route>?tab=<tab>').
 *
 * Every stated outcome (`expect`) is checked against the engine in tests/science/phase32-s9-biologic.test.ts. Each
 * experiment says where the comparison with its page stops: Life is a pattern experiment, never biology, medicine
 * or a model of any organism.
 */
import { CONWAY, HIGHLIFE, PATTERNS, makeGrid, place, seededGrid, wallColumn, type Cell, type LifeGrid } from '@/core/simulation/life';
import type { LifePreset } from '../presets';

export const S9B_BEEHIVE: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];
export const S9B_LOAF: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [3, 2], [2, 3]];
export const S9B_BOAT: Cell[] = [[0, 0], [1, 0], [0, 1], [2, 1], [1, 2]];
export const S9B_POND: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [0, 2], [3, 2], [1, 3], [2, 3]];
export const S9B_BEACON: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 2], [3, 2], [2, 3], [3, 3]];
export const S9B_DOMINO: Cell[] = [[0, 0], [1, 0]];
export const S9B_T: Cell[] = [[0, 0], [1, 0], [2, 0], [1, 1]];
/** lightweight spaceship, travelling right */
export const S9B_LWSS: Cell[] = ([[1, 0], [4, 0], [0, 1], [0, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3]] as Cell[]).map(([x, y]) => [4 - x, y] as Cell);
/** pulsar (period 3) */
export const S9B_PULSAR: Cell[] = (() => {
  const c: Cell[] = [];
  for (const r of [0, 5, 7, 12]) for (const k of [2, 3, 4, 8, 9, 10]) { c.push([k, r]); c.push([r, k]); }
  return c;
})();
/** eater 1 ("fishhook") */
export const S9B_EATER: Cell[] = [[0, 0], [1, 0], [0, 1], [2, 1], [2, 2], [2, 3], [3, 3]];
/** a filled k × k square */
export const square = (k: number): Cell[] => Array.from({ length: k * k }, (_, i) => [i % k, Math.floor(i / k)] as Cell);
/** a row of k cells */
export const row = (k: number): Cell[] => Array.from({ length: k }, (_, i) => [i, 0] as Cell);
const at = (w: number, h: number, parts: [Cell[], number, number][]): LifeGrid => parts.reduce((g, [p, x, y]) => place(g, p, x, y), makeGrid(w, h));
/** a closed box of always-dead cells around a rectangle */
export function s9Box(w: number, h: number, r: { x0: number; y0: number; x1: number; y1: number }): Uint8Array {
  const b = new Uint8Array(w * h);
  for (let y = r.y0 - 1; y <= r.y1 + 1; y++) for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    if (x === r.x0 - 1 || x === r.x1 + 1 || y === r.y0 - 1 || y === r.y1 + 1) b[y * w + x] = 1;
  }
  return b;
}
const LIFE = 'Life cells follow one invented neighbour-count rule; they do not';

export const PRESETS_BIOLOGIC: LifePreset[] = [
  {
    id: 'biologic-atlas', key: 'biologic/atlas', title: 'Same shape, twice the size',
    question: 'A 2 × 2 square is stable. Is a 4 × 4 square, the same shape drawn twice as large, stable too?',
    expect: 'Board A’s 2 × 2 block never changes: 4 live cells at every generation. Board B’s 4 × 4 square changes at the very first step (only its 4 corners survive and 8 cells are born beside its edges) and never returns to a square.',
    breaks: `${LIFE} scale. A real cell or molecule drawn larger is a different physical object; here only the neighbour counts differ. Sizes are on the scale-of-life page.`,
    presentation: 'compare', w: 20, h: 20, boundary: 'dead', rule: CONWAY, seed: 'bio-atlas',
    start: (w, h) => at(w, h, [[PATTERNS.block, 9, 9]]),
    compare: { labels: ['Board A: 2 × 2', 'Board B: 4 × 4'], second: (w, h) => at(w, h, [[square(4), 8, 8]]) },
  },
  {
    id: 'biologic-zoom', key: 'biologic/zoom', title: 'Zooming out on one run',
    question: 'If board B shows one pixel for every 4 × 4 block of board A, what detail is lost?',
    expect: 'Both panels show one and the same run from an R-pentomino. At generation 0 board A has 5 live cells but board B lights only 3 coarse pixels; the coarse view cannot tell how many cells sit in a lit pixel.',
    breaks: `${LIFE} have a size; coarse pixels are a display choice. The body-to-molecule zoom uses quoted sizes; nothing here measures one.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'bio-zoom',
    start: (w, h) => at(w, h, [[PATTERNS.rpentomino, 14, 14]]),
    compare: { labels: ['Board A: every cell', 'Board B: 4 × 4 pixels'], sameRun: true, subsampleB: 4 },
  },
  {
    id: 'biologic-body', key: 'biologic/body', title: 'Two separate regions',
    question: 'Two random patches start far apart. Does what happens in one region change the other?',
    expect: 'The left and right regions are counted separately. Sixteen empty columns separate them; with this seed, for the first 30 generations each region evolves exactly as it would alone.',
    breaks: `${LIFE} form organs or exchange anything; the regions only stand for “separate places”. The body page shows measured organs from BodyParts3D.`,
    presentation: 'board', w: 40, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-body',
    start: (w, h, s) => {
      const a = seededGrid(w, h, s, 0.4, { x0: 2, y0: 6, x1: 11, y1: 17 }), b = seededGrid(w, h, s + 1, 0.4, { x0: 28, y0: 6, x1: 37, y1: 17 });
      const g = makeGrid(w, h); for (let i = 0; i < g.cells.length; i++) g.cells[i] = a.cells[i] | b.cells[i]; return g;
    },
    regions: [{ label: 'Left region', rect: { x0: 0, y0: 0, x1: 19, y1: 23 } }, { label: 'Right region', rect: { x0: 20, y0: 0, x1: 39, y1: 23 } }],
  },
  {
    id: 'biologic-molecules-amino', key: 'biologic/molecules?tab=amino', title: 'Building blocks that stay put',
    question: 'Four small shapes — block, beehive, loaf and boat — are placed apart. Do any of them change?',
    expect: 'None changes: all four are still lifes, so the board is identical at every generation with 22 live cells. Put one cell next to any of them and watch it fall apart.',
    breaks: `${LIFE} bond or have chemistry. Still lifes are fixed points of a counting rule, not molecules; the amino acids are on the biomolecules page.`,
    presentation: 'board', w: 24, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-amino',
    start: (w, h) => at(w, h, [[PATTERNS.block, 2, 3], [S9B_BEEHIVE, 7, 3], [S9B_LOAF, 14, 3], [S9B_BOAT, 3, 10]]),
  },
  {
    id: 'biologic-molecules-nucleic', key: 'biologic/molecules?tab=nucleic', title: 'A pair that flips together',
    question: 'Two blinkers sit side by side. In a stack of generations, do they flip in step?',
    expect: 'Yes: both turn between horizontal and vertical at every step, so in the stack every second layer is identical to the first, and each layer has 6 live cells.',
    breaks: `${LIFE} pair or carry a sequence. The two blinkers are just neighbours far enough apart not to touch; base pairing is chemistry, shown on the biomolecules page.`,
    presentation: 'stack', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-nucleic',
    start: (w, h) => at(w, h, [[PATTERNS.blinker, 3, 7], [PATTERNS.blinker, 10, 7]]),
  },
  {
    id: 'biologic-molecules-carbs', key: 'biologic/molecules?tab=carbs', title: 'Predict the ring',
    question: 'A ring of 8 cells (a “pond”) sits inside the square. What will the square look like one generation later?',
    expect: 'Exactly the same: the pond is a still life, so every cell in the square keeps its state. Painting the ring as it is scores every cell right.',
    breaks: `${LIFE} have a ring structure in any chemical sense. A sugar ring is a molecule; this ring is a shape that the counting rule leaves alone.`,
    presentation: 'predict', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-carbs',
    start: (w, h) => at(w, h, [[S9B_POND, 6, 6]]),
    mask: { x0: 4, y0: 4, x1: 11, y1: 11 },
  },
  {
    id: 'biologic-molecules-lipids', key: 'biologic/molecules?tab=lipids', title: 'Two layers of blocks',
    question: 'Two rows of blocks face each other across a gap of three empty rows. Does the double layer hold?',
    expect: 'It holds: blocks this far apart never interact, so both rows keep 5 blocks each (40 live cells) at every generation.',
    breaks: `${LIFE} attract water or each other. A lipid bilayer assembles because of chemistry; this one only holds because nothing is close enough to change it.`,
    presentation: 'board', w: 24, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-lipids',
    start: (w, h) => at(w, h, [0, 1, 2, 3, 4].flatMap((i) => [[PATTERNS.block, 2 + 4 * i, 5], [PATTERNS.block, 2 + 4 * i, 10]] as [Cell[], number, number][])),
  },
  {
    id: 'biologic-molecules-code', key: 'biologic/molecules?tab=code', title: 'Guess the hidden rule',
    question: 'The rule is hidden. Paint what the square will hold next generation, then reveal: is it the classic rule?',
    expect: 'It is not: the rule is the labelled HighLife variant (B36/S23). The empty centre cell of the ring has six live neighbours, so under HighLife it is born; the classic rule would leave it empty.',
    breaks: `${LIFE} read a code. Swapping the rule is like reading the same letters with another table, but the genetic code’s tables are biology (NCBI), and nothing here models translation.`,
    presentation: 'predict', w: 16, h: 16, boundary: 'dead', rule: HIGHLIFE, seed: 'bio-code',
    start: (w, h) => at(w, h, [[[[0, 0], [1, 0], [2, 0], [0, 2], [1, 2], [2, 2]], 6, 6]]),
    mask: { x0: 5, y0: 5, x1: 9, y1: 9 },
    rules: [HIGHLIFE, CONWAY],
  },
  {
    id: 'biologic-proteins', key: 'biologic/proteins', title: 'A chain that settles into a repeat',
    question: 'A straight chain of 10 live cells is the start. Does it settle, and into what?',
    expect: 'It becomes a pentadecathlon: from generation 2 on (18 live cells), the board repeats exactly every 15 generations and never dies out.',
    breaks: `${LIFE} fold. A protein’s fold comes from its sequence and chemistry (the PDB structures); the chain here is ten identical cells and one counting rule.`,
    presentation: 'stack', w: 20, h: 20, boundary: 'dead', rule: CONWAY, seed: 'bio-proteins',
    start: (w, h) => at(w, h, [[row(10), 5, 9]]),
  },
  {
    id: 'biologic-cells-compare', key: 'biologic/cells?tab=compare', title: 'Small patch, large patch',
    question: 'The same density of random cells fills a small patch and a large one. Which keeps more life?',
    expect: 'With this seed the small 6 × 6 patch dies out completely within 40 generations, while the large 16 × 16 patch still has live cells at generation 200.',
    breaks: `${LIFE} have a metabolism or membrane. A larger patch just has more neighbours in play; cell size is on the cells page, measured in micrometres.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'bio-cells-c', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 13, y0: 13, x1: 18, y1: 18 }),
    compare: { labels: ['Board A: 6 × 6 patch', 'Board B: 16 × 16 patch'], second: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 8, y0: 8, x1: 23, y1: 23 }) },
  },
  {
    id: 'biologic-cells-scaling', key: 'biologic/cells?tab=scaling', title: 'Only the edge matters',
    question: 'A solid 6 × 6 square starts the run. Which of its cells are alive one generation later?',
    expect: 'At generation 1 no cell inside the square’s outline survives except its 4 corners; 16 new cells are born just outside its 4 sides, so 20 cells are alive. Crowded interior cells die; only the boundary carries on.',
    breaks: `${LIFE} exchange through a surface. The square’s edge matters here because edge cells have fewer neighbours, not because of the surface-to-volume geometry on the cells page.`,
    presentation: 'board', w: 20, h: 20, boundary: 'dead', rule: CONWAY, seed: 'bio-cells-s',
    start: (w, h) => at(w, h, [[square(6), 7, 7]]),
  },
  {
    id: 'biologic-membranes-potential', key: 'biologic/membranes?tab=potential', title: 'A wall with and without a gap',
    question: 'A glider flies towards a wall of always-dead cells. On board A the wall has a gap; on board B it is closed. What gets through?',
    expect: 'On board B no live cell ever appears to the right of the wall. On board A the glider reaches the gap and live cells appear beyond the wall.',
    breaks: `${LIFE} carry charge, and the wall is not a membrane with ion channels. The potential across a real membrane is computed from Hodgkin & Katz on the membranes page.`,
    presentation: 'compare', w: 32, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-mem-p',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 6, 6]]),
    compare: { labels: ['Board A: gap open', 'Board B: closed'], blocked: [(w, h) => wallColumn(w, h, 16, [11, 20]), (w, h) => wallColumn(w, h, 16)] },
  },
  {
    id: 'biologic-membranes-bilayer', key: 'biologic/membranes?tab=bilayer', title: 'Hidden inner layer',
    question: 'The lower row of blocks is hidden. After watching the board run, can you repaint what is under the mask?',
    expect: 'The hidden part never changes: it holds the same 4 blocks (16 cells) as at the start, because blocks are still lifes. Repaint them where they began.',
    breaks: `${LIFE} have leaflets. Hiding half the board is a memory puzzle, not a model of a membrane; nothing is scored or kept.`,
    presentation: 'mask', w: 20, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-mem-b',
    start: (w, h) => at(w, h, [0, 1, 2, 3].flatMap((i) => [[PATTERNS.block, 2 + 4 * i, 4], [PATTERNS.block, 2 + 4 * i, 9]] as [Cell[], number, number][])),
    mask: { x0: 0, y0: 8, x1: 19, y1: 12 },
  },
  {
    id: 'biologic-transport-diffusion', key: 'biologic/transport?tab=diffusion', title: 'A spreading pattern',
    question: 'An R-pentomino starts in the middle of a large board. How far does its activity spread?',
    expect: 'It spreads far beyond its 3 × 3 start: by generation 100 its live cells span more than 20 columns, and the live count climbs well above the 5 it began with.',
    breaks: `${LIFE} move randomly. Diffusion is a random walk with a measured coefficient (Einstein, Fick); this spread is deterministic and its speed is set by the rule.`,
    presentation: 'board', w: 64, h: 64, boundary: 'dead', rule: CONWAY, seed: 'bio-diffusion', curve: true,
    start: (w, h) => at(w, h, [[PATTERNS.rpentomino, 31, 31]]),
  },
  {
    id: 'biologic-transport-osmosis', key: 'biologic/transport?tab=osmosis', title: 'Two compartments, one opening',
    question: 'A dense patch fills the left compartment; a wall with one small opening divides the board. Does life cross into the right compartment?',
    expect: 'The two regions are counted. With this seed the right compartment stays empty for the first 20 generations, then live cells cross through the opening.',
    breaks: `${LIFE} are water or solute and feel no pressure. Osmotic pressure follows van ’t Hoff’s π = cRT on the transport page; this only shows a pattern finding a gap.`,
    presentation: 'compare', w: 32, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-osmosis',
    start: (w, h, s) => seededGrid(w, h, s, 0.4, { x0: 2, y0: 4, x1: 13, y1: 19 }),
    compare: { labels: ['Board A: opening', 'Board B: no opening'], blocked: [(w, h) => wallColumn(w, h, 16, [10, 13]), (w, h) => wallColumn(w, h, 16)] },
    regions: [{ label: 'Left compartment', rect: { x0: 0, y0: 0, x1: 15, y1: 23 } }, { label: 'Right compartment', rect: { x0: 17, y0: 0, x1: 31, y1: 23 } }],
  },
  {
    id: 'biologic-transport-enzymes', key: 'biologic/transport?tab=enzymes', title: 'A site that takes in and rebuilds',
    question: 'A glider meets an eater. Does the eater survive taking it in?',
    expect: 'The glider vanishes and the eater rebuilds itself: from generation 22 on, the board holds only the eater’s 7 cells, unchanged.',
    breaks: `${LIFE} bind a substrate or speed up a reaction. Michaelis–Menten kinetics on the transport page come from measured rates; the eater is a shape of the counting rule.`,
    presentation: 'board', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-enzymes',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 4, 4], [S9B_EATER, 12, 12]]),
  },
  {
    id: 'biologic-plants-photosynthesis', key: 'biologic/plants?tab=photosynthesis', title: 'Same start, another rule',
    question: 'Run a random patch under the classic rule, then switch to the labelled HighLife variant and replay. Do the two runs end alike?',
    expect: 'They do not: the variant’s extra birth on 6 neighbours changes the run. With this seed, at generation 100 the classic run and the HighLife run hold different numbers of live cells.',
    breaks: `${LIFE} absorb light or make sugar. Changing the rule is not changing the light; photosynthesis on the plants page uses measured absorption maxima and Planck’s law.`,
    presentation: 'board', w: 32, h: 32, boundary: 'torus', rule: CONWAY, seed: 'bio-photo', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.4, { x0: 8, y0: 8, x1: 23, y1: 23 }),
    rules: [CONWAY, HIGHLIFE],
  },
  {
    id: 'biologic-plants-microbes', key: 'biologic/plants?tab=microbes', title: 'Many small starts',
    question: 'Nine tiny seeds of three cells each are spread over the board. How many survive?',
    expect: 'Each L-shaped seed of three cells turns into a 2 × 2 block at generation 1 and stays: all 9 survive, as 36 cells, at every later generation.',
    breaks: `${LIFE} divide or feed. A three-cell seed becoming a block is arithmetic of neighbour counts; microbes and their sizes are on the plants page.`,
    presentation: 'board', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-microbes',
    start: (w, h) => at(w, h, [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [[[0, 0], [1, 0], [0, 1]], 3 + 7 * i, 3 + 7 * j] as [Cell[], number, number]))),
  },
  {
    id: 'biologic-movement-bones', key: 'biologic/movement?tab=bones', title: 'A rigid frame',
    question: 'Nine blocks form a frame. Does the frame ever move?',
    expect: 'Never: blocks three cells apart are still lifes that do not touch, so the board keeps its 36 cells unchanged at every generation.',
    breaks: `${LIFE} bear weight. A skeleton is rigid because of bone; this frame is still only because no neighbour count changes.`,
    presentation: 'board', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-bones',
    start: (w, h) => at(w, h, [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [PATTERNS.block, 2 + 5 * i, 2 + 5 * j] as [Cell[], number, number]))),
  },
  {
    id: 'biologic-movement-muscle', key: 'biologic/movement?tab=muscle', title: 'Two ways to flip',
    question: 'A toad and a blinker both oscillate. Do they share a rhythm?',
    expect: 'Both repeat every 2 generations: the board returns to its start at every even generation, with 9 live cells (6 + 3) at every step.',
    breaks: `${LIFE} contract or produce force. Hill’s force–velocity curve on the movement page is measured muscle physics; oscillators only repeat a count.`,
    presentation: 'board', w: 20, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-muscle',
    start: (w, h) => at(w, h, [[PATTERNS.toad, 3, 7], [PATTERNS.blinker, 13, 7]]),
  },
  {
    id: 'biologic-circulation-heart', key: 'biologic/circulation?tab=heart', title: 'A three-beat cycle',
    question: 'A pulsar repeats. How many generations is one cycle, and what does the live count do in it?',
    expect: 'One cycle is 3 generations: the live count goes 48, 56, 72 and back to 48, and the board repeats exactly every third generation.',
    breaks: `${LIFE} pump blood. The pulsar’s rhythm is fixed by the rule; a heart’s rate (on the circulation page) changes with the body and is measured.`,
    presentation: 'board', w: 21, h: 21, boundary: 'dead', rule: CONWAY, seed: 'bio-heart', curve: true,
    start: (w, h) => at(w, h, [[S9B_PULSAR, 4, 4]]),
  },
  {
    id: 'biologic-circulation-flow', key: 'biologic/circulation?tab=flow', title: 'A narrow channel',
    question: 'A glider travels inside a closed box. Is a wide box different from a narrow one?',
    expect: 'In both boxes no live cell ever leaves the walls. In the wide box the glider meets the wall later than in the narrow one; the two boards differ from the first wall contact on.',
    breaks: `${LIFE} flow. Poiseuille’s law on the circulation page relates measured flow to tube diameter; here a box only limits where cells may be.`,
    presentation: 'compare', w: 28, h: 28, boundary: 'dead', rule: CONWAY, seed: 'bio-flow',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 4, 4]]),
    compare: { labels: ['Board A: narrow box', 'Board B: wide box'], blocked: [(w, h) => s9Box(w, h, { x0: 3, y0: 3, x1: 12, y1: 12 }), (w, h) => s9Box(w, h, { x0: 3, y0: 3, x1: 24, y1: 24 })] },
  },
  {
    id: 'biologic-circulation-blood', key: 'biologic/circulation?tab=blood', title: 'A carrier that keeps its shape',
    question: 'A lightweight spaceship travels to the right. After 4 generations, how far has it moved and has it changed shape?',
    expect: 'After 4 generations it has the same 9 cells moved 2 columns to the right; it keeps doing so until it nears the edge.',
    breaks: `${LIFE} carry oxygen. The spaceship is a moving pattern of the rule; where the blood is comes from SEER on the circulation page.`,
    presentation: 'board', w: 40, h: 12, boundary: 'dead', rule: CONWAY, seed: 'bio-blood',
    start: (w, h) => at(w, h, [[S9B_LWSS, 3, 4]]),
  },
  {
    id: 'biologic-circulation-lungs', key: 'biologic/circulation?tab=lungs', title: 'In and out',
    question: 'A beacon opens and closes. How do its live cells change from one generation to the next?',
    expect: 'They alternate 8, 6, 8, 6 …: the beacon’s two inner corner cells die and are reborn, and the board repeats every 2 generations.',
    breaks: `${LIFE} breathe. The 12 to 15 breaths a minute on the circulation page are SEER’s; the beacon’s period is the rule’s arithmetic.`,
    presentation: 'stack', w: 12, h: 12, boundary: 'dead', rule: CONWAY, seed: 'bio-lungs',
    start: (w, h) => at(w, h, [[S9B_BEACON, 4, 4]]),
  },
  {
    id: 'biologic-nerves-spike', key: 'biologic/nerves?tab=spike', title: 'Above and below a threshold',
    question: 'Three cells in a row keep going; does two cells in a row?',
    expect: 'No: on board B the two-cell domino dies at the first step and the board stays empty. Board A’s three-cell blinker carries on with 3 live cells for ever: all or nothing.',
    breaks: `${LIFE} have a membrane voltage. The real threshold comes out of the Hodgkin–Huxley equations on the nerves page; this one is a neighbour count.`,
    presentation: 'compare', w: 12, h: 12, boundary: 'dead', rule: CONWAY, seed: 'bio-spike',
    start: (w, h) => at(w, h, [[PATTERNS.blinker, 4, 5]]),
    compare: { labels: ['Board A: three cells', 'Board B: two cells'], second: (w, h) => at(w, h, [[S9B_DOMINO, 5, 5]]) },
  },
  {
    id: 'biologic-nerves-conduction', key: 'biologic/nerves?tab=conduction', title: 'A signal’s speed limit',
    question: 'How fast does a glider travel, in cells per generation?',
    expect: 'One cell diagonally every 4 generations: after 40 generations the same glider sits 10 cells down and 10 cells right of where it began. In the stack it is a straight diagonal.',
    breaks: `${LIFE} conduct impulses. A nerve’s speed depends on fibre radius and resistance (θ on the nerves page, in m/s); the glider’s speed is fixed by the rule.`,
    presentation: 'stack', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-conduct',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 1, 1]]),
  },
  {
    id: 'biologic-systems-urinary', key: 'biologic/systems?tab=urinary', title: 'Kept inside',
    question: 'A random patch runs inside a closed box (board A) and without it (board B). Does anything get out of the box?',
    expect: 'Nothing: on board A no live cell ever appears outside the box. Board B starts identical but, unwalled, its cells spread past where the walls would be.',
    breaks: `${LIFE} filter anything. The kidneys’ 150 quarts a day on the systems page are NIDDK’s figure; the box is only a limit on space.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'bio-urinary',
    start: (w, h, s) => seededGrid(w, h, s, 0.4, { x0: 11, y0: 11, x1: 20, y1: 20 }),
    compare: { labels: ['Board A: boxed', 'Board B: open'], blocked: [(w, h) => s9Box(w, h, { x0: 10, y0: 10, x1: 21, y1: 21 }), null] },
  },
  {
    id: 'biologic-systems-digestive', key: 'biologic/systems?tab=digestive', title: 'Breaking into small pieces',
    question: 'A large random patch runs until it settles. What is left?',
    expect: 'With this seed the patch breaks up into small still lifes and blinkers: from generation 305 on, the board repeats every 2 generations, with 36 live cells.',
    breaks: `${LIFE} digest. The patch falls apart into stable pieces because of the rule; what digestion breaks food into is NIDDK’s statement on the systems page.`,
    presentation: 'board', w: 40, h: 40, boundary: 'dead', rule: CONWAY, seed: 'bio-digest', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 12, y0: 12, x1: 27, y1: 27 }),
  },
  {
    id: 'biologic-systems-endocrine', key: 'biologic/systems?tab=endocrine', title: 'A message sent far away',
    question: 'A glider is sent across the board towards a block. Does the block notice before the glider arrives?',
    expect: 'Not at all: the block is unchanged until the glider reaches it, then the collision changes both. Board B, without the glider, keeps its block for ever.',
    breaks: `${LIFE} release hormones. A gland acts at a distance through the blood; in Life nothing acts at a distance, only through neighbours. No hormone kinetics are in the app.`,
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-endo',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 1, 1], [PATTERNS.block, 14, 14]]),
    compare: { labels: ['Board A: glider sent', 'Board B: no glider'], second: (w, h) => at(w, h, [[PATTERNS.block, 14, 14]]) },
  },
  {
    id: 'biologic-systems-blood', key: 'biologic/systems?tab=blood', title: 'Round and round',
    question: 'On a board whose edges are joined, a glider leaves one side. Does it come back to where it started?',
    expect: 'Yes: on this 16 × 16 joined board the glider is back in exactly its starting cells at generation 64 (16 diagonal moves of 4 generations).',
    breaks: `${LIFE} circulate in vessels. The joined edges are a board rule; the blood and lymph on the systems page are quoted from SEER.`,
    presentation: 'board', w: 16, h: 16, boundary: 'torus', rule: CONWAY, seed: 'bio-sysblood',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 5, 5]]),
  },
  {
    id: 'biologic-systems-skin', key: 'biologic/systems?tab=skin', title: 'What the edge does',
    question: 'The same dense patch touches the board’s edge. With a dead edge (A) and joined edges (B), do the runs agree?',
    expect: 'They agree only until a cell needs a neighbour across the edge: with this seed the two boards already differ at generation 1, because the patch reaches the border.',
    breaks: `${LIFE} have a skin. The edge rule is a choice of board; skin thickness on the systems page is SEER’s measured range.`,
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-skin',
    start: (w, h, s) => seededGrid(w, h, s, 0.45, { x0: 0, y0: 0, x1: 7, y1: 23 }),
    compare: { labels: ['Board A: dead edge', 'Board B: joined edges'], boundaryB: 'torus' },
  },
  {
    id: 'biologic-systems-reproductive', key: 'biologic/systems?tab=reproductive', title: 'Counting by groups',
    question: 'One run is grouped into 2 × 2 and 4 × 4 blocks. Does grouping change the number of live cells?',
    expect: 'No: both panels show the same run, so the live count is identical at every generation; only the number of occupied groups differs.',
    breaks: `${LIFE} reproduce. Grouping is a way of counting one board; the oocyte numbers on the systems page are SEER’s counts.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'torus', rule: CONWAY, seed: 'bio-repro',
    start: (w, h, s) => seededGrid(w, h, s, 0.3, { x0: 6, y0: 6, x1: 25, y1: 25 }),
    compare: { labels: ['Grouped 2 × 2', 'Grouped 4 × 4'], sameRun: true, groups: [2, 4] },
  },
  {
    id: 'biologic-senses-eye', key: 'biologic/senses?tab=eye', title: 'A coarse sensor',
    question: 'Board B sees the same run through pixels of 2 × 2 cells. Can it tell a blinker’s two phases apart?',
    expect: 'Not by counting: board B lights 2 pixels in both phases, although they are different pixels, while board A shows 3 live cells throughout. A coarse count hides the flip.',
    breaks: `${LIFE} see. Pixels of a coarse view are not retinal cells; retinal image size and blur on the senses page come from Gullstrand and Helmholtz.`,
    presentation: 'compare', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-eye',
    start: (w, h) => at(w, h, [[PATTERNS.blinker, 6, 7]]),
    compare: { labels: ['Board A: every cell', 'Board B: 2 × 2 pixels'], sameRun: true, subsampleB: 2 },
  },
  {
    id: 'biologic-senses-colour', key: 'biologic/senses?tab=colour', title: 'Three channels',
    question: 'Three vertical bands start with different densities. Which band keeps the most life?',
    expect: 'The bands are counted separately. With this seed, at generation 0 the densest band (right) has the most live cells; the regions keep being counted as the run mixes them.',
    breaks: `${LIFE} have colour. Three bands are three places on one board, not three cone types; the cone peaks on the senses page are CVRL’s.`,
    presentation: 'board', w: 36, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-colour',
    start: (w, h, s) => {
      const g = makeGrid(w, h);
      [[0, 0.15], [1, 0.3], [2, 0.45]].forEach(([i, d]) => { const p = seededGrid(w, h, s + i, d, { x0: 12 * i + 1, y0: 2, x1: 12 * i + 10, y1: 21 }); for (let k = 0; k < g.cells.length; k++) g.cells[k] |= p.cells[k]; });
      return g;
    },
    regions: [{ label: 'Left band', rect: { x0: 0, y0: 0, x1: 11, y1: 23 } }, { label: 'Middle band', rect: { x0: 12, y0: 0, x1: 23, y1: 23 } }, { label: 'Right band', rect: { x0: 24, y0: 0, x1: 35, y1: 23 } }],
  },
  {
    id: 'biologic-senses-hearing', key: 'biologic/senses?tab=hearing', title: 'Quiet and loud starts',
    question: 'The same patch is filled sparsely (A) or densely (B). Does the denser start always leave more life?',
    expect: 'With this seed board B starts with 122 live cells and board A with 37. At generation 100 board A is empty and board B has only 6 left: the denser start leaves more, but crowding and isolation remove almost all of both.',
    breaks: `${LIFE} make sound. Density is not loudness; decibels on the senses page are Fletcher & Munson’s logarithmic level.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'bio-hearing', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.15, { x0: 8, y0: 8, x1: 23, y1: 23 }),
    compare: { labels: ['Board A: sparse (15 %)', 'Board B: dense (45 %)'], second: (w, h, s) => seededGrid(w, h, s, 0.45, { x0: 8, y0: 8, x1: 23, y1: 23 }) },
  },
  {
    id: 'biologic-senses-ecg', key: 'biologic/senses?tab=ecg', title: 'One source, two windows',
    question: 'Two observers watch one run, each through a different window. Do they see the same events?',
    expect: 'No: both windows show the same run, but a glider crosses the left window first and the right window later; neither observer sees the whole board.',
    breaks: `${LIFE} make electric fields. ECG leads are projections of one heart dipole (Einthoven, senses page); the windows are only cut-outs of a board.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'bio-ecg',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 1, 1]]),
    compare: { labels: ['Left window', 'Right window'], windows: [{ x0: 0, y0: 0, x1: 15, y1: 31 }, { x0: 16, y0: 0, x1: 31, y1: 31 }] },
  },
  {
    id: 'biologic-imaging-tissue', key: 'biologic/imaging?tab=tissue', title: 'Absorbed on the way',
    question: 'A glider is sent into a field of blocks (A) or into empty space (B). Does it get through?',
    expect: 'On board B the glider travels on unchanged. On board A it hits the first block and does not survive as a glider: the boards differ from the moment of contact.',
    breaks: `${LIFE} absorb radio waves. Skin depth on the imaging page comes from tissue permittivity (Gabriel); a glider meeting a block is a pattern collision.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'bio-tissue',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 1, 1], [PATTERNS.block, 12, 12], [PATTERNS.block, 18, 18], [PATTERNS.block, 24, 24]]),
    compare: { labels: ['Board A: through blocks', 'Board B: open'], second: (w, h) => at(w, h, [[PATTERNS.glider, 1, 1]]) },
  },
  {
    id: 'biologic-imaging-microscope', key: 'biologic/imaging?tab=microscope', title: 'Resolution of a grouping',
    question: 'Grouping one run into 1 × 1 and 3 × 3 blocks: what does the coarser grouping still tell you?',
    expect: 'Both panels show the same still run of 12 live cells. Grouped 1 × 1 there are 12 occupied groups; grouped 3 × 3 only 3, one per block: the coarse view counts objects but loses how many cells each holds.',
    breaks: `${LIFE} are light. Abbe’s resolution limit on the imaging page is optics; grouping cells is a counting choice.`,
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'bio-micro',
    start: (w, h) => at(w, h, [[PATTERNS.block, 4, 4], [PATTERNS.block, 7, 4], [PATTERNS.block, 15, 15]]),
    compare: { labels: ['Grouped 1 × 1', 'Grouped 3 × 3'], sameRun: true, groups: [1, 3] },
  },
  {
    id: 'biologic-imaging-xray', key: 'biologic/imaging?tab=xray', title: 'A wall that stops everything',
    question: 'The same glider heads for a solid wall (A) and for open space (B). What lies beyond the wall?',
    expect: 'On board A no live cell ever appears beyond the wall. On board B the glider travels through the place where the wall would be.',
    breaks: `${LIFE} are photons and the wall is not lead. X-ray transmission on the imaging page follows measured attenuation; the wall here is simply always dead.`,
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'bio-xray',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 2, 2]]),
    compare: { labels: ['Board A: wall', 'Board B: no wall'], blocked: [(w, h) => wallColumn(w, h, 14), null] },
  },
  {
    id: 'biologic-imaging-ultrasound', key: 'biologic/imaging?tab=ultrasound', title: 'At the boundary',
    question: 'A glider runs into a dead edge. Does anything come back?',
    expect: 'Nothing travels back: the glider crashes into the corner and leaves a still block (4 cells) there; by generation 60 the board no longer changes.',
    breaks: `${LIFE} reflect. Ultrasound echoes on the imaging page follow Rayleigh’s reflection at a tissue boundary; a Life edge only removes neighbours.`,
    presentation: 'board', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'bio-us',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 2, 2]]),
  },
  {
    id: 'biologic-imaging-mri', key: 'biologic/imaging?tab=mri', title: 'Sampled in step',
    question: 'Board B shows the same run only every second generation. What does it show of an oscillator that repeats every 2?',
    expect: 'A frozen picture: a toad and a blinker both repeat every 2 generations, so every shown frame of board B is identical to the start, while board A keeps flipping.',
    breaks: `${LIFE} precess. Sampling in step with a cycle hides it; the Larmor frequency on the imaging page is physics with measured constants.`,
    presentation: 'compare', w: 20, h: 12, boundary: 'dead', rule: CONWAY, seed: 'bio-mri',
    start: (w, h) => at(w, h, [[PATTERNS.toad, 3, 4], [PATTERNS.blinker, 13, 5]]),
    compare: { labels: ['Every generation', 'Every 2nd generation'], sampleEvery: 2 },
  },
  {
    id: 'biologic-imaging-compare', key: 'biologic/imaging?tab=compare', title: 'The same run, spread out',
    question: 'Board B draws the same run with its cells three times further apart. Does the run change?',
    expect: 'No: the live count is identical at every generation; only the drawing is spread out. Spacing is a display choice, the neighbours are unchanged.',
    breaks: `${LIFE} have a wavelength. Drawing scale is not the wavelength of an imaging method; those are compared on one axis on the imaging page.`,
    presentation: 'compare', w: 24, h: 24, boundary: 'torus', rule: CONWAY, seed: 'bio-compare',
    start: (w, h) => at(w, h, [[PATTERNS.rpentomino, 10, 10]]),
    compare: { labels: ['Board A', 'Board B: × 3 spacing'], sameRun: true, spreadB: 3 },
  },
  {
    id: 'biologic-journey', key: 'biologic/zoom?do=journey', title: 'Following one traveller',
    question: 'A glider crosses three regions in turn. In what order does each region count it?',
    expect: 'In order: the first region counts its 5 cells first, the middle region next, and the last region only after the glider has crossed the other two; only one region holds the glider at a time, apart from short handovers.',
    breaks: `${LIFE} travel through vessels. The heart → vessel → blood cell journey uses quoted sizes and scale bars; the regions here are only stretches of a board.`,
    presentation: 'board', w: 36, h: 36, boundary: 'dead', rule: CONWAY, seed: 'bio-journey',
    start: (w, h) => at(w, h, [[PATTERNS.glider, 1, 1]]),
    regions: [{ label: 'First region', rect: { x0: 0, y0: 0, x1: 11, y1: 11 } }, { label: 'Middle region', rect: { x0: 12, y0: 12, x1: 23, y1: 23 } }, { label: 'Last region', rect: { x0: 24, y0: 24, x1: 35, y1: 35 } }],
  },
  {
    id: 'biologic-division', key: 'biologic/cells?do=division', title: 'One shape becomes four',
    question: 'Four cells in a T shape start the run. What do they become?',
    expect: 'A “traffic light”: from generation 10 on, the board holds four separate blinkers, 12 live cells, repeating every 2 generations.',
    breaks: `${LIFE} divide. Four blinkers appearing is not mitosis: no chromosome is copied. Cell division stage by stage is in the separate 3D division page and the mitosis simulation.`,
    presentation: 'stack', w: 21, h: 21, boundary: 'dead', rule: CONWAY, seed: 'bio-division',
    start: (w, h) => at(w, h, [[S9B_T, 9, 9]]),
  },
  {
    id: 'biologic-coverage', key: 'biologic/body?do=coverage', title: 'What is drawn and what is hidden',
    question: 'Part of the board is hidden. After the run, can you say what the hidden part holds?',
    expect: 'The hidden right part holds a beehive and a block that never change (10 cells), while the visible left part has a blinker flipping. Knowing the shapes lets you repaint the hidden part exactly.',
    breaks: `${LIFE} have anatomy. The anatomy coverage table lists what the app draws for each animal and what it does not; a mask on a board only hides cells.`,
    presentation: 'mask', w: 20, h: 12, boundary: 'dead', rule: CONWAY, seed: 'bio-coverage',
    start: (w, h) => at(w, h, [[PATTERNS.blinker, 3, 5], [S9B_BEEHIVE, 12, 2], [PATTERNS.block, 15, 8]]),
    mask: { x0: 11, y0: 0, x1: 19, y1: 11 },
  },
];
