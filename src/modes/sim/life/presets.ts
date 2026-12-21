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
import { MODE_ROUTE_PRESETS } from './modes';
import { CONWAY, HIGHLIFE, PATTERNS, makeGrid, place, seededGrid, step, wallColumn, type Boundary, type Cell, type LifeGrid, type LifeRule } from '@/core/simulation/life';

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
  /** board B shows board A's own run (a second view of ONE run, changed only by `groups`, `spreadB` or `subsampleB`) */
  sameRun?: boolean;
  /** grouping overlays: block sizes drawn on board A and board B; the readout counts occupied blocks */
  groups?: [number, number];
  /** board B draws each cell this many times further apart (display spacing only) */
  spreadB?: number;
  /** board B is a coarse sensor: one pixel per k × k block of cells, lit when any cell in it is live */
  subsampleB?: number;
  /** both boards are seen only through this patch until the reader reveals the whole boards */
  patch?: Rect;
  /** an explicitly illustrative variant: after every k-th generation board B's cells drift one column right (wrapping) */
  driftB?: number;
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
  /** named regions whose live cells are counted in the readouts (board A, and board B when it is its own run) */
  regions?: { label: string; rect: Rect }[];
  /** rules the reader may switch between (the first is the preset's own); variants are labelled */
  rules?: LifeRule[];
  /** draw the live-count curve of each board under the boards */
  curve?: boolean;
}

const GENERIC_BREAK = 'Life cells follow one invented local rule; nothing in this board measures or predicts anything in the world.';

/** beacon (period 2: 8 live cells, then 6) */
const BEACON: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 2], [3, 2], [2, 3], [3, 3]];
const BEEHIVE: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];
/** a column of always-dead cells at x with open gaps (inclusive row ranges) */
function wallWithGaps(w: number, h: number, x: number, gaps: [number, number][]): Uint8Array {
  const b = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) if (!gaps.some(([a, c]) => y >= a && y <= c)) b[y * w + x] = 1;
  return b;
}
/** board A's cells left of column `cut` with board B's from `cut` on */
function splice(a: LifeGrid, b: LifeGrid, cut: number): LifeGrid {
  const g = makeGrid(a.w, a.h);
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) g.cells[y * a.w + x] = x < cut ? a.cells[y * a.w + x] : b.cells[y * a.w + x];
  return g;
}


