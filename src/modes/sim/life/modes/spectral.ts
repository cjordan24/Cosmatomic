/**
 * Phase 32, Stage 9: Game of Life experiments for the spectral mode's routes (one per route; key = 'spectral/<route>').
 * Every `expect` sentence is checked against the engine in tests/science/phase32-s9-spectral.test.ts.
 */
import { CONWAY, PATTERNS, makeGrid, place, seededGrid, type Cell, type LifeGrid } from '@/core/simulation/life';
import { seedFromString } from '@/core/simulation/random';
import type { LifePreset } from '../presets';

/** lightweight spaceship, travelling left (−x) two cells every four generations */
export const S9_LWSS: Cell[] = [[1, 0], [4, 0], [0, 1], [0, 2], [4, 2], [0, 3], [1, 3], [2, 3], [3, 3]];
/** pentadecathlon, period 15 */
export const S9_PENTADECATHLON: Cell[] = [[2, 0], [7, 0], [0, 1], [1, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [9, 1], [2, 2], [7, 2]];
/** the glider turned to travel down-left, up-right and up-left */
export const S9_GLIDER_DL: Cell[] = PATTERNS.glider.map(([x, y]) => [2 - x, y]);
export const S9_GLIDER_UR: Cell[] = PATTERNS.glider.map(([x, y]) => [x, 2 - y]);
export const S9_GLIDER_UL: Cell[] = PATTERNS.glider.map(([x, y]) => [2 - x, 2 - y]);
/** eater 1 (fishhook) */
export const S9_EATER: Cell[] = [[0, 0], [1, 0], [0, 1], [2, 1], [2, 2], [2, 3], [3, 3]];

/** a closed ring of always-dead cells one cell outside the rectangle x0…x1, y0…y1 */
export function s9Box(w: number, h: number, x0: number, y0: number, x1: number, y1: number): Uint8Array {
  const b = new Uint8Array(w * h);
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    if (x < 0 || y < 0 || x >= w || y >= h) continue;
    if (x === x0 - 1 || x === x1 + 1 || y === y0 - 1 || y === y1 + 1) b[y * w + x] = 1;
  }
  return b;
}
/** a column of always-dead cells at x, open on rows gap0…gap1 */
export function s9Wall(w: number, h: number, x: number, gap0: number, gap1: number): Uint8Array {
  const b = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) if (y < gap0 || y > gap1) b[y * w + x] = 1;
  return b;
}

/** the four-glider "emitter" of the antennas experiment, all leaving the centre of a 40 × 40 board */
export const s9FourGliders = (w: number, h: number) => {
  const cx = Math.floor(w / 2), cy = Math.floor(h / 2);
  return place(place(place(place(makeGrid(w, h), PATTERNS.glider, cx + 3, cy + 3), S9_GLIDER_DL, cx - 6, cy + 3), S9_GLIDER_UR, cx + 3, cy - 6), S9_GLIDER_UL, cx - 6, cy - 6);
};
export const s9OneGlider = (w: number, h: number) => place(makeGrid(w, h), PATTERNS.glider, Math.floor(w / 2) + 3, Math.floor(h / 2) + 3);

/** the lightweight spaceship turned to travel right (+x) */
export const S9_LWSS_R: Cell[] = S9_LWSS.map(([x, y]) => [4 - x, y]);
/** mirror a grid left to right */
export const s9Mirror = (g: LifeGrid): LifeGrid => { const m = makeGrid(g.w, g.h); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) m.cells[y * g.w + (g.w - 1 - x)] = g.cells[y * g.w + x]; return m; };
const threeShips = (w: number, h: number) => place(place(place(makeGrid(w, h), S9_LWSS_R, 1, 1), S9_LWSS_R, 1, 9), S9_LWSS_R, 1, 17);
const fourBlocks = (w: number, h: number) => [4, 7, 18, 25].reduce((g, x) => place(g, PATTERNS.block, x, 6), makeGrid(w, h));
const twoOscillators = (w: number, h: number) => place(place(makeGrid(w, h), PATTERNS.blinker, 3, 7), S9_PENTADECATHLON, 10, 6);
const rpentoCentre = (w: number, h: number) => place(makeGrid(w, h), PATTERNS.rpentomino, 19, 19);

