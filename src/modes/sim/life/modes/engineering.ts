/** Phase 32, Stage 9: Game of Life experiments for the engineering mode's routes (one per route; key = 'engineering/<route>'). */
import { CONWAY, PATTERNS, makeGrid, place, seededGrid, wallColumn, type Cell, type LifeRule } from '@/core/simulation/life';
import type { LifePreset } from '../presets';

const BLOCK: Cell[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
const BLINKER: Cell[] = [[0, 0], [1, 0], [2, 0]];
const TOAD: Cell[] = [[1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1]];
/** the glider mirrored left–right (travels down and to the left) */
export const GLIDER_LEFT: Cell[] = PATTERNS.glider.map(([x, y]) => [2 - x, y]);
/** Gosper's glider gun (36 cells, period 30) */
export const GOSPER_GUN: Cell[] = [
  '........................O...........',
  '......................O.O...........',
  '............OO......OO............OO',
  '...........O...O....OO............OO',
  'OO........O.....O...OO..............',
  'OO........O...O.OO....O.O...........',
  '..........O.....O.......O...........',
  '...........O...O....................',
  '............OO......................',
].flatMap((row, y) => [...row].flatMap((ch, x) => (ch === 'O' ? [[x, y] as Cell] : [])));
/** the pulsar (48 cells, period 3) */
export const PULSAR: Cell[] = [
  ...[0, 5, 7, 12].flatMap((y) => [2, 3, 4, 8, 9, 10].map((x) => [x, y] as Cell)),
  ...[0, 5, 7, 12].flatMap((x) => [2, 3, 4, 8, 9, 10].map((y) => [x, y] as Cell)),
];
/** a labelled rule variant: births on 3, survival on 1 to 5 neighbours ("Maze") */
export const MAZE: LifeRule = { id: 'B3/S12345', label: 'Maze variant (B3/S12345)', birth: [3], survive: [1, 2, 3, 4, 5] };

const blockLattice = (w: number, h: number) => { let g = makeGrid(w, h); for (let y = 2; y < 22; y += 5) for (let x = 2; x < 22; x += 5) g = place(g, BLOCK, x, y); return g; };
const or = (a: Uint8Array, b: Uint8Array) => a.map((v, i) => v | b[i]);

export const PRESETS_ENGINEERING: LifePreset[] = [
  {
    id: 'engineering-logic', key: 'engineering/logic', title: 'One glider stops another',
    question: 'Can a second glider act like an input that switches the first one off?',
    expect: 'On board A a single glider travels on: it still has its 5 cells at generation 40. On board B a second glider comes in from the right on a crossing path; the two meet and destroy each other, and the board is empty from generation 28.',
    breaks: 'Gliders are not voltages and the collision is not a gate built from switches: it works only at this exact position and timing. Real gates, truth tables and the adder are on the Bits & logic page.',
    presentation: 'compare', w: 30, h: 30, boundary: 'dead', rule: CONWAY, seed: 'inhibit', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 2),
    compare: { labels: ['Board A: input A only', 'Board B: inputs A and B'], second: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), GLIDER_LEFT, 18, 3) },
  },
  {
    id: 'engineering-information', key: 'engineering/information', title: 'Redundancy: guess the hidden blinker',
    question: 'Four identical blinkers sit in a row and one is hidden. Can you fill it in from the others?',
    expect: 'All four blinkers flip between a row and a column of 3 cells every generation, in step. The hidden square therefore always holds exactly 3 live cells, arranged like its visible neighbours: a repeated pattern carries little new information.',
    breaks: 'The repetition here is visible geometry, not a probability distribution; nothing on this board measures entropy in bits. Shannon’s entropy and UTF-8 are computed on the Information & encoding page.',
    presentation: 'mask', w: 22, h: 9, boundary: 'dead', rule: CONWAY, seed: 'blinker-row',
    start: (w, h) => [2, 7, 12, 17].reduce((g, x) => place(g, BLINKER, x, 4), makeGrid(w, h)),
    mask: { x0: 11, y0: 2, x1: 15, y1: 6 },
  },
  {
    id: 'engineering-network', key: 'engineering/network', title: 'A packet meets an obstacle',
    question: 'A glider is sent across the board. What happens if a block sits in its path?',
    expect: 'On board A the glider crosses freely: it still has 5 cells at generation 60. On board B a 2 × 2 block sits in its path; the collision destroys both, and the board is empty from generation 24 on: the “packet” never arrives.',
    breaks: 'A Life collision is not packet loss: there are no routers, no Time to Live and no retransmission, and the outcome depends on the exact cell the block occupies. Real datagrams and TTL are on the Networks page.',
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'obstacle', curve: true,
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 2),
    compare: { labels: ['Board A: clear path', 'Board B: a block in the path'], second: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), BLOCK, 10, 11) },
  },
  {
    id: 'engineering-ai', key: 'engineering/ai', title: 'Learn a hidden rule from one example',
    question: 'The rule is hidden. After watching the board, can you predict the next generation inside the square?',
    expect: 'The hidden rule is a labelled variant (Maze, B3/S12345: births on 3, survival on 1 to 5). In the starting square it and the classic rule disagree on exactly 2 of the 36 cells, so guessing with the classic rule gets those 2 wrong.',
    breaks: 'Predicting one rule from one example is not training a neural network: there are no weights, no gradient and no data set. The network trained by gradient descent is on the AI page.',
    presentation: 'predict', w: 12, h: 12, boundary: 'dead', rule: MAZE, seed: 'maze-rule',
    start: (w, h, s) => seededGrid(w, h, s, 0.42, { x0: 2, y0: 2, x1: 9, y1: 9 }),
    mask: { x0: 3, y0: 3, x1: 8, y1: 8 },
    rules: [MAZE, CONWAY],
  },
  {
    id: 'engineering-semiconductors', key: 'engineering/semiconductors', title: 'One impurity in a lattice',
    question: 'A lattice of blocks never changes. Does adding one cell matter?',
    expect: 'Board A: 16 blocks (64 cells) stay exactly the same at every generation. Board B is the same lattice with one extra cell; it changes for a few generations and from generation 5 settles at 56 cells that no longer change: one added cell left the lattice permanently different.',
    breaks: 'The extra cell is not a dopant atom: there are no electrons, holes, bands or junctions here. Doping and the p-n junction’s current are computed on the Semiconductors page.',
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'lattice',
    start: (w, h) => blockLattice(w, h),
    compare: { labels: ['Board A: pure lattice', 'Board B: one extra cell'], second: (w, h) => place(blockLattice(w, h), [[5, 4]]) },
  },
  {
    id: 'engineering-chips', key: 'engineering/chips', title: 'Layers in time',
    question: 'Stack the generations as layers. Which shapes make straight pillars and which alternate?',
    expect: 'The block makes a straight pillar; the blinker and the toad flip every generation, so their layers alternate and every second layer is identical: generation 2 is the same as generation 0, and generation 1 differs. The count stays at 13 cells.',
    breaks: 'Stacked generations are time, not deposited material: nothing is oxidised, etched or metallised. Noyce’s planar layers are drawn on the Chips page.',
    presentation: 'stack', w: 16, h: 16, boundary: 'dead', rule: CONWAY, seed: 'layers',
    start: (w, h) => place(place(place(makeGrid(w, h), BLOCK, 2, 2), BLINKER, 9, 4), TOAD, 5, 10),
  },
  {
    id: 'engineering-architecture', key: 'engineering/architecture', title: 'A clock read once per cycle',
    question: 'A pulsar repeats every 3 generations. What do you see if you look only every third generation?',
    expect: 'Board A cycles through 48, 56 and 72 live cells. Board B shows the same run but only every third generation, so it always shows the 48-cell phase and looks frozen, although the pattern never stops.',
    breaks: 'The pulsar is not a processor clock and nothing is fetched or executed; the point is only about sampling a repeating pattern. The fetch–decode–execute cycle runs on the Stored-program computer page.',
    presentation: 'compare', w: 19, h: 19, boundary: 'dead', rule: CONWAY, seed: 'pulsar',
    start: (w, h) => place(makeGrid(w, h), PULSAR, 3, 3),
    compare: { labels: ['Board A: every generation', 'Board B: every 3rd generation'], sampleEvery: 3 },
  },
  {
    id: 'engineering-datacentres', key: 'engineering/datacentres', title: 'Twice the area, twice the activity?',
    question: 'Seed one patch, then a patch twice as wide with the same density. Does the activity double?',
    expect: 'Board A seeds an 8 × 8 patch, board B a 16 × 8 patch (the left half is the same cells). At generation 50 board A has 72 live cells and board B only 32: doubling the seeded area does not double later activity.',
    breaks: 'Live cells are not servers or watts and nothing here draws power; the curves are pattern counts. Facility power, PUE and annual energy are computed on the Data centres page.',
    presentation: 'compare', w: 40, h: 30, boundary: 'dead', rule: CONWAY, seed: 'racks', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 4, y0: 11, x1: 11, y1: 18 }),
    compare: { labels: ['Board A: 8 × 8 patch', 'Board B: 16 × 8 patch'], second: (w, h, s) => seededGrid(w, h, s, 0.35, { x0: 4, y0: 11, x1: 19, y1: 18 }) },
  },
  {
    id: 'engineering-production', key: 'engineering/production', title: 'A coarse sensor',
    question: 'A sensor lights one pixel for each 3 × 3 block that holds any live cell. How much of the board does it show?',
    expect: 'At generation 0 board A has 160 live cells and the sensor lights 61 pixels. At every generation the sensor shows at most as many lit pixels as there are live cells, so it cannot tell how many cells are alive inside a lit pixel.',
    breaks: 'The sensor is a counting overlay, not a photodiode: no photons, electrons, noise or colour filters are involved. The pixel, its full well and the Bayer mosaic are computed on the Production science page.',
    presentation: 'compare', w: 30, h: 30, boundary: 'torus', rule: CONWAY, seed: 'pixels',
    start: (w, h, s) => seededGrid(w, h, s, 0.3, { x0: 3, y0: 3, x1: 26, y1: 26 }),
    compare: { labels: ['Board A: every cell', 'Board B: 3 × 3 sensor'], subsampleB: 3 },
  },
  {
    id: 'engineering-machines', key: 'engineering/machines', title: 'A gun that makes gliders',
    question: 'Gosper’s gun makes a glider every 30 generations. What happens if one of its cells is missing?',
    expect: 'Board A starts with 36 cells and has 41, 46 and 51 at generations 30, 60 and 90: one new five-cell glider every 30 generations. Board B lacks one cell of the gun; it breaks up and holds 32 cells at every generation from 180 to 240.',
    breaks: 'The gun is a repeating pattern of an invented rule, not a machine with forces, torque or energy. Gears, a drive and a load are built in the mechanisms tab.',
    presentation: 'compare', w: 48, h: 40, boundary: 'dead', rule: CONWAY, seed: 'gun', curve: true,
    start: (w, h) => place(makeGrid(w, h), GOSPER_GUN, 1, 1),
    compare: { labels: ['Board A: the whole gun', 'Board B: one cell missing'], second: (w, h) => place(makeGrid(w, h), GOSPER_GUN.slice(1), 1, 1) },
  },
  {
    id: 'engineering-space', key: 'engineering/space', title: 'Coming round again',
    question: 'On a board whose edges join, does a glider come back to where it started, like a craft in orbit?',
    expect: 'On board A (16 × 16, all edges joined) the glider returns to exactly its starting cells after 64 generations. On board B only the left and right edges join; the glider reaches the bottom edge and ends as 4 cells that no longer change by generation 60.',
    breaks: 'There is no gravity, mass or speed here: the glider repeats because the board wraps, not because anything pulls it round. Orbits, Δv and Hohmann transfers are computed on the Spacecraft & space systems page.',
    presentation: 'compare', w: 16, h: 16, boundary: 'torus', rule: CONWAY, seed: 'orbit',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 2, 2),
    compare: { labels: ['Board A: all edges joined', 'Board B: top and bottom closed'], boundaryB: 'cylinder' },
  },
  {
    id: 'engineering-systems', key: 'engineering/systems', title: 'A chain of compartments',
    question: 'Activity starts on the left of two walls with gaps. What happens to the far compartment if the second gap is closed?',
    expect: 'On both boards activity passes the first gap at generation 27. On board A it also passes the second gap and reaches the third compartment at generation 95. On board B the second wall has no gap and the third compartment stays empty at every generation.',
    breaks: 'The compartments are not components and nothing flows through them as energy or data; a wall of dead cells is simply never crossed. Energy chains through real systems are built on the Build a system page.',
    presentation: 'compare', w: 36, h: 20, boundary: 'dead', rule: CONWAY, seed: 'chain-2', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.38, { x0: 1, y0: 2, x1: 10, y1: 17 }),
    compare: {
      labels: ['Board A: both gaps open', 'Board B: second gap closed'],
      blocked: [(w, h) => or(wallColumn(w, h, 12, [6, 13]), wallColumn(w, h, 24, [6, 13])), (w, h) => or(wallColumn(w, h, 12, [6, 13]), wallColumn(w, h, 24))],
    },
    regions: [{ label: 'second compartment', rect: { x0: 13, y0: 0, x1: 23, y1: 19 } }, { label: 'third compartment', rect: { x0: 25, y0: 0, x1: 35, y1: 19 } }],
  },
];
