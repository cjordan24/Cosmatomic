/** Phase 32, Stage 9: Game of Life experiments for the cosmic mode's routes (one per route; key = 'cosmic/<route>'). */
import { CONWAY, HIGHLIFE, PATTERNS, makeGrid, place, seededGrid, type Cell, type LifeGrid, type LifeRule } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import type { LifePreset } from '../presets';

/** beacon (period 2: 8 live cells, then 6) */
const BEACON: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1], [2, 2], [3, 2], [2, 3], [3, 3]];
const BEEHIVE: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];
/** labelled variant: crowded cells survive more often (births on 3, survival on 1 to 4 neighbours) */
const CROWDED: LifeRule = { id: 'B3/S1234', label: 'Variant B3/S1234 (crowded cells survive)', birth: [3], survive: [1, 2, 3, 4] };
const or = (a: LifeGrid, b: LifeGrid): LifeGrid => { const g = makeGrid(a.w, a.h); for (let i = 0; i < g.cells.length; i++) g.cells[i] = a.cells[i] | b.cells[i]; return g; };
const column = (w: number, h: number, x: number) => { const b = new Uint8Array(w * h); for (let y = 0; y < h; y++) b[y * w + x] = 1; return b; };

/** still lifes spread over the board (the sandbox's "undisturbed" state) */
const stillField = (w: number, h: number) => place(place(place(place(makeGrid(w, h), PATTERNS.block, 4, 4), BEEHIVE, 14, 4), PATTERNS.block, 24, 12), BEEHIVE, 6, 16);
/** the same with one extra cell touching the first block */
const nudged = (w: number, h: number) => place(stillField(w, h), [[6, 5]], 0, 0);
/** a clump: a seeded square of cells at the given density */
const clump = (w: number, h: number, seed: string, d: number, r: { x0: number; y0: number; x1: number; y1: number }) => seededGrid(w, h, seedFromString(seed), d, r);