export const PRESETS_SPECTRAL: LifePreset[] = [
  {
    id: 'spectral-atlas', key: 'spectral/atlas', title: 'One board, two binnings',
    question: 'If the same cells are grouped into 2 × 2 or 4 × 4 blocks, does the number of occupied groups tell you how many cells are live?',
    expect: 'Both boards show one run. At generation 0 the 2 × 2 grouping counts 111 occupied groups and the 4 × 4 grouping 56, while the live count (138) is the same on both. A grouping changes how many "bands" are counted, never the cells.',
    breaks: 'Band conventions divide one continuous wavelength axis into named ranges; Life groups divide a grid of on/off cells. Neither grouping here says anything about radiation or about which band convention is right.',
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'atlas-bins',
    start: (w, h, s) => seededGrid(w, h, s, 0.12),
    compare: { labels: ['2 × 2 groups', '4 × 4 groups'], sameRun: true, groups: [2, 4] },
  },
  {
    id: 'spectral-lab', key: 'spectral/lab', title: 'Speed set by the rule',
    question: 'Do moving Life patterns travel at a speed fixed by the rule, the way a wave’s speed is fixed by its medium?',
    expect: 'After 20 generations the glider has moved 5 cells right and 5 down (one diagonal step every 4 generations) and the lightweight spaceship 10 cells left (2 cells every 4 generations). Both keep their shape: 14 live cells at every 4th generation.',
    breaks: 'A wave’s speed comes from the medium’s properties and every frequency shares it in a non-dispersive medium. A Life pattern’s speed comes from its own shape under one rule; there is no medium, no frequency and no superposition.',
    presentation: 'board', w: 40, h: 24, boundary: 'dead', rule: CONWAY, seed: 'lab-speeds',
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 2, 2), S9_LWSS, 30, 15),
    regions: [{ label: 'Left half (glider)', rect: { x0: 0, y0: 0, x1: 19, y1: 11 } }, { label: 'Right half (spaceship)', rect: { x0: 20, y0: 0, x1: 39, y1: 23 } }],
  },
  {
    id: 'spectral-fields', key: 'spectral/fields', title: 'A count at every point',
    question: 'Every cell has a neighbour count, live or not. Can you use that count to paint the next generation inside the square?',
    expect: 'Each cell’s next state depends only on how many of its 8 neighbours are live. Inside the square the R-pentomino’s 5 cells become 6 after one generation: three in the top row, one in the middle row and two in the bottom row.',
    breaks: 'A physical field has a value and direction at every point and obeys equations such as Coulomb’s law or the wave equation. A neighbour count is a whole number from 0 to 8 that only decides on/off; it has no units and no direction.',
    presentation: 'predict', w: 20, h: 20, boundary: 'dead', rule: CONWAY, seed: 'fields-count',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.rpentomino, 8, 8),
    mask: { x0: 7, y0: 7, x1: 11, y1: 11 },
  },
  {
    id: 'spectral-compare', key: 'spectral/compare', title: 'Two curves on one axis',
    question: 'Board B starts with the mirror image of board A. Will their live-count curves differ?',
    expect: 'The two live-count curves lie exactly on top of each other for all 200 generations: the rule treats left and right alike, so a mirrored start gives a mirrored run.',
    breaks: 'Overlaying two spectra compares measurements of different sources on one physical axis. Here the two curves are counts of one invented rule; matching curves show a symmetry of the rule, not agreement between data sets.',
    presentation: 'compare', w: 40, h: 40, boundary: 'dead', rule: CONWAY, seed: 'compare-mirror', curve: true,
    start: rpentoCentre,
    compare: { labels: ['Board A', 'Board B: mirror image'], second: (w, h) => s9Mirror(rpentoCentre(w, h)) },
  },
  {
    id: 'spectral-antennas', key: 'spectral/antennas', title: 'Four beams from one point',
    question: 'Four gliders leave the centre in four diagonal directions. Does each quadrant receive exactly one?',
    expect: 'After 40 generations each quadrant holds exactly 5 live cells (one glider), 20 in all. At the dead edges the gliders become 4-cell blocks: by generation 60 each quadrant holds 4.',
    breaks: 'An antenna radiates a continuous field whose strength varies smoothly with direction (its pattern). These gliders are four separate objects; between their four directions there is nothing at all, and nothing falls off with distance.',
    presentation: 'board', w: 40, h: 40, boundary: 'dead', rule: CONWAY, seed: 'antenna-beams',
    start: s9FourGliders,
    regions: [{ label: 'Lower right', rect: { x0: 20, y0: 20, x1: 39, y1: 39 } }, { label: 'Lower left', rect: { x0: 0, y0: 20, x1: 19, y1: 39 } }, { label: 'Upper right', rect: { x0: 20, y0: 0, x1: 39, y1: 19 } }, { label: 'Upper left', rect: { x0: 0, y0: 0, x1: 19, y1: 19 } }],
  },
  {
    id: 'spectral-rf', key: 'spectral/rf', title: 'Two receivers, one signal',
    question: 'One spaceship crosses the board. What do two receivers, each watching its own window, see and when?',
    expect: 'Window A sees the spaceship until generation 28, then nothing; window B sees nothing until generation 37. In between, neither window sees anything, yet the spaceship is still there: 9 live cells at every 4th generation.',
    breaks: 'A radio receiver picks up a continuous signal that spreads out and weakens with distance. The spaceship is one compact object that is either inside a window or not; nothing is transmitted, attenuated or tuned.',
    presentation: 'compare', w: 40, h: 16, boundary: 'dead', rule: CONWAY, seed: 'rf-windows',
    start: (w, h) => place(makeGrid(w, h), S9_LWSS_R, 1, 6),
    compare: { labels: ['Receiver A', 'Receiver B'], windows: [{ x0: 0, y0: 0, x1: 15, y1: 15 }, { x0: 24, y0: 0, x1: 39, y1: 15 }] },
  },
  {
    id: 'spectral-room', key: 'spectral/room', title: 'Walls that absorb or wrap',
    question: 'What happens to a glider at a dead edge, and what if the edges wrap round?',
    expect: 'On board A (dead edges) the glider reaches the edge and becomes a 4-cell block by generation 60. On board B the edges wrap, so the glider comes back: at generation 96 board B is exactly its starting board again.',
    breaks: 'Radio waves in a room reflect off walls with a strength set by the wall material, and reflections add to the direct path. A Life edge either kills cells or wraps them to the far side; nothing reflects and nothing adds.',
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'room-edges',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 10, 10),
    compare: { labels: ['Dead edges', 'Wrapped edges'], boundaryB: 'torus' },
  },
  {
    id: 'spectral-modulation', key: 'spectral/modulation', title: 'Two rhythms on one board',
    question: 'A blinker repeats every 2 generations and a pentadecathlon every 15. When does the whole board first repeat?',
    expect: 'The blinker alone repeats every 2 generations and the pentadecathlon alone every 15; the whole board first repeats at generation 30, the least common multiple of the two.',
    breaks: 'Modulation multiplies a carrier by a message so that one signal carries the other. These two oscillators never interact or combine; the board’s period is just the arithmetic of two separate periods.',
    presentation: 'board', w: 24, h: 16, boundary: 'dead', rule: CONWAY, seed: 'two-rhythms', curve: true,
    start: twoOscillators,
  },
  {
    id: 'spectral-acoustics', key: 'spectral/acoustics', title: 'A speed limit without sound',
    question: 'No change can spread faster than one cell per generation. How fast does a growing pattern actually spread?',
    expect: 'The R-pentomino’s rightmost cell starts at x = 21. The first live cell at x ≥ 22 appears at generation 5, but the first at x ≥ 26 only at generation 50, far slower than the limit of one cell per generation.',
    breaks: 'Sound travels at a speed set by the medium and its level falls with distance. Life’s limit is a property of an 8-neighbour rule; there is no pressure, no medium and no loudness.',
    presentation: 'board', w: 41, h: 41, boundary: 'dead', rule: CONWAY, seed: 'light-cone', curve: true,
    start: rpentoCentre,
    regions: [{ label: 'Strip x ≥ 26', rect: { x0: 26, y0: 0, x1: 40, y1: 40 } }],
  },
  {
    id: 'spectral-audio', key: 'spectral/audio', title: 'Sampled at its own period',
    question: 'If you look at the board only every 15th generation, which oscillator still seems to move?',
    expect: 'Board B shows only every 15th generation. The pentadecathlon, which changes at every generation, then looks frozen (generations 0, 15 and 30 match in its area), while the blinker still flips at each shown frame.',
    breaks: 'Aliasing in audio is about sampling a continuous signal too slowly, so a high frequency shows up as a lower one. Here a display skips whole generations of a step-by-step rule; there is no continuous signal and no frequency.',
    presentation: 'compare', w: 24, h: 16, boundary: 'dead', rule: CONWAY, seed: 'sampled',
    start: twoOscillators,
    compare: { labels: ['Every generation', 'Every 15th generation'], sampleEvery: 15 },
  },
  {
    id: 'spectral-roomacoustics', key: 'spectral/roomacoustics', title: 'Growth in a closed box',
    question: 'Does a closed wall change how far an R-pentomino can grow?',
    expect: 'Inside the closed box (board A) the R-pentomino peaks at 35 live cells and settles to 4 by generation 100, never crossing the wall. On the open board B it grows to 160 live cells at most within 300 generations and is still changing at generation 300.',
    breaks: 'Sound in a room reflects from walls and builds standing waves (room modes) at frequencies set by the room’s size. A Life wall only blocks cells; nothing reflects, resonates or decays like reverberation.',
    presentation: 'compare', w: 40, h: 40, boundary: 'dead', rule: CONWAY, seed: 'closed-box', curve: true,
    start: rpentoCentre,
    compare: { labels: ['Closed box', 'Open board'], blocked: [(w, h) => s9Box(w, h, 14, 14, 26, 26), null] },
  },
  {
    id: 'spectral-optics', key: 'spectral/optics', title: 'No lens, only an eater',
    question: 'Can a fixed object in a glider’s path bend its course, the way a lens bends a ray?',
    expect: 'On board A the glider meets the eater and vanishes: by generation 40 only the eater’s 7 cells remain, unchanged. On board B, with no eater, the 5-cell glider is still travelling at generation 40.',
    breaks: 'A lens refracts light continuously, changing a ray’s direction by an amount set by the refractive index and the surface. In Life a still object can only absorb a glider or be wrecked by it; nothing bends.',
    presentation: 'compare', w: 24, h: 24, boundary: 'dead', rule: CONWAY, seed: 'eater',
    start: (w, h) => place(place(makeGrid(w, h), PATTERNS.glider, 1, 1), S9_EATER, 8, 8),
    compare: { labels: ['Eater in the path', 'Open path'], second: (w, h) => place(makeGrid(w, h), PATTERNS.glider, 1, 1) },
  },
  {
    id: 'spectral-waveoptics', key: 'spectral/waveoptics', title: 'A gap, not a slit',
    question: 'A spaceship meets a wall with a gap. Does a narrower gap spread it out the way a narrow slit spreads light?',
    expect: 'With a 6-cell gap (board A) the spaceship passes untouched: at generation 48 the board is identical to a run with no wall. With a 4-cell gap (board B) it is wrecked: only a 4-cell block remains beyond the wall, unchanged from generation 48 on.',
    breaks: 'Light through a narrow slit diffracts: the narrower the slit, the wider the spread, with dark and bright fringes. A Life pattern either fits through a gap or breaks up; there are no fringes and no spreading.',
    presentation: 'compare', w: 60, h: 24, boundary: 'dead', rule: CONWAY, seed: 'gap',
    start: (w, h) => place(makeGrid(w, h), S9_LWSS_R, 2, 10),
    compare: { labels: ['6-cell gap', '4-cell gap'], blocked: [(w, h) => s9Wall(w, h, 18, 9, 14), (w, h) => s9Wall(w, h, 18, 10, 13)] },
  },
  {
    id: 'spectral-polarisation', key: 'spectral/polarisation', title: 'Only two orientations',
    question: 'Stack a blinker’s generations: how many orientations does it ever take?',
    expect: 'The blinker lies horizontal on even generations and vertical on odd ones, and every even generation is identical. Cut the stack anywhere and you find one of just two orientations.',
    breaks: 'A polarisation direction can take any angle, rotate smoothly and be split into components. The blinker has exactly two states and nothing in between; nothing about light or crystals follows from it.',
    presentation: 'stack', w: 12, h: 12, boundary: 'dead', rule: CONWAY, seed: 'orientations',
    start: (w, h) => place(makeGrid(w, h), PATTERNS.blinker, 4, 5),
  },
  {
    id: 'spectral-spectroscopy', key: 'spectral/spectroscopy', title: 'Settling into a few periods',
    question: 'A random board churns for a while. Which repeat periods are left when it settles?',
    expect: 'This start settles: from generation 120 on, the board repeats every 2 generations, so only still lifes (period 1) and period-2 oscillators remain, with 53 live cells at generation 600.',
    breaks: 'Spectral lines come from the energy levels of atoms and molecules and are measured in wavelength. The few periods left on a Life board come from which small patterns survive the rule; they are not levels and emit nothing.',
    presentation: 'board', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'spec', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.3),
  },
  {
    id: 'spectral-thermal', key: 'spectral/thermal', title: 'Sparse and dense starts',
    question: 'Does a sparse random start last as long as a dense one?',
    expect: 'Board A (5 % of cells live) is empty by generation 10. Board B (35 % live, same random draws) still has 38 live cells at generation 200.',
    breaks: 'Temperature is the mean energy of moving particles, and a black body radiates according to Planck’s law. The fraction of live cells is not a temperature, and nothing on this board radiates or cools.',
    presentation: 'compare', w: 32, h: 32, boundary: 'dead', rule: CONWAY, seed: 'thermal', curve: true,
    start: (w, h, s) => seededGrid(w, h, s, 0.05),
    compare: { labels: ['5 % live', '35 % live'], second: (w, h, s) => seededGrid(w, h, s, 0.35) },
  },
  {
    id: 'spectral-telescopes', key: 'spectral/telescopes', title: 'Resolving two blocks',
    question: 'Seen through a coarse sensor (one pixel per 4 × 4 cells), can you still tell that there are four separate blocks?',
    expect: 'The 16 live cells of four still blocks light only 4 coarse pixels. The close pair (one empty column apart) lights two touching pixels and looks like one object; the distant pair lights two pixels with a dark pixel between them.',
    breaks: 'A telescope’s resolution is set by diffraction at its aperture (the Airy pattern) and depends on wavelength. Here the blur is a fixed pixel grid applied to on/off cells; there is no light, no aperture and no wavelength.',
    presentation: 'compare', w: 32, h: 16, boundary: 'dead', rule: CONWAY, seed: 'resolve',
    start: fourBlocks,
    compare: { labels: ['Every cell', 'Coarse sensor (4 × 4)'], sameRun: true, subsampleB: 4 },
  },
  {
    id: 'spectral-camera', key: 'spectral/camera', title: 'A stop with one opening',
    question: 'Three spaceships fly at a wall with one opening. How many get through?',
    expect: 'One. Without a wall all three pass: 27 live cells are behind it at generation 60. With the wall only the middle ship finds the opening: 9 live cells, one whole spaceship, are behind it. The other two leave 9 live cells in front.',
    breaks: 'A camera’s stop lets through a cone of light and sets the blur and the brightness of the picture. Here a ship either fits the opening or breaks on the wall; there is no lens, no focus and no brightness.',
    presentation: 'compare', w: 48, h: 24, boundary: 'dead', rule: CONWAY, seed: 'camera-stop', curve: true,
    start: threeShips,
    compare: { labels: ['No wall', 'Wall with one opening'], blocked: [null, (w, h) => s9Wall(w, h, 24, 7, 15)] },
    regions: [{ label: 'Behind the wall (x ≥ 25)', rect: { x0: 25, y0: 0, x1: 47, y1: 23 } }],
  },
  {
    id: 'spectral-atmosphere', key: 'spectral/atmosphere', title: 'Ships through a haze',
    question: 'Three spaceships cross a band of scattered random cells. How many reach the far side?',
    expect: 'On board A, with a clear path, all three spaceships cross: 27 live cells are in the far region (x ≥ 30) at generation 60. On board B a sparse random band (10 % of its cells) stops them: only 4 live cells are in the far region at generation 60, while the board grows to 101 live cells.',
    breaks: 'Air scatters sunlight more strongly at short wavelengths (Rayleigh’s λ⁻⁴ law) and extinction grows with the path length. Here a random band either wrecks a spaceship or not; there is no wavelength, no scattering law and no air.',
    presentation: 'compare', w: 48, h: 24, boundary: 'dead', rule: CONWAY, seed: 'haze', curve: true,
    start: threeShips,
    compare: { labels: ['Clear path', 'Through a haze'], second: (w, h) => { const g = threeShips(w, h), hz = seededGrid(w, h, seedFromString('haze-4'), 0.1, { x0: 18, y0: 0, x1: 23, y1: h - 1 }); for (let i = 0; i < g.cells.length; i++) g.cells[i] |= hz.cells[i]; return g; } },
    regions: [{ label: 'Far region (x ≥ 30)', rect: { x0: 30, y0: 0, x1: 47, y1: 23 } }],
  },
];
