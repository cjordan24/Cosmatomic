/**
 * Which living model opens which primary tab (Phase 36). Every tab differs in automaton, shape and behaviour, not only in
 * colour. Words on the page live in `copy`; everything else is data for `rendering/automata`.
 *
 *   home          Conway on a sphere                      atomic       crystal growing from a nucleus (6 neighbours)
 *   spectral      Conway on a travelling wave             cosmic       a colony confined to two spiral arms (26)
 *   meteorology   four Conway sheets, one above another   biologic     a slow, rounded colony (26)
 *   time          Conway history wound into a spiral      engineering  mirrored structures that assemble (18)
 *   dimensions    Conway on a flat torus turning in 4D    perception   firing and resting cells in a folded shell (18)
 *   traditions    twelve-fold Conway on a dome
 *
 * These are pattern experiments. None of them models an atom, a galaxy, a cell, the weather or a mind.
 */
import type { EnvironmentId } from '@/shared/environments';
import type { AutomatonPreset } from '@/rendering/automata/look';
import type { VolumetricSim } from '@/core/simulation/colony';

export type HeroTab = 'home' | 'atomic' | 'cosmic' | 'spectral' | 'biologic' | 'engineering' | 'meteorology' | EnvironmentId;
export interface HeroPreset extends AutomatonPreset { /** what the model is, for the caption and for screen readers */ about: string; /** smaller volume for phones and small machines */ low?: Partial<Pick<VolumetricSim, 'nx' | 'ny' | 'nz'>> }
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const HERO_PRESETS: Record<HeroTab, HeroPreset> = {
  home: {
    about: 'Conway’s Game of Life wrapped around a sphere',
    sim: { mode: 'conway', w: 112, h: 46, boundary: 'cylinder', seed: { kind: 'soup', density: 0.3 }, warmup: 24 },
    surface: { kind: 'sphere', radius: 4.3, cap: 74 }, rate: 5, seed: 1977, reach: 4.6, drift: 0.12,
    look: { cell: 'tile', fill: 0.86, roughness: 0.35, metalness: 0.2, glow: 0.42, colourBy: 'age', palette: ['#ffffff', '#7df9ff', '#3aa8ff', '#5b4bd6'], ghost: 0.3, light: { key: '#ffffff', fill: '#b18cff', ambient: 0.5, keyFrom: [6, 7, 8] } },
    camera: { az: 0.5, el: 0.32, dist: 15, min: 7, max: 24 },
  },
  atomic: {
    about: 'A crystal lattice growing outward from one nucleus',
    sim: { mode: 'volumetric', nx: 25, ny: 25, nz: 25, boundary: 'dead', shape: 'ball', rule: { neighbourhood: 'faces', birth: [1, 3], survive: range(0, 6), states: 2 }, seed: { kind: 'mirror', radius: 1, density: 0.5 }, warmup: 6, lifetime: 17 },
    surface: { kind: 'lattice', size: 8.6 }, rate: 1.5, seed: 6, reach: 4.7, drift: 0.16,
    look: { cell: 'octahedron', fill: 0.92, roughness: 0.18, metalness: 0.45, glow: 0.2, colourBy: 'parity', palette: ['#7df9ff', '#2f7dff'], light: { key: '#e8feff', fill: '#3aa8ff', ambient: 0.4, keyFrom: [5, 9, 6] } },
    camera: { az: 0.6, el: 0.42, dist: 15, min: 6, max: 24 }, low: { nx: 21, ny: 21, nz: 21 },
  },
  cosmic: {
    about: 'A colony living only in two spiral arms and a central bulge',
    sim: { mode: 'volumetric', nx: 60, ny: 9, nz: 60, boundary: 'dead', shape: 'galaxy', rule: { neighbourhood: 'moore', birth: [4, 5], survive: [3, 4, 5], states: 4 }, seed: { kind: 'everywhere', density: 0.25 }, warmup: 16 },
    surface: { kind: 'lattice', size: 12.5 }, rate: 3.5, seed: 31, reach: 6.2, drift: 0.09,
    look: { cell: 'sphere', fill: 0.62, roughness: 0.5, metalness: 0, glow: 0.95, colourBy: 'radius', palette: ['#fff1cf', '#f5c76b', '#b18cff', '#5a6cff'], light: { key: '#fff1cf', fill: '#b18cff', ambient: 0.5, keyFrom: [0, 6, 0] } },
    camera: { az: 0.3, el: 0.62, dist: 16, min: 6, max: 26 }, low: { nx: 46, nz: 46 },
  },
  spectral: {
    about: 'Conway’s Game of Life riding a wave that shortens from red to violet',
    sim: { mode: 'conway', w: 104, h: 34, boundary: 'dead', seed: { kind: 'soup', density: 0.32 }, warmup: 14 },
    surface: { kind: 'wave', length: 13.5, height: 1.5 }, rate: 6, seed: 550, reach: 7.7, drift: 0,
    look: { cell: 'box', fill: 0.82, roughness: 0.4, metalness: 0.1, glow: 0.6, colourBy: 'across', palette: ['#ff4d4d', '#ff9a3d', '#ffe45c', '#5cf27a', '#3ac8ff', '#5c6bff', '#b04dff'], ghost: 0.35, light: { key: '#ffffff', fill: '#f5c76b', ambient: 0.6, keyFrom: [2, 9, 6] } },
    camera: { az: -0.42, el: 0.5, dist: 16, min: 7, max: 24 },
  },
  biologic: {
    about: 'A rounded colony that divides, crowds and thins',
    sim: { mode: 'volumetric', nx: 26, ny: 26, nz: 26, boundary: 'dead', shape: 'ball', rule: { neighbourhood: 'moore', birth: [6, 7], survive: [5, 6, 7], states: 2 }, seed: { kind: 'ball', radius: 6, density: 0.45 }, warmup: 30, lifetime: 260 },
    surface: { kind: 'lattice', size: 9 }, rate: 2.6, seed: 1, reach: 4.6, drift: 0.13,
    look: { cell: 'sphere', fill: 1.22, roughness: 0.28, metalness: 0, glow: 0.16, colourBy: 'age', palette: ['#eafff2', '#5cf2a6', '#1fae7a', '#0d6b63'], light: { key: '#f3fff2', fill: '#2ee6c0', ambient: 0.55, keyFrom: [6, 8, 5] } },
    camera: { az: 0.2, el: 0.25, dist: 15, min: 6, max: 24 }, low: { nx: 21, ny: 21, nz: 21 },
  },
  engineering: {
    about: 'Mirrored structures assembling themselves block by block',
    sim: { mode: 'volumetric', nx: 24, ny: 24, nz: 24, boundary: 'dead', shape: 'box', rule: { neighbourhood: 'edges', birth: [4], survive: [3, 4, 5], states: 6 }, seed: { kind: 'mirror', radius: 3, density: 0.4 }, warmup: 40, lifetime: 130, maxFill: 0.075 },
    surface: { kind: 'lattice', size: 8 }, rate: 3, seed: 1, reach: 5.4, drift: 0.14,
    look: { cell: 'box', fill: 0.9, roughness: 0.45, metalness: 0.55, glow: 0.14, colourBy: 'age', palette: ['#fff0e6', '#ff8a65', '#c9532f', '#4a2a2a'], light: { key: '#fff3e8', fill: '#ff8a65', ambient: 0.5, keyFrom: [7, 9, 4] } },
    camera: { az: 0.72, el: 0.46, dist: 16.5, min: 7, max: 26 }, low: { nx: 20, ny: 20, nz: 20 },
  },
  meteorology: {
    about: 'Four Game of Life boards stacked like layers of air',
    sim: { mode: 'conway', w: 44, h: 44, layers: 4, boundary: 'dead', seed: { kind: 'soup', density: 0.28 }, warmup: 20 },
    surface: { kind: 'layers', size: 9.2, gap: 2.1 }, rate: 4, seed: 86, reach: 6.7, drift: 0.07,
    look: { cell: 'hex', fill: 0.95, roughness: 0.6, metalness: 0, glow: 0.3, colourBy: 'layer', palette: ['#3f7dff', '#82b1ff', '#c3dcff', '#ffffff'], ghost: 0.22, light: { key: '#ffffff', fill: '#82b1ff', ambient: 0.7, keyFrom: [5, 10, 3] } },
    camera: { az: 0.55, el: 0.2, dist: 15.5, min: 7, max: 24 },
  },
  time: {
    about: 'Every past generation of one Game of Life board, wound into a spiral',
    sim: { mode: 'conway', w: 18, h: 14, history: 84, boundary: 'dead', seed: { kind: 'soup', density: 0.36 }, warmup: 90 },
    surface: { kind: 'helix', inner: 1.5, turns: 2, pitch: 3.6 }, rate: 4, seed: 12, reach: 5.1, drift: 0.05,
    look: { cell: 'box', fill: 0.8, roughness: 0.35, metalness: 0.15, glow: 0.4, colourBy: 'slice', palette: ['#fdffe0', '#d4e157', '#7c9a2e', '#2f4a3a'], light: { key: '#fdffe8', fill: '#d4e157', ambient: 0.5, keyFrom: [5, 8, 7] } },
    camera: { az: 0.9, el: 0.36, dist: 17, min: 7, max: 26 },
  },
  dimensions: {
    about: 'Conway’s Game of Life on a flat torus, turning through a fourth dimension',
    sim: { mode: 'conway', w: 72, h: 72, boundary: 'torus', seed: { kind: 'soup', density: 0.3 }, warmup: 24 },
    surface: { kind: 'clifford', size: 9.6, eye: 1.45, speed: 0.22 }, rate: 5, seed: 4, reach: 5, drift: 0.08,
    look: { cell: 'tile', fill: 0.8, roughness: 0.25, metalness: 0.35, glow: 0.4, colourBy: 'age', palette: ['#ffffff', '#ea80fc', '#a04dff', '#3d49c9'], ghost: 0.28, light: { key: '#ffe9ff', fill: '#6f7dff', ambient: 0.5, keyFrom: [6, 6, 8] } },
    camera: { az: 0.35, el: 0.5, dist: 15.5, min: 6, max: 24 },
  },
  perception: {
    about: 'A folded shell of linked cells that fire, rest and fire again',
    sim: { mode: 'volumetric', nx: 28, ny: 24, nz: 34, boundary: 'dead', shape: 'cortex', rule: { neighbourhood: 'edges', birth: [2], survive: [], states: 5 }, seed: { kind: 'everywhere', density: 0.06 }, warmup: 24 },
    surface: { kind: 'lattice', size: 10.4 }, rate: 3.5, seed: 7, reach: 5.2, drift: 0.12,
    look: { cell: 'sphere', fill: 0.55, roughness: 0.4, metalness: 0, glow: 0.7, colourBy: 'age', palette: ['#fff3ea', '#ff8a80', '#b0457a', '#3b2a6b'], links: 0.4, light: { key: '#fff1ec', fill: '#ff8a80', ambient: 0.5, keyFrom: [5, 8, 6] } },
    camera: { az: 1.15, el: 0.3, dist: 15.5, min: 6, max: 24 }, low: { nx: 22, ny: 20, nz: 27 },
  },
  traditions: {
    about: 'One motif repeated twelve times around a dome; Conway’s rule keeps the symmetry',
    sim: { mode: 'conway', w: 120, h: 40, boundary: 'cylinder', seed: { kind: 'motif', fold: 12, density: 0.36 }, warmup: 6, lifetime: 70 },
    surface: { kind: 'dome', inner: 0.66, rise: 2.4 }, rate: 3, seed: 24, reach: 5.6, drift: 0.06,
    look: { cell: 'tile', fill: 0.9, roughness: 0.3, metalness: 0.7, glow: 0.22, colourBy: 'radius', palette: ['#fff0cf', '#e2b86b', '#c98a4b', '#8a3f2f'], ghost: 0.3, light: { key: '#fff0d2', fill: '#d2b48c', ambient: 0.6, keyFrom: [4, 9, 5] } },
    camera: { az: 0, el: 0.95, dist: 15, min: 6, max: 24 },
  },
};
