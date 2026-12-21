/** Phase 32, Stage 9: Game of Life experiments for the meteorology mode's routes (one per route; key = 'meteorology/<route>'). */
import { CONWAY, HIGHLIFE, PATTERNS, makeGrid, place, seededGrid, wallColumn, type Cell, type LifeGrid, type LifeRule } from '@/core/simulation/life';
import { mulberry32 } from '@/core/simulation/random';
import type { LifePreset } from '../presets';

/** labelled variant: crowded cells survive more often (births on 3, survival on 1 to 4 neighbours) */
export const MET_CROWDED: LifeRule = { id: 'B3/S1234', label: 'Variant B3/S1234 (crowded cells survive)', birth: [3], survive: [1, 2, 3, 4] };

/** lightweight spaceship heading right (+x) */
export const LWSS: Cell[] = [[1, 0], [4, 0], [0, 1], [0, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3]];
/** "diehard": a methuselah that vanishes after 130 generations */
export const DIEHARD: Cell[] = [[6, 0], [0, 1], [1, 1], [1, 2], [5, 2], [6, 2], [7, 2]];
/** pulsar (period 3, 48 cells) in its 13 × 13 frame */
export const PULSAR: Cell[] = (() => {
  const out: Cell[] = [], at = [2, 3, 4, 8, 9, 10];
  for (const y of [0, 5, 7, 12]) for (const x of at) out.push([x, y]);
  for (const x of [0, 5, 7, 12]) for (const y of at) out.push([x, y]);
  return out;
})();
/** pentadecathlon (period 15), its 12-cell phase */
export const PENTADECATHLON: Cell[] = [[2, 0], [7, 0], [0, 1], [1, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [9, 1], [2, 2], [7, 2]];
export const BEEHIVE: Cell[] = [[1, 0], [2, 0], [0, 1], [3, 1], [1, 2], [2, 2]];

/** random fill whose density rises row by row towards the bottom of the board (the "ground") */
export function gradientGrid(w: number, h: number, seed: number, top = 0.04, bottom = 0.5): LifeGrid {
  const g = makeGrid(w, h), rnd = mulberry32(seed);
  for (let y = 0; y < h; y++) { const d = top + ((bottom - top) * y) / (h - 1); for (let x = 0; x < w; x++) g.cells[y * w + x] = rnd() < d ? 1 : 0; }
  return g;
}
/** a wall of always-dead cells at column x with an open gap (inclusive rows) or closed */
const wall = (x: number, gap?: [number, number]) => (w: number, h: number) => wallColumn(w, h, x, gap);

export const PRESETS_METEOROLOGY: LifePreset[] = [
  {
    id: 'meteorology-structure', key: 'meteorology/structure', title: 'Crowded below, thin above',
    question: 'If the start is dense at the bottom and sparse at the top, does the board keep that layering as it runs?',
    expect: 'The seed is densest in the bottom rows and thinnest in the top rows, so at generation 0 the bottom band holds the most live cells and the top band the fewest. By generation 10 the top band has almost emptied (fewer than 10 live cells). The layering does not last: debris spreads upwards, and at generation 100 the top band holds more live cells than the bottom band.',
    breaks: 'Density here is the chance that a cell starts live, chosen by row; nothing pulls cells down and no pressure or temperature is computed. The standard atmosphere on the structure page comes from the 1976 layer table, not from this board.',
    presentation: 'board', w: 40, h: 30, boundary: 'dead', rule: CONWAY, seed: 'met-structure', curve: true,
    start: (w, h, s) => gradientGrid(w, h, s),
    regions: [{ label: 'Top band', rect: { x0: 0, y0: 0, x1: 39, y1: 9 } }, { label: 'Middle band', rect: { x0: 0, y0: 10, x1: 39, y1: 19 } }, { label: 'Bottom band', rect: { x0: 0, y0: 20, x1: 39, y1: 29 } }],
  },
  {
    id: 'meteorology-air', key: 'meteorology/air', title: 'A dry start and a humid start',
    question: 'Two boards are seeded in the same patch, one sparsely and one densely. Which one keeps activity going?',
    expect: 'Board A seeds the patch at 8 %, board B at 35 %. Board A stays sparse: at generation 200 it has 10 live cells. Board B never drops below 50 live cells and has 102 at generation 200.',
    breaks: 'Seed density is not humidity and nothing condenses: a sparse board dies because isolated cells lack neighbours. Dew point and cloud base on the moist-air page come from the NWS formulas.',
    presentation: 'compare', w: 32, h: 24, boundary: 'torus', rule: CONWAY, seed: 'met-air', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.08, { x0: 6, y0: 4, x1: 25, y1: 19 }),
    compare: { labels: ['Board A: 8 % seeded', 'Board B: 35 % seeded'], second: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 6, y0: 4, x1: 25, y1: 19 }) },
  },
  {
    id: 'meteorology-radiation', key: 'meteorology/radiation', title: 'A window in the wall',
    question: 'Three gliders fly at a wall of always-dead cells. What gets through when the wall has a gap, and when it has none?',
    expect: 'Both boards start with the same three gliders flying down and to the right. In board A the wall at column 16 has a gap in rows 8 to 15 and one glider passes through: at generation 60 five live cells are right of the wall. In board B the wall is closed and no live cell is ever right of the wall.',
    breaks: 'The wall is a rule that keeps some cells dead; it does not absorb or emit anything. The infrared window on the radiation page is computed from NASA band intervals and the Planck curve, not from this board.',
    presentation: 'compare', w: 32, h: 26, boundary: 'dead', rule: CONWAY, seed: 'met-radiation',
    start: (w, h) => place(place(place(makeGrid(w, h), PATTERNS.glider, 6, 0), PATTERNS.glider, 1, 9), PATTERNS.glider, 13, 0),
    compare: { labels: ['Board A: wall with a gap', 'Board B: closed wall'], blocked: [wall(16, [8, 15]), wall(16)] },
  },
  {
    id: 'meteorology-motion', key: 'meteorology/motion', title: 'A pattern that travels',
    question: 'How far does a glider travel in a given number of generations, and what happens when it meets the dead bottom edge?',
    expect: 'The glider keeps its five cells and moves one cell right and one cell down every four generations: after 20 generations it has moved five cells each way. The board wraps left to right (a cylinder) but not top to bottom; at the bottom edge the glider breaks up and the board settles into a still block of four cells.',
    breaks: 'A glider moves because of the update rule, not because any force acts on it. Coriolis deflection, convection and fall speeds on the motion page are computed from their own formulas.',
    presentation: 'board', w: 24, h: 24, boundary: 'cylinder', rule: CONWAY, seed: 'met-motion',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 2),
  },
  {
    id: 'meteorology-storms', key: 'meteorology/storms', title: 'Growth, peak and decay',
    question: 'Five cells start the board. How large does the pattern grow, and does it settle?',
    expect: 'The R-pentomino (five cells) grows: the live count first passes 100 at generation 106 and peaks at 165 at generation 270. Then it falls back and settles: from generation 320 the board repeats every 2 generations.',
    breaks: 'The growth of a Life pattern is not a storm’s life cycle: there is no instability, moisture or wind here. The storm cross-section computes CAPE and the parcel’s rise from an atmosphere profile.',
    presentation: 'board', w: 64, h: 48, boundary: 'dead', rule: CONWAY, seed: 'met-storms', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.rpentomino, 30, 22),
  },
  {
    id: 'meteorology-atlas', key: 'meteorology/atlas', title: 'A map that wraps east to west',
    question: 'A spaceship flies east. What changes when the board wraps around left to right, like longitude on a globe?',
    expect: 'Board A wraps left to right (a cylinder); board B has dead edges. The same lightweight spaceship flies right on both. On board A it crosses the edge and keeps flying: at generation 100 it still has 9 live cells. On board B it hits the right edge and breaks up: at generation 100 only a still block of 4 cells is left.',
    breaks: 'Wrapping a board joins two edges of a grid; it is not a projection of a sphere and no map data is used. The atlas globe and map are drawn from NOAA and NASA gridded fields.',
    presentation: 'compare', w: 40, h: 16, boundary: 'cylinder', rule: CONWAY, seed: 'met-atlas',
    start: (w, h) => place(makeGrid(w, h), LWSS, 10, 6),
    compare: { labels: ['Board A: wraps left to right', 'Board B: dead edges'], boundaryB: 'dead' },
  },
  {
    id: 'meteorology-climates', key: 'meteorology/climates', title: 'Same start, a different local rule',
    question: 'With the same seeded patch, how different is the outcome under the classic rule and under a labelled variant in which crowded cells survive?',
    expect: 'The patch starts with 41 live cells. Under Classic Conway (B3/S23) it has 88 at generation 100. Switch to the labelled variant B3/S1234 and run again: the same patch spreads much further, to 501 live cells at generation 100.',
    breaks: 'Swapping a rule is not a change of climate; no temperature or rainfall enters the board. The climate classes on the climates page come from the Köppen–Geiger criteria applied to NOAA normals.',
    presentation: 'board', w: 36, h: 28, boundary: 'dead', rule: CONWAY, seed: 'met-climates', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.3, { x0: 12, y0: 8, x1: 23, y1: 19 }),
    rules: [CONWAY, MET_CROWDED],
  },
  {
    id: 'meteorology-records', key: 'meteorology/records', title: 'A record of one run',
    question: 'A board starts half full. Where in its record of live counts is the highest value, and how fast does it fall?',
    expect: 'The highest live count of the run is at generation 0. Within the first 10 generations the count falls below half of its starting value; after that it drifts up and down far below the start.',
    breaks: 'A live-count curve is a record of one deterministic run, not a measured temperature series, and its ups and downs mean nothing about the climate. The temperature record page shows NOAAGlobalTemp.',
    presentation: 'board', w: 40, h: 30, boundary: 'torus', rule: CONWAY, seed: 'met-records', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.5),
  },
  {
    id: 'meteorology-planets', key: 'meteorology/planets', title: 'Another world, another rule',
    question: 'On this board the rule is hidden and is not the classic one. Can you predict the next generation inside the square?',
    expect: 'The board runs the labelled HighLife variant (B36/S23): a dead cell is also born with six live neighbours. From this seed, the next generation inside the square differs from what the classic rule would give, so a guess made with the classic rule misses at least one cell.',
    breaks: 'A different rule is not a different planet: no gravity, temperature or atmosphere enters the board. The other-worlds pages use NSSDCA values and their own formulas.',
    presentation: 'predict', w: 14, h: 14, boundary: 'dead', rule: HIGHLIFE, seed: 'met-planets',
    start: (w, h, s) => seededGrid(w, h, s, 0.45, { x0: 2, y0: 2, x1: 11, y1: 11 }),
    mask: { x0: 3, y0: 3, x1: 10, y1: 10 },
  },
  {
    id: 'meteorology-iceages', key: 'meteorology/iceages', title: 'Three cycles at once',
    question: 'Three oscillators with periods 2, 3 and 15 share one board. When does the whole board first repeat?',
    expect: 'The blinker repeats every 2 generations, the pulsar every 3 and the pentadecathlon every 15. The whole board first repeats at generation 30, the least common multiple, and not before.',
    breaks: 'Oscillators with fixed periods are not orbital cycles, and their sum is not a climate record. The ice-ages page reads orbital values from an astronomical solution and CO₂ and temperature from ice cores.',
    presentation: 'board', w: 44, h: 30, boundary: 'dead', rule: CONWAY, seed: 'met-iceages',
    start: (w, h) => place(place(place(makeGrid(w, h), PATTERNS.blinker, 3, 14), PULSAR, 9, 8), PENTADECATHLON, 29, 13),
  },
  {
    id: 'meteorology-deeptime', key: 'meteorology/deeptime', title: 'A long-lived start that ends',
    question: 'Seven cells start the board. How long does the pattern last?',
    expect: 'The pattern called “diehard” flickers and spreads for a long time and then vanishes completely: the board is empty at generation 130 and not before.',
    breaks: 'The lifetime of a Life pattern is a property of the rule and the start, not a geological age. The deep-time page dates events from USGS and ICS sources and labels each kind of evidence.',
    presentation: 'board', w: 40, h: 30, boundary: 'dead', rule: CONWAY, seed: 'met-deeptime', curve: true,
    start: (w, h) => place(makeGrid(w, h), DIEHARD, 16, 13),
  },
  {
    id: 'meteorology-oceans', key: 'meteorology/oceans', title: 'Round the board and back',
    question: 'A glider travels on a board that wraps in both directions. When is it back exactly where it started?',
    expect: 'On this 20 × 20 board that wraps both ways the glider moves one cell right and one down every four generations, so after 80 generations it has gone once round and the board is exactly as it started. At generation 40 it is half way round.',
    breaks: 'A glider on a wrapped board is not water in an ocean: there is no density, salt or heat, and the loop has no geography. The conveyor-belt page is NOAA’s schematic description.',
    presentation: 'board', w: 20, h: 20, boundary: 'torus', rule: CONWAY, seed: 'met-oceans',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 3, 3),
  },
  {
    id: 'meteorology-human', key: 'meteorology/human', title: 'One added cell',
    question: 'Two boards are identical except for one cell added beside a still beehive. What does that one cell change?',
    expect: 'Board A is a beehive and a block, both still: nothing ever changes. Board B has one extra cell touching the beehive; the beehive is disturbed and board B keeps changing for 16 generations and from generation 16 on stays still in a different arrangement from board A.',
    breaks: 'Adding a cell to a board is not an emission, and the board has no climate. The human-activities page uses the Global Carbon Budget, EDGAR and NREL figures with their own units.',
    presentation: 'compare', w: 24, h: 20, boundary: 'dead', rule: CONWAY, seed: 'met-human',
    start: (w, h) => place(place(makeGrid(w, h), BEEHIVE, 8, 8), PATTERNS.block, 18, 3),
    compare: { labels: ['Board A: as it is', 'Board B: one cell added'], second: (w, h) => place(place(place(makeGrid(w, h), BEEHIVE, 8, 8), PATTERNS.block, 18, 3), [[12, 9]], 0, 0) },
  },
  {
    id: 'meteorology-future', key: 'meteorology/future', title: 'Run it again',
    question: 'Watch the board, then the square is hidden. Does running the same seed again give the same hidden cells?',
    expect: 'The board is deterministic: the same seed and the same rule give exactly the same cells every time, so a replay shows the same hidden square. A new seed gives a different board.',
    breaks: 'Replaying a deterministic rule is not a climate projection: projections depend on scenarios and ranges across many models, and the future-climate page labels each with its scenario or warming level.',
    presentation: 'mask', w: 24, h: 24, boundary: 'torus', rule: CONWAY, seed: 'met-future',
    start: (w, h, s) => seededGrid(w, h, s, 0.33, { x0: 3, y0: 3, x1: 20, y1: 20 }),
    mask: { x0: 8, y0: 8, x1: 15, y1: 15 },
  },
  {
    id: 'meteorology-sandbox', key: 'meteorology/sandbox', title: 'Build your own',
    question: 'Starting from a block and a toad, what happens to the shapes you draw next to them?',
    expect: 'Before you draw, the block never changes and the toad flips between its two shapes every generation (period 2). Draw cells next to either one and run: a cell that touches them can destroy or change them.',
    breaks: 'Drawing on a board is a pattern experiment; it is not a planet or a place and no sandbox quantity is computed from it. The environmental sandbox uses its own formulas for gravity, sunlight and temperature.',
    presentation: 'board', w: 30, h: 20, boundary: 'dead', rule: CONWAY, seed: 'met-sandbox',
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.block, 6, 8), PATTERNS.toad, 18, 9),
  },
  {
    id: 'meteorology-validation', key: 'meteorology/validation', title: 'Check the engine',
    question: 'Do a block, a blinker and a glider do exactly what the classic rule predicts?',
    expect: 'The block stays the same, the blinker returns every 2 generations, and after 4 generations the glider has the same five-cell shape moved one cell right and one cell down. These are the reference checks this engine is tested against.',
    breaks: 'Checking a pattern engine is not checking a weather model; the model-checks page recomputes the meteorology references with the app’s own code.',
    presentation: 'board', w: 24, h: 20, boundary: 'dead', rule: CONWAY, seed: 'met-validation',
    start: (w, h) => place(place(place(makeGrid(w, h), PATTERNS.block, 18, 3), PATTERNS.blinker, 16, 14), PATTERNS.glider, 2, 2),
  },
];
