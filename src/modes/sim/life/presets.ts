/**
 * Game of Life experiments (Phase 32). One per hub section, each with its own question, starting board, edge rule and
 * presentation. Every preset says where the analogy with its section's subject stops: Life is a pattern experiment
 * and never evidence about physics, biology, history or the mind.
 *
 * Presentations:
 *   board    one board
 *   stack    generations stacked as depth in 3D, with a cut plane that recovers any earlier generation
 *   compare  two boards run side by side from related starts (or sampled differently); the difference is counted
 *   mask     part of the board is hidden; the reader paints a guess, then reveals the real cells
 *   predict  the rule is hidden; the reader paints the NEXT generation inside a square, then reveals it and the rule
 *
 * Compare options: `windows` gives each of the two boards its own window onto ONE run (two observers); `blocked`
 * adds a wall of always-dead cells to each board (a bridge open or closed).
 */
import { seedFromString } from '@/core/simulation/random';
import { CONWAY, HIGHLIFE, PATTERNS, makeGrid, place, seededGrid, wallColumn, type Boundary, type Cell, type LifeGrid, type LifeRule } from '@/core/simulation/life';

export type Presentation = 'board' | 'stack' | 'compare' | 'mask' | 'predict';
export interface Rect { x0: number; y0: number; x1: number; y1: number }

export interface CompareSpec {
  /** names of the two boards */
  labels: [string, string];
  /** start of the second board (same as the first when omitted) */
  second?: (w: number, h: number, seed: number) => LifeGrid;
  /** show board B only every k-th generation (sampling); default 1 */
  sampleEvery?: number;
  /** edge rule for board B (default: the preset's) */
  boundaryB?: Boundary;
  /** two observers: both boards show the SAME run (board A's), each only through its own window */
  windows?: [Rect, Rect];
  /** walls of always-dead cells for board A and board B (null: no wall) */
  blocked?: [((w: number, h: number) => Uint8Array) | null, ((w: number, h: number) => Uint8Array) | null];
}

export interface LifePreset {
  id: string;
  /** environment/section this experiment belongs to ('' for the classic board) */
  key: string;
  title: string;
  /** the question the experiment asks */
  question: string;
  /** what to look for */
  expect: string;
  /** where the comparison with the section's subject breaks down */
  breaks: string;
  presentation: Presentation;
  w: number; h: number;
  boundary: Boundary;
  rule: LifeRule;
  seed: string;
  start: (w: number, h: number, seed: number) => LifeGrid;
  compare?: CompareSpec;
  /** mask rectangle in cells (mask presentation; in predict, the square to predict) */
  mask?: Rect;
}

const GENERIC_BREAK = 'Life cells follow one invented local rule; nothing in this board measures or predicts anything in the world.';

const gliders = (w: number, h: number, at: Cell[]) => at.reduce((g, [x, y]) => place(g, PATTERNS.glider, x, y), makeGrid(w, h));