/** the glider turned half round (travels up and to the left) */
const GLIDER_BACK: Cell[] = PATTERNS.glider.map(([x, y]) => [2 - x, 2 - y]);
/** eater 1 ("fishhook"): a still life that absorbs a glider arriving at the right phase and position */
const EATER: Cell[] = [[0, 0], [1, 0], [0, 1], [2, 1], [2, 2], [2, 3], [3, 3]];
/** a closed box of always-dead cells around a rectangle (the cells inside stay free) */
function boxWall(w: number, h: number, r: Rect): Uint8Array {
  const b = new Uint8Array(w * h);
  for (let y = r.y0 - 1; y <= r.y1 + 1; y++) for (let x = r.x0 - 1; x <= r.x1 + 1; x++) {
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    if (x === r.x0 - 1 || x === r.x1 + 1 || y === r.y0 - 1 || y === r.y1 + 1) b[y * w + x] = 1;
  }
  return b;
}
/** a lattice: one live cell every `k` cells inside a rectangle */
function lattice(w: number, h: number, k: number, r: Rect): LifeGrid {
  const g = makeGrid(w, h);
  for (let y = r.y0; y <= r.y1; y += k) for (let x = r.x0; x <= r.x1; x += k) { g.cells[y * w + x] = 1; if (x + 1 <= r.x1) g.cells[y * w + x + 1] = 1; }
  return g;
}
/** labelled variant: crowded cells survive more often (births on 3, survival on 1 to 4 neighbours) */
export const MAZE_LIKE: LifeRule = { id: 'B3/S1234', label: 'Variant B3/S1234 (crowded cells survive)', birth: [3], survive: [1, 2, 3, 4] };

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
  // ── Stage 7: the remaining Dimensions, Time and Perception sections ──
  {
    id: 'dimensions-quantum', key: 'dimensions/quantum', title: 'One gap or two',
    question: 'The same start meets a wall with one gap or with two. Does the far side get different counts?',
    expect: 'Both boards start from the same cells left of a wall of always-dead cells. Board A’s wall has one gap, board B’s two. Watch the “right of the wall” counts: activity that gets through spreads on its own, and the two counts drift apart or both stay at zero. There are no fringes: cells add, they never cancel.',
    breaks: 'Life cells are not waves or particles. Nothing here interferes: two gaps never give fewer cells somewhere than one gap does by cancellation. The real two-slit distribution is in the quantum workbench, computed from the wave model.',
    presentation: 'compare', w: 32, h: 24, boundary: 'dead', rule: CONWAY, seed: 'two-gaps',
    start: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 3, y0: 5, x1: 13, y1: 18 }),
    compare: { labels: ['Board A: one gap', 'Board B: two gaps'], blocked: [(w, h) => wallWithGaps(w, h, 16, [[10, 13]]), (w, h) => wallWithGaps(w, h, 16, [[5, 8], [15, 18]])] },
  },
  {
    id: 'dimensions-interpretations', key: 'dimensions/interpretations', title: 'One history, two groupings',
    question: 'If the same run is grouped into 4 × 4 blocks or into 8 × 8 blocks, does the board change, or only its description?',
    expect: 'Both panels show one and the same run. The live count is identical at every generation; only the number of occupied groups differs, because the overlay counts differently. Step, replay and draw on board A: board B follows.',
    breaks: 'Grouping a grid is a choice of description of one fixed run. Interpretations of quantum mechanics are rival accounts of real experiments; this board does not model them or decide between them.',
    presentation: 'compare', w: 32, h: 32, boundary: 'torus', rule: CONWAY, seed: 'groupings',
    start: (w, h, s) => seededGrid(w, h, s, 0.3, { x0: 6, y0: 6, x1: 25, y1: 25 }),
    compare: { labels: ['Grouped 4 × 4', 'Grouped 8 × 8'], sameRun: true, groups: [4, 8] },
  },
  {
    id: 'dimensions-extra', key: 'dimensions/extra', title: 'Joined edges',
    question: 'Two gliders head for the right edge. On a cylinder the left and right edges are joined; with dead edges they are not. What changes?',
    expect: 'On board A (cylinder) each glider leaves through the right edge and comes back in on the left, unchanged. On board B (dead edges) it hits the edge and breaks up into still cells. Only the edge rule differs.',
    breaks: 'Wrapping a grid is a choice of edge rule. It is an analogy for a compact coordinate, not a model of Kaluza–Klein or string theory, and it says nothing about whether extra dimensions exist.',
    presentation: 'compare', w: 30, h: 40, boundary: 'cylinder', rule: CONWAY, seed: 'cylinder',
    start: (w, h) => gliders(w, h, [[14, 2], [20, 12]]),
    compare: { labels: ['Board A: cylinder (left and right joined)', 'Board B: dead edges'], boundaryB: 'dead' },
  },
  {
    id: 'dimensions-hidden', key: 'dimensions/hidden', title: 'Behind a sensor mask',
    question: 'A blind strip hides part of the board. From what the visible cells do, can you infer what is behind it?',
    expect: 'Watch cells enter and leave the grey strip, pause, paint your guess inside it, then reveal. Hits, misses and extra cells are counted on this page only.',
    breaks: 'Guessing hidden cells from their neighbours is a puzzle. Dark matter, dark energy and neutrinos are inferred from measured data with physical models, not from a grid rule.',
    presentation: 'mask', w: 28, h: 20, boundary: 'torus', rule: CONWAY, seed: 'sensor',
    start: (w, h, s) => place(seededGrid(w, h, s, 0.3, { x0: 2, y0: 3, x1: 9, y1: 16 }), PATTERNS.glider, 3, 1),
    mask: { x0: 12, y0: 0, x1: 17, y1: 19 },
  },
  {
    id: 'dimensions-multiverse', key: 'dimensions/multiverse', title: 'Seen through one patch',
    question: 'Two boards look identical inside the patch you can see. Are they the same board?',
    expect: 'Inside the blue patch the two starts are cell-for-cell the same (the readout says 0 differ); outside it they were seeded differently. Run a few generations: differences from outside may reach the patch. Then reveal both whole boards.',
    breaks: 'A patch of grid is not an observable universe, and other boards here are not other universes. It shows only that a limited view can fit more than one whole; it says nothing about whether a multiverse exists.',
    presentation: 'compare', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'patch-a',
    start: (w, h, s) => seededGrid(w, h, s, 0.3),
    compare: {
      labels: ['Board A', 'Board B'],
      second: (w, h, s) => { const a = seededGrid(w, h, s, 0.3), b = seededGrid(w, h, seedFromString('patch-b'), 0.3); for (let y = 10; y <= 19; y++) for (let x = 10; x <= 19; x++) b.cells[y * w + x] = a.cells[y * w + x]; return b; },
      patch: { x0: 10, y0: 10, x1: 19, y1: 19 },
    },
  },
  {
    id: 'time-arrow', key: 'time/arrow', title: 'A crowded half',
    question: 'Every live cell starts in the left half. Does activity spread to the right, and does replaying the stored generations undo it?',
    expect: 'Watch the left and right counts. Activity spreads into the right half and the counts even out. The replay slider walks back through the stored generations, but no rule runs Life backward.',
    breaks: 'Life is not reversible: different boards can have the same next generation, so there is no backward rule, only a stored record. The microscopic laws of physics are (almost) reversible; the entropy box shows the urn model of mixing.',
    presentation: 'board', w: 32, h: 24, boundary: 'dead', rule: CONWAY, seed: 'crowded',
    start: (w, h, s) => seededGrid(w, h, s, 0.45, { x0: 0, y0: 0, x1: 15, y1: 23 }),
    regions: [{ label: 'Left half', rect: { x0: 0, y0: 0, x1: 15, y1: 23 } }, { label: 'Right half', rect: { x0: 16, y0: 0, x1: 31, y1: 23 } }],
  },
  {
    id: 'time-cosmic', key: 'time/cosmic', title: 'Spacing without new neighbours',
    question: 'If the same cells are drawn twice as far apart, does any cell gain or lose a neighbour?',
    expect: 'Board B is board A’s own run, drawn with the cells further apart. The live counts are equal at every generation and the run is identical: only the drawing spacing changed, not who neighbours whom.',
    breaks: 'Spreading a drawing is not cosmic expansion. In the expanding-universe model distances between comoving points grow with the scale factor; that is computed in the expansion grid, not here.',
    presentation: 'compare', w: 24, h: 24, boundary: 'torus', rule: CONWAY, seed: 'spacing-cosmic',
    start: (w, h, s) => place(seededGrid(w, h, s, 0.3, { x0: 4, y0: 4, x1: 14, y1: 14 }), PATTERNS.glider, 16, 2),
    compare: { labels: ['Board A: drawn close', 'Board B: same run, drawn spread out'], spreadB: 2.5 },
  },
  {
    id: 'time-keeping', key: 'time/keeping', title: 'A counter that skips a tick',
    question: 'Two rows of blinkers count ticks. If one row skips a single tick, does it ever line up again?',
    expect: 'Board B started one generation ahead (it skipped a tick). Every blinker has period 2, so B stays exactly half a period out of step: the “cells that differ” count stays the same at every generation and never returns to zero.',
    breaks: 'Blinkers are not oscillators with a frequency in hertz. Real clocks are compared against a reference and corrected; the clock chain shows how a second is counted from a caesium reference.',
    presentation: 'compare', w: 24, h: 12, boundary: 'dead', rule: CONWAY, seed: 'ticks',
    start: (w, h) => [2, 7, 12, 17].reduce((g, x) => place(g, PATTERNS.blinker, x, 5), makeGrid(w, h)),
    compare: { labels: ['Board A: every tick', 'Board B: skipped one tick'], second: (w, h) => step([2, 7, 12, 17].reduce((g, x) => place(g, PATTERNS.blinker, x, 5), makeGrid(w, h))) },
  },
  {
    id: 'time-body', key: 'time/body', title: 'Two populations out of phase',
    question: 'A population of beacons all peak together. Shift half of them by one generation: what happens to the peaks of the total count?',
    expect: 'Each beacon alternates between 8 and 6 live cells. On board A all eight beacons are in step, so the total swings between 64 and 48. On board B four were shifted by one generation: the total stays at 56, because their peaks fall between the others’.',
    breaks: 'Beacons are not cells with a circadian clock. Body rhythms are biochemical oscillators kept in step by light; the day-cycle simulation shows the two-process sleep model.',
    presentation: 'compare', w: 28, h: 14, boundary: 'dead', rule: CONWAY, seed: 'beacons',
    start: (w, h) => [1, 7, 13, 19].reduce((g, x) => place(place(g, BEACON, x, 1), BEACON, x, 8), makeGrid(w, h)),
    compare: { labels: ['Board A: all in phase', 'Board B: half shifted one generation'], second: (w, h) => { const all = [1, 7, 13, 19].reduce((g, x) => place(place(g, BEACON, x, 1), BEACON, x, 8), makeGrid(w, h)); const later = step(all); for (let y = 8; y < h; y++) for (let x = 0; x < w; x++) all.cells[y * w + x] = later.cells[y * w + x]; return all; } },
  },
  {
    id: 'time-mind', key: 'time/mind', title: 'Busy and quiet runs of equal length',
    question: 'Run both boards for the same number of generations. Does the busy one seem to last longer than the quiet one?',
    expect: 'Board A is seeded at random and keeps changing; board B holds a few still lifes and blinkers. The generation counter is the same for both at every step: whatever the boards feel like, they ran for the same count.',
    breaks: 'How a board feels to watch is your impression, not something Life measures. Findings on felt time come from studies of people; the experienced-time room keeps your own estimates private.',
    presentation: 'compare', w: 24, h: 24, boundary: 'torus', rule: CONWAY, seed: 'busy',
    start: (w, h, s) => seededGrid(w, h, s, 0.35),
    compare: { labels: ['Board A: busy', 'Board B: quiet'], second: (w, h) => place(place(place(makeGrid(w, h), PATTERNS.block, 4, 4), BEEHIVE, 14, 6), PATTERNS.blinker, 8, 16) },
  },
  {
    id: 'time-philosophy', key: 'time/philosophy', title: 'One board or the whole stack',
    question: 'Is the run the one board on screen, or the whole stack of generations? Does switching the view change the run?',
    expect: 'The stack shows every stored generation at once; the flat board shows one. Moving the cut or the replay slider changes which board you look at, never the run itself: the same seed gives the same stack every time.',
    breaks: 'A stored history of a grid is a record kept by a program. Whether past and future events exist is a question for the philosophy of time; this picture illustrates the vocabulary, it does not settle the question.',
    presentation: 'stack', w: 20, h: 20, boundary: 'dead', rule: CONWAY, seed: 'block-view',
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.rpentomino, 8, 8), PATTERNS.glider, 1, 1),
  },
  {
    id: 'perception-senses', key: 'perception/senses', title: 'A coarse sensor',
    question: 'A sensor with one pixel per 4 × 4 block watches the board. What does it register, and what does it miss?',
    expect: 'Board B is the sensor image of board A’s run: a pixel lights when any cell in its block is live. A glider and a block in the same pixel look alike; a shape moving inside one pixel looks still. Compare the live count with the pixels lit.',
    breaks: 'Pixels on a grid are not receptors. Real sensory systems transduce physical energy into nerve signals with adaptation and noise; the sense path follows that chain.',
    presentation: 'compare', w: 32, h: 32, boundary: 'torus', rule: CONWAY, seed: 'sensor-grid',
    start: (w, h, s) => place(place(seededGrid(w, h, s, 0.25, { x0: 16, y0: 16, x1: 28, y1: 28 }), PATTERNS.glider, 2, 2), PATTERNS.block, 20, 4),
    compare: { labels: ['Board A: every cell', 'Board B: sensor, one pixel per 4 × 4 cells'], subsampleB: 4 },
  },
  {
    id: 'perception-attention', key: 'perception/attention', title: 'Follow the glider',
    question: 'Follow the glider in the top left. Did anything else on the board change while you watched?',
    expect: 'While the first glider crosses the board, a second glider far away hits a block and both turn into new debris. Watch once following the first glider only, then replay with the slider and look at the lower right.',
    breaks: 'Missing a change on a grid is not a measurement of your attention. Inattentional blindness is a finding from controlled studies; the viewing room keeps your own answers private.',
    presentation: 'board', w: 36, h: 28, boundary: 'dead', rule: CONWAY, seed: 'follow',
    start: (w, h) => place(place(place(place(place(makeGrid(w, h), PATTERNS.glider, 1, 1), PATTERNS.glider, 18, 13), PATTERNS.block, 27, 22), PATTERNS.blinker, 30, 4), PATTERNS.blinker, 4, 22),
    regions: [{ label: 'Lower right (live cells)', rect: { x0: 18, y0: 14, x1: 35, y1: 27 } }],
  },
  {
    id: 'perception-sleep', key: 'perception/sleep', title: 'Recombined fragments',
    question: 'Board B joins the left part of board A’s start to the right part of another pattern. What survives from each?',
    expect: 'At generation 0 the two boards agree left of column 12 and differ right of it. Run them: shapes near the seam meet cells they never met before, and the “cells that differ” count grows from the seam outward.',
    breaks: 'Splicing two grids is not dreaming, and Life fragments are not memories. Nothing here models how dreams combine experiences; dream reports and the proposed mechanisms are kept apart in the sleep simulation.',
    presentation: 'compare', w: 28, h: 20, boundary: 'dead', rule: CONWAY, seed: 'fragment-a',
    start: (w, h, s) => seededGrid(w, h, s, 0.32, { x0: 2, y0: 2, x1: 25, y1: 17 }),
    compare: { labels: ['Board A: pattern A', 'Board B: A on the left, another pattern on the right'], second: (w, h, s) => splice(seededGrid(w, h, s, 0.32, { x0: 2, y0: 2, x1: 25, y1: 17 }), seededGrid(w, h, seedFromString('fragment-b'), 0.32, { x0: 2, y0: 2, x1: 25, y1: 17 }), 12) },
  },
  {
    id: 'perception-belief', key: 'perception/belief', title: 'Random or clustered?',
    question: 'One board was seeded at random, the other in clumps. Can you tell which before you read the answer?',
    expect: 'Decide first, then read on. Board B was seeded in four clumps; board A at random with a similar number of cells. Random seeds also show clumps and gaps, which is why a guess by eye is a poor test.',
    breaks: 'Seeing clumps in a grid is a reading of pattern. It is not a measure of anyone’s beliefs; the clustering statistic in the pattern-evidence simulation compares a guess with a computed test.',
    presentation: 'compare', w: 28, h: 28, boundary: 'dead', rule: CONWAY, seed: 'random-board',
    start: (w, h, s) => seededGrid(w, h, s, 0.18),
    compare: { labels: ['Board A', 'Board B'], second: (w, h) => [[2, 2], [16, 4], [5, 17], [17, 16]].reduce((g, [x, y], i) => { const c = seededGrid(w, h, seedFromString(`clump-${i}`), 0.55, { x0: x, y0: y, x1: x + 8, y1: y + 8 }); for (let k = 0; k < g.cells.length; k++) g.cells[k] |= c.cells[k]; return g; }, makeGrid(w, h)) },
  },
  // ── Stage 8: one experiment per remaining mode (opened at #/sim/game-of-life?p=<mode>) ──
  {
    id: 'atomic', key: 'atomic', title: 'Isolated sites or a lattice',
    question: 'Do a few isolated seed sites and a regular lattice seed grow differently, and does a rule that lets crowded cells survive change which patterns last?',
    expect: 'Board A starts from five isolated R-pentominoes, board B from a lattice of pairs. Under the classic rule the lattice pairs die at once while the isolated sites grow and spread. Switch the rule to the labelled variant B3/S1234 and run again: far more cells survive, and both boards fill with stable, maze-like walls.',
    breaks: 'Cells on a grid are not atoms, and Life’s rule is not bonding, crystal growth or element synthesis. Structures, bonds and reactions are in the Atomic mode’s laboratory and reaction chamber.',
    presentation: 'compare', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'sites', rules: [CONWAY, MAZE_LIKE], curve: true,
    start: (w, h) => [[4, 4], [20, 5], [12, 13], [5, 22], [21, 21]].reduce((g, [x, y]) => place(g, PATTERNS.rpentomino, x, y), makeGrid(w, h)),
    compare: { labels: ['Board A: isolated sites', 'Board B: lattice seed'], second: (w, h) => lattice(w, h, 4, { x0: 3, y0: 3, x1: 26, y1: 26 }) },
  },
  {
    id: 'biologic', key: 'biologic', title: 'Room to grow',
    question: 'The same seed patch grows in a small walled space and on an open board. How do the two population curves differ?',
    expect: 'Both boards start from the same patch. On board A a box of always-dead cells limits the space to 12 × 12 cells; board B is open. Watch the live-count curves under the boards: the boxed population levels off low and early, while the open one can climb higher before it settles.',
    breaks: 'Life cells do not divide, feed or die of anything but their neighbour count; the curve is not a model of cell growth or of an illness. Mitosis is shown, stage by stage, in the separate labelled mitosis demonstration (#/sim/mitosis).',
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'room', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.rpentomino, 14, 14),
    compare: { labels: ['Board A: walled 12 × 12', 'Board B: open board'], blocked: [(w, h) => boxWall(w, h, { x0: 10, y0: 10, x1: 21, y1: 21 }), null] },
  },
  {
    id: 'engineering', key: 'engineering', title: 'Timing a glider',
    question: 'A glider travels to an eater. If the eater sits one cell further along, does the machine still work?',
    expect: 'On board A the glider meets the eater at the right place and phase: the glider vanishes and the eater rebuilds itself (7 cells remain). On board B the eater is one cell to the right; the same glider arrives wrongly placed and both break up into spreading debris. A working Life machine depends on exact positions and timing.',
    breaks: 'Gliders and eaters are patterns of an invented rule, not gears, signals or logic gates with forces and energy. The working machine, with real directions, speeds and torques, is in the mechanisms builder.',
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'eater', curve: true,
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), EATER, 10, 10),
    compare: { labels: ['Board A: eater in place', 'Board B: eater one cell along'], second: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), EATER, 11, 10) },
  },
  {
    id: 'meteorology', key: 'meteorology', title: 'Moisture and a wind bias (illustrative variant)',
    question: 'With the same seed, does an added drift to the right change when clusters form and break up?',
    expect: 'Board A runs the classic rule. Board B runs the same rule but every second generation all its cells drift one column right, an invented “wind bias”. The seed density stands in for “moisture”: try New seed. Compare the two live-count curves: when clusters appear, how large they get and when they break up.',
    breaks: 'This is an explicitly illustrative variant: drift and seed density are not wind or humidity, and no atmospheric calculation uses this board. Storms, parcels and airflow are computed in the storms cross-section from the atmosphere models.',
    presentation: 'compare', w: 36, h: 24, boundary: 'torus', rule: CONWAY, seed: 'moisture', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.28, { x0: 4, y0: 4, x1: 16, y1: 19 }),
    compare: { labels: ['Board A: no drift', 'Board B: drift right every 2nd generation'], driftB: 2 },
  },
  {
    id: 'cosmic', key: 'cosmic', title: 'Dense and sparse regions',
    question: 'Star-like seed regions are scattered at low and at high density. Which board clusters more, and which disperses?',
    expect: 'Board A seeds eight small regions sparsely, board B the same regions densely. Follow the curves: dense regions flare up, merge and leave long-lived clusters; sparse ones mostly fade within a few dozen generations.',
    breaks: 'Seeded cells are not stars and there is no gravity here; nothing on this board uses catalogue positions. Orbits and trajectories are computed in the gravity sandbox.',
    presentation: 'compare', w: 40, h: 30, boundary: 'dead', rule: CONWAY, seed: 'regions', curve: true,
    start: (w, h) => [[3, 3], [16, 2], [30, 4], [8, 14], [22, 12], [33, 18], [4, 23], [18, 22]].reduce((g, [x, y], i) => { const c = seededGrid(w, h, seedFromString(`region-${i}`), 0.22, { x0: x, y0: y, x1: x + 5, y1: y + 5 }); for (let k = 0; k < g.cells.length; k++) g.cells[k] |= c.cells[k]; return g; }, makeGrid(w, h)),
    compare: { labels: ['Board A: sparse regions', 'Board B: dense regions'], second: (w, h) => [[3, 3], [16, 2], [30, 4], [8, 14], [22, 12], [33, 18], [4, 23], [18, 22]].reduce((g, [x, y], i) => { const c = seededGrid(w, h, seedFromString(`region-${i}`), 0.55, { x0: x, y0: y, x1: x + 5, y1: y + 5 }); for (let k = 0; k < g.cells.length; k++) g.cells[k] |= c.cells[k]; return g; }, makeGrid(w, h)) },
  },
  {
    id: 'spectral', key: 'spectral', title: 'Collisions are not interference',
    question: 'Two gliders meet head on, or pass in neighbouring lanes. Do they go through each other the way two waves do?',
    expect: 'On board A the two gliders meet head on and destroy each other: within about 30 generations the board is empty. On board B the second glider runs in a lane eight cells over and both travel on unchanged. Nothing adds or cancels: Life patterns either collide or miss.',
    breaks: 'Waves superpose: two ripples pass through each other and add where they overlap, then continue unchanged. Life has no superposition at all. The real interference pattern, from the wave engine, is in the wave laboratory’s probe experiment.',
    presentation: 'compare', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'collide', curve: true,
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), GLIDER_BACK, 14, 14),
    compare: { labels: ['Board A: head on', 'Board B: neighbouring lanes'], second: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), GLIDER_BACK, 22, 14) },
  },
];

// Stage 9: one experiment per route of the six modes, each mode in its own file
PRESETS.push(...MODE_ROUTE_PRESETS);

export const getPreset = (id: string | null | undefined): LifePreset => PRESETS.find((p) => p.id === id) ?? PRESETS[0];
export const seedOf = (p: LifePreset) => seedFromString(p.seed);