export const PRESETS_COSMIC: LifePreset[] = [
  {
    id: 'cosmic-solar', key: 'cosmic/solar', title: 'A clockwork board',
    question: 'A board holds only oscillators: a blinker, a toad and a beacon. Does it return exactly to its start, like a repeating orbit?',
    expect: 'Every second generation the whole board is identical to the start. The live count alternates 17, 15, 17, 15: the beacon has 8 cells and then 6, while the blinker keeps 3 and the toad 6.',
    breaks: 'Planetary orbits are not exactly periodic: they are perturbed by the other planets and their positions are computed from fitted elements. These oscillators repeat exactly because the rule and the cells are exact.',
    presentation: 'board', w: 24, h: 16, boundary: 'dead', rule: CONWAY, seed: 'clockwork', curve: true,
    start: (w, h) => place(place(place(makeGrid(w, h), PATTERNS.blinker, 3, 7), PATTERNS.toad, 9, 7), BEACON, 16, 6),
  },
  {
    id: 'cosmic-map', key: 'cosmic/map', title: 'Counting at two scales',
    question: 'The same run is grouped in 2 × 2 blocks on board A and in 8 × 8 blocks on board B. Does the coarse grouping change what the run does, or only how many groups look occupied?',
    expect: 'Both boards show one run. At the start 156 of the 192 groups of 2 × 2 are occupied, and all 12 of the 8 × 8 groups; by generation 100 the counts are 61 and 10. Coarse groups always count fewer, and a single live cell is enough to mark one.',
    breaks: 'The map places real objects at catalogue distances across many powers of ten. Grouping cells into blocks is only a change of display scale; nothing here is a galaxy, a cluster or a distance.',
    presentation: 'compare', w: 32, h: 24, boundary: 'torus', rule: CONWAY, seed: 'scales', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.32),
    compare: { labels: ['Board A: 2 × 2 groups', 'Board B: 8 × 8 groups'], sameRun: true, groups: [2, 8] },
  },
  {
    id: 'cosmic-sandbox', key: 'cosmic/sandbox', title: 'A disturbed still life',
    question: 'Board A holds four still lifes. Board B is identical except for ONE extra cell beside the first block. Does one cell change the whole board, or only its neighbourhood?',
    expect: 'Board A never changes. On board B the extra cell destroys the first block and vanishes with it; the other three still lifes are untouched. From generation 4 on board B is still again, with 16 cells against board A’s 20.',
    breaks: 'The gravity sandbox integrates Newton’s law for real masses, where a small change can grow over many orbits. Here one cell only acts on its eight neighbours, and the disturbance stops at once.',
    presentation: 'compare', w: 32, h: 24, boundary: 'dead', rule: CONWAY, seed: 'nudge', curve: true,
    start: (w, h) => stillField(w, h),
    compare: { labels: ['Board A: undisturbed', 'Board B: one extra cell'], second: (w, h) => nudged(w, h) },
  },
  {
    id: 'cosmic-stars', key: 'cosmic/stars', title: 'A neighbourhood census',
    question: 'Two seeded clumps lie at different distances from the centre. Does the near region keep its cells longer than the far one?',
    expect: 'Read the two region counts. The near region starts with 43 cells and the far one with 25; by generation 120 the near region holds 4 and the far region 6. Which region keeps cells depends on the seed, not on distance from the centre.',
    breaks: 'Star counts near the Sun come from parallaxes in a catalogue. Distance from the board centre means nothing to the rule: every cell sees only its eight neighbours.',
    presentation: 'board', w: 40, h: 30, boundary: 'dead', rule: CONWAY, seed: 'census', curve: true,
    start: (w, h) => or(clump(w, h, 'census-near', 0.4, { x0: 16, y0: 11, x1: 25, y1: 20 }), clump(w, h, 'census-far', 0.4, { x0: 2, y0: 2, x1: 9, y1: 9 })),
    regions: [{ label: 'Near region', rect: { x0: 14, y0: 9, x1: 27, y1: 22 } }, { label: 'Far region', rect: { x0: 0, y0: 0, x1: 11, y1: 11 } }],
  },
  {
    id: 'cosmic-stars-hr', key: 'cosmic/stars/hr', title: 'Classify by the next step',
    question: 'With the rule hidden, can you predict the next generation of the shape in the square, the way a diagram predicts a star’s class from two numbers?',
    expect: 'The shape is a toad. Its next generation has 6 live cells in a different arrangement, and the generation after that is the start again (period 2). Under the classic rule there are no cells in the square that differ from what is revealed.',
    breaks: 'A star’s place in the colour–magnitude diagram follows from its measured colour and brightness, and its class from its spectrum. Predicting a Life step is a puzzle about one invented rule.',
    presentation: 'predict', w: 16, h: 12, boundary: 'dead', rule: CONWAY, seed: 'classify',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.toad, 6, 5),
    mask: { x0: 4, y0: 3, x1: 11, y1: 8 },
  },
  {
    id: 'cosmic-stars-planets', key: 'cosmic/stars/planets', title: 'A period on a torus',
    question: 'A glider runs on a 12 × 12 torus. After how many generations is the board exactly as it started?',
    expect: 'The glider moves one cell diagonally every 4 generations, so it needs 12 × 4 = 48 generations to come round; generation 48 equals the start and no earlier generation does. In the stack its path is a staircase that wraps.',
    breaks: 'A planet’s period follows from Kepler’s third law and its star’s mass. The glider’s 48 is the board size times the glider’s step; there is no force and no orbit.',
    presentation: 'stack', w: 12, h: 12, boundary: 'torus', rule: CONWAY, seed: 'period',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 1, 1),
  },
  {
    id: 'cosmic-plasma', key: 'cosmic/plasma', title: 'A screened half',
    question: 'An R-pentomino grows on the left. Board B has a column of always-dead cells down the middle. Does anything ever reach the right half of board B?',
    expect: 'On board A cells cross into the right half (the first at generation 65, and 20 at generation 150). On board B the right half stays empty for the whole run: no cell beyond the wall can ever get three live neighbours.',
    breaks: 'Debye shielding is the collective screening of charge by mobile electrons over the Debye length; it weakens fields, it does not block them like a wall. The plasma values are on the plasma page.',
    presentation: 'compare', w: 40, h: 30, boundary: 'dead', rule: CONWAY, seed: 'screen', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.rpentomino, 10, 14),
    compare: { labels: ['Board A: open', 'Board B: wall at the middle column'], blocked: [null, (w, h) => column(w, h, 20)] },
    regions: [{ label: 'Right half', rect: { x0: 21, y0: 0, x1: 39, y1: 29 } }],
  },
  {
    id: 'cosmic-relativity', key: 'cosmic/relativity', title: 'An edge that ends a journey',
    question: 'The same glider runs towards an edge. On board A the edge is dead; on board B the board wraps. What happens to the glider at each edge?',
    expect: 'On board A the glider reaches the corner and freezes into a block: from generation 47 on there are 4 still cells. On board B it wraps round and keeps its 5 cells, moving on.',
    breaks: 'An event horizon is not the edge of space: nothing special happens locally when it is crossed, and the clock rates on the relativity page come from the Schwarzschild solution. A dead edge simply has no cells beyond it.',
    presentation: 'compare', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'edge', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 2),
    compare: { labels: ['Board A: dead edge', 'Board B: wrapping edge'], boundaryB: 'torus' },
  },
  {
    id: 'cosmic-grtests', key: 'cosmic/grtests', title: 'A drift that accumulates',
    question: 'Board B is the same blinker, but after every 10th generation its cells are moved one column right (an illustrative drift). After 100 generations, how far apart are the two blinkers?',
    expect: 'Each blinker still flips every generation. Board B’s blinker is 10 columns right of board A’s after generation 100: a step too small to notice once adds up.',
    breaks: 'Mercury’s perihelion advance comes from general relativity and is computed on the page from Einstein’s formula. The drift here is added by hand and is labelled illustrative; Life has no relativity.',
    presentation: 'compare', w: 30, h: 10, boundary: 'torus', rule: CONWAY, seed: 'drift',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.blinker, 3, 4),
    compare: { labels: ['Board A: no drift', 'Board B: drift every 10th generation (illustrative)'], driftB: 10 },
  },
  {
    id: 'cosmic-compact', key: 'cosmic/compact', title: 'Collapse to a compact remnant',
    question: 'A dense seeded clump sits in the middle. Does it spread out, or end as a few compact still objects?',
    expect: 'The clump of 26 cells flares and then settles: from generation 31 on the board repeats every second generation (blinkers flip, the rest is still), with 9 live cells.',
    breaks: 'White dwarfs, neutron stars and black holes form when gravity overwhelms pressure; their sizes are measured. Life cells have no mass and nothing here collapses under gravity.',
    presentation: 'board', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'remnant', curve: true,
    start: (w, h) => clump(w, h, 'remnant', 0.55, { x0: 12, y0: 12, x1: 19, y1: 19 }),
  },
  {
    id: 'cosmic-lensing', key: 'cosmic/lensing', title: 'One source, two windows',
    question: 'Two windows look at the same run on a torus, one at the left half and one at the right. Is the glider seen in both windows one object or two?',
    expect: 'There is only one glider. The two window counts always add up to 5, the glider’s cells; it appears in one window, then partly in both, then in the other.',
    breaks: 'A gravitational lens bends light so that one source appears as several images at the same moment, with magnifications computed on the lensing page. Here two windows show one pattern at different places as it moves; no light is bent.',
    presentation: 'compare', w: 24, h: 12, boundary: 'torus', rule: CONWAY, seed: 'windows',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 4),
    compare: { labels: ['Window on the left half', 'Window on the right half'], windows: [{ x0: 0, y0: 0, x1: 11, y1: 11 }, { x0: 12, y0: 0, x1: 23, y1: 11 }] },
  },
  {
    id: 'cosmic-galaxies', key: 'cosmic/galaxies', title: 'A rule that holds more',
    question: 'The same seeded disc of cells runs under the classic rule or under the labelled variant B3/S1234. Which keeps more cells after 50 generations?',
    expect: 'Switch the rule and replay: at generation 50 the classic rule leaves 96 of the 112 starting cells and the crowded-survival variant 534. Changing the rule, not the start, changes what stays bound together.',
    breaks: 'Galaxy rotation curves are measured, and the missing-mass question is about gravity and matter. A Life rule variant is not modified gravity or dark matter; it is a different invented rule.',
    presentation: 'board', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'disc', curve: true,
    start: (w, h) => { const g = makeGrid(w, h), s = clump(w, h, 'disc', 0.35, { x0: 6, y0: 6, x1: 25, y1: 25 }); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (Math.hypot(x - 15.5, y - 15.5) <= 10 && s.cells[y * w + x]) g.cells[y * w + x] = 1; return g; },
    rules: [CONWAY, CROWDED],
  },
  {
    id: 'cosmic-nebulae', key: 'cosmic/nebulae', title: 'What is behind the glow',
    question: 'A seeded cloud evolves with its middle hidden. After watching the edges, can you paint what is inside?',
    expect: 'Paint your guess under the mask, then reveal: hits, misses and extra cells are counted on this page only. The cloud does not stay in its box: cells are born outside the original 16 × 12 area from generation 1, and at generation 60 there are 34 outside it.',
    breaks: 'Nebula images are processed observations with colours chosen by the publisher; what is hidden by dust is studied in other wavelengths, not guessed. This is a recall puzzle about invented cells.',
    presentation: 'mask', w: 40, h: 28, boundary: 'dead', rule: CONWAY, seed: 'cloud',
    start: (w, h) => clump(w, h, 'cloud', 0.45, { x0: 12, y0: 8, x1: 27, y1: 19 }),
    mask: { x0: 16, y0: 10, x1: 23, y1: 17 },
  },
  {
    id: 'cosmic-universe', key: 'cosmic/universe', title: 'Spread the display, not the run',
    question: 'Board B draws every cell twice as far apart. Does spreading the drawing change the run?',
    expect: 'No: both boards are one run, so the live count is the same at every generation (95 at the start, 82 at generation 80). Only the spacing on screen differs.',
    breaks: 'Cosmic expansion is a change of the scale factor in the Friedmann model, with distances and redshifts computed on the expansion page. Spreading a drawing is a display choice; nothing here expands.',
    presentation: 'compare', w: 24, h: 16, boundary: 'torus', rule: CONWAY, seed: 'spread', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.25),
    compare: { labels: ['Board A: as run', 'Board B: drawn twice as far apart'], sameRun: true, spreadB: 2 },
  },
  {
    id: 'cosmic-ladder', key: 'cosmic/ladder', title: 'A standard step',
    question: 'A glider is a pattern of known speed. Starting in the first box, where will it be after 40 generations?',
    expect: 'The glider moves one cell down and one right every 4 generations, so after 40 it has moved 10 and 10: at generation 40 all 5 of its cells are inside the second box and none in the first.',
    breaks: 'The distance ladder calibrates real standard candles (Cepheids, the tip of the red giant branch, type Ia supernovae) against parallaxes, with measured uncertainties. The glider’s speed is exact by the rule.',
    presentation: 'board', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'candle',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 2),
    regions: [{ label: 'First box', rect: { x0: 1, y0: 1, x1: 5, y1: 5 } }, { label: 'Second box', rect: { x0: 11, y0: 11, x1: 15, y1: 15 } }],
  },
  {
    id: 'cosmic-cmb', key: 'cosmic/cmb', title: 'A coarse sensor on a busy start',
    question: 'Board B is a coarse sensor: one pixel per 3 × 3 block, lit if any cell in it is live. On a busy random start, how much detail does the sensor lose?',
    expect: 'At the start all 128 sensor pixels are lit although only 569 of the 1152 cells are live; by generation 100 it is 48 pixels. A coarse pixel cannot tell one live cell from nine.',
    breaks: 'The CMB is measured with real instruments and resolution, and its spectrum and temperature are on the CMB page. A Life board is not radiation, and its cells have no temperature.',
    presentation: 'compare', w: 48, h: 24, boundary: 'torus', rule: CONWAY, seed: 'sensor', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.5),
    compare: { labels: ['Board A: every cell', 'Board B: 3 × 3 sensor'], subsampleB: 3 },
  },
  {
    id: 'cosmic-darkmatter', key: 'cosmic/darkmatter', title: 'Same patch, different whole',
    question: 'Two boards look identical through a small patch. Are the whole boards the same?',
    expect: 'Inside the patch the boards match exactly at the start. Reveal the whole boards: board B has a second clump outside the patch, so it starts with 56 cells against board A’s 26, and at generation 30 the two runs first differ inside the patch as well.',
    breaks: 'The evidence for dark matter is gravitational (rotation curves, lensing, the CMB), measured and computed on the evidence pages. Hidden cells here are simply cells outside a window; they have no gravity.',
    presentation: 'compare', w: 32, h: 24, boundary: 'dead', rule: CONWAY, seed: 'patch', curve: true,
    start: (w, h) => clump(w, h, 'patch-core', 0.45, { x0: 8, y0: 8, x1: 15, y1: 15 }),
    compare: { labels: ['Board A', 'Board B'], second: (w, h) => or(clump(w, h, 'patch-core', 0.45, { x0: 8, y0: 8, x1: 15, y1: 15 }), clump(w, h, 'patch-halo', 0.45, { x0: 20, y0: 6, x1: 27, y1: 13 })), patch: { x0: 6, y0: 6, x1: 17, y1: 17 } },
  },
  {
    id: 'cosmic-models', key: 'cosmic/models', title: 'Two rules, one start',
    question: 'The same seeded torus runs under the classic rule and under the labelled HighLife variant (births also on 6 neighbours). After 100 generations, do they agree?',
    expect: 'They part at generation 1. Switch the rule and replay: at generation 100 the classic rule has 125 live cells and HighLife 93. A rule change shows in the totals, but the totals alone do not say which rule ran.',
    breaks: 'Dark matter and modified gravity are compared on the models page against SPARC data with a stated relation. Two Life rules are two invented games; neither is a theory of gravity.',
    presentation: 'board', w: 32, h: 32, boundary: 'torus', rule: CONWAY, seed: 'tworules', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.35),
    rules: [CONWAY, HIGHLIFE],
  },
  {
    id: 'cosmic-gw', key: 'cosmic/gw', title: 'Two patterns meet and leave one remnant',
    question: 'Two gliders approach each other. Do they pass, destroy each other, or leave something behind?',
    expect: 'They collide and leave a single still block: from generation 18 on the board holds 4 live cells and never changes again.',
    breaks: 'A black-hole merger is described by general relativity, and its gravitational waves are measured; the chirp page uses a leading-order formula. Two gliders meeting is a collision under one local rule and radiates nothing.',
    presentation: 'board', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'merger', curve: true,
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 4, 4), PATTERNS.glider.map(([x, y]) => [2 - x, 2 - y] as Cell), 13, 13),
  },
];