export const PRESETS: LifePreset[] = [
  {
    id: 'classic', key: '', title: 'Classic Conway board',
    question: 'What does the classic rule do with a random start?',
    expect: 'Most random boards settle into still lifes and blinkers within a few hundred generations; gliders escape and stop at the dead edge.',
    breaks: GENERIC_BREAK, presentation: 'board', w: 48, h: 32, boundary: 'dead', rule: CONWAY, seed: 'classic',
    start: (w, h, s) => seededGrid(w, h, s, 0.3),
  },
  {
    id: 'dimensions-geometry', key: 'dimensions/geometry', title: 'History as a third axis',
    question: 'If each generation is a layer, can a single cut through the stack recover any earlier board?',
    expect: 'A glider becomes a diagonal staircase through the stack, a blinker a braid, a block a straight column. Every horizontal cut is exactly one past generation.',
    breaks: 'Time here is a counter turned into a drawing axis. It is not a fourth spatial dimension and says nothing about how a tesseract looks.',
    presentation: 'stack', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'stack',
    start: (w, h) => place(place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), PATTERNS.blinker, 15, 6), PATTERNS.block, 16, 16),
  },
  {
    id: 'time-relativity', key: 'time/relativity', title: 'One run, two sampling rates',
    question: 'Does sampling the same run less often change the run, or only what is shown?',
    expect: 'Board B shows every second generation of the same run, so a blinker looks frozen and a glider jumps. The live count at each shared generation is identical.',
    breaks: 'Sampling a display is not time dilation. Relativistic clocks really tick at different rates; here only the screen updates less often. The clock calculations are in the relativistic-clocks simulation.',
    presentation: 'compare', w: 24, h: 24, boundary: 'torus', rule: CONWAY, seed: 'clocks',
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.blinker, 4, 4), PATTERNS.glider, 10, 10),
    compare: { labels: ['Every generation', 'Every 2nd generation'], sampleEvery: 2 },
  },
  {
    id: 'perception-memory', key: 'perception/memory', title: 'Mask and reconstruct',
    question: 'After watching a board, can you repaint the part that was hidden?',
    expect: 'Paint the cells you think are under the mask, then reveal. Hits, misses and extra cells are counted on this page only.',
    breaks: 'Recalling cells on a grid is a puzzle, not a memory test. It diagnoses nothing, and the scores are not kept.',
    presentation: 'mask', w: 20, h: 20, boundary: 'dead', rule: CONWAY, seed: 'memory',
    start: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 3, y0: 3, x1: 16, y1: 16 }),
    mask: { x0: 6, y0: 6, x1: 13, y1: 13 },
  },
  {
    id: 'traditions-myth', key: 'traditions/myth', title: 'Copied or independent?',
    question: 'Two boards end up looking alike. Does that tell you one was copied from the other?',
    expect: 'Both boards were seeded independently, yet both settle into the same common shapes (blocks, blinkers, beehives). Looking alike at the end does not show that one was copied.',
    breaks: 'Shapes that recur under one rule are not stories passed between people. Whether two traditions were in contact is a question for dated, cited records, not for resemblance.',
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'motif-a',
    start: (w, h, s) => seededGrid(w, h, s, 0.33),
    compare: { labels: ['Board A (seed motif-a)', 'Board B (independent seed motif-b)'], second: (w, h) => seededGrid(w, h, seedFromString('motif-b'), 0.33) },
  },
  {
    id: 'traditions-origins', key: 'traditions/origins', title: 'Spacing and persistence',
    question: 'Does the same motif last longer when copies are spaced further apart?',
    expect: 'Close spacing: the four gliders collide within about 20 generations and leave debris that grows, then settles. Wide spacing: the four gliders travel untouched for about 50 generations, until they reach the dead edge and stop. Count how long each board still shows a moving glider, not how many cells are left.',
    breaks: 'How long a pattern lasts on a grid says nothing about how long a ritual, belief or institution lasts.',
    presentation: 'compare', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'spacing',
    start: (w, h) => gliders(w, h, [[2, 2], [6, 3], [3, 7], [7, 7]]),
    compare: { labels: ['Close spacing', 'Wide spacing'], second: (w, h) => gliders(w, h, [[1, 1], [14, 1], [1, 14], [14, 14]]) },
  },
  {
    id: 'traditions-mind', key: 'traditions/mind', title: 'Two observers, one run',
    question: 'Two observers each watch a different part of the same run. Do their reports agree, and does either one see the rule?',
    expect: 'Both boards show one and the same run; each observer sees only the part inside its window. The live counts in the two windows differ from generation to generation, and a shape that leaves one window can turn up in the other. Neither window shows the rule, which is the same everywhere.',
    breaks: 'Windows onto a grid are not people having experiences. This shows only that partial views of one fixed process can disagree; it says nothing about the cause, truth or meaning of any religious or mystical experience.',
    presentation: 'compare', w: 32, h: 20, boundary: 'torus', rule: CONWAY, seed: 'observers',
    start: (w, h, s) => place(place(seededGrid(w, h, s, 0.3, { x0: 4, y0: 4, x1: 12, y1: 15 }), PATTERNS.glider, 18, 3), PATTERNS.glider, 24, 12),
    compare: { labels: ['Observer 1 (left window)', 'Observer 2 (right window)'], windows: [{ x0: 0, y0: 0, x1: 13, y1: 19 }, { x0: 18, y0: 0, x1: 31, y1: 19 }] },
  },
  {
    id: 'traditions-society', key: 'traditions/society', title: 'A bridge open or closed',
    question: 'With the same start on the left, does activity reach the right side when the bridge through the wall is open, and when it is closed?',
    expect: 'Both boards start from the same cells on the left of a wall of always-dead cells. On board A the wall has an eight-cell gap (the bridge); on board B it has none. With this seed, a single cell crosses the open bridge at generation 12 and dies; from about generation 24 activity takes hold on the right. The right side of board B stays empty whatever happens, because no pattern can cross a wall of dead cells. With another seed the activity may die out before it reaches the gap.',
    breaks: 'A gap in a wall of dead cells is not a trade route, a pilgrimage or a migration. Whether two traditions or institutions were in contact is shown only by dated, cited records: the documented links of the archive.',
    presentation: 'compare', w: 32, h: 20, boundary: 'dead', rule: CONWAY, seed: 'bridge',
    start: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 2, y0: 3, x1: 13, y1: 16 }),
    compare: { labels: ['Board A: bridge open', 'Board B: bridge closed'], blocked: [(w, h) => wallColumn(w, h, 16, [6, 13]), (w, h) => wallColumn(w, h, 16)] },
  },
  {
    id: 'traditions-science', key: 'traditions/science', title: 'Predict the hidden rule',
    question: 'The local rule is hidden. Can you predict the next generation inside the square, and where does your prediction fail?',
    expect: 'Paint the cells you expect to be live in the next generation inside the amber square (outside it, the next generation is already shown), then reveal. The board shows hits, misses and extra cells, and the rule is named. It is a labelled variant (B36/S23, also born on six neighbours), so a prediction made with the classic rule can miss a few cells; the readout counts where the two rules differ.',
    breaks: 'Guessing a grid rule from one board is a puzzle about prediction and testing. It is not a model of alchemy, astrology, chemistry or astronomy, and getting it right says nothing about any historical method.',
    presentation: 'predict', w: 12, h: 12, boundary: 'dead', rule: HIGHLIFE, seed: 'hidden-rule-3',
    start: (w, h, s) => seededGrid(w, h, s, 0.42, { x0: 2, y0: 2, x1: 9, y1: 9 }),
    mask: { x0: 3, y0: 3, x1: 8, y1: 8 },
  },
];

export const getPreset = (id: string | null | undefined): LifePreset => PRESETS.find((p) => p.id === id) ?? PRESETS[0];
export const seedOf = (p: LifePreset) => seedFromString(p.seed);
