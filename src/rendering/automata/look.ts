/** How a colony is drawn (Phase 36): plain data, plus the colour of a site. Shared by the 3D scene and the flat drawing. */
import type { Colony, SimSpec } from '@/core/simulation/colony';
import type { OrbitLimits } from './orbit';
import type { Surface } from './embed';

export type CellShape = 'box' | 'tile' | 'sphere' | 'octahedron' | 'hex' | 'dodecahedron';
export interface Look {
  cell: CellShape;
  /** cell size as a share of its site */
  fill: number;
  roughness: number; metalness: number;
  /** share of a cell's own colour that it gives off as light */
  glow: number;
  /** what chooses a colour from the palette: time alive, or place */
  colourBy: 'age' | 'across' | 'layer' | 'parity' | 'radius' | 'slice';
  /** hex colours, first = newborn / start */
  palette: string[];
  /** faint dots on every site, so the surface is legible where nothing is alive (0 = none) */
  ghost?: number;
  /** thin lines between neighbouring live cells (volumes only) */
  links?: number;
  light: { key: string; fill: string; ambient: number; keyFrom: [number, number, number] };
}
export interface AutomatonPreset {
  sim: SimSpec; surface: Surface; look: Look;
  /** generations per second */
  rate: number;
  camera: OrbitLimits;
  /** half the width of the model, so that a narrow screen can step back far enough to show all of it */
  reach: number;
  /** slow turn in radians per second when nobody is touching the model */
  drift: number;
  seed: number;
}

export type RGB = [number, number, number];
export const hexToRgb = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export function ramp(stops: RGB[], f: number, out: RGB): RGB {
  const x = Math.min(1, Math.max(0, f)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x)), t = x - i;
  for (let c = 0; c < 3; c++) out[c] = stops[i][c] + (stops[i + 1][c] - stops[i][c]) * t;
  return out;
}

/** size of a site relative to a full cell: live 1, fading states smaller, dead 0 */
export const siteScale = (state: number, states: number): number => (state === 1 ? 1 : state === 0 ? 0 : 0.72 * (1 - (state - 1) / states));

/** palette position 0…1 of site i */
export function colourPosition(i: number, colony: Colony, sim: SimSpec, by: Look['colourBy']): number {
  if (sim.mode === 'conway') {
    const size = sim.w * sim.h, x = (i % size) % sim.w, y = Math.floor((i % size) / sim.w);
    if (by === 'across') return x / (sim.w - 1);
    if (by === 'radius') return y / (sim.h - 1);
    if (by === 'layer') return (sim.layers ?? 1) > 1 ? Math.floor(i / size) / ((sim.layers ?? 1) - 1) : 0;
    if (by === 'slice') { const K = sim.history ?? 1; return ((colony.head - Math.floor(i / size) + K) % K) / K; }
  } else {
    const x = i % sim.nx, y = Math.floor(i / sim.nx) % sim.ny, z = Math.floor(i / (sim.nx * sim.ny));
    if (by === 'parity') return (x + y + z) % 2;
    if (by === 'radius') return Math.min(1, Math.hypot((x / (sim.nx - 1) - 0.5) * 2, (y / Math.max(1, sim.ny - 1) - 0.5) * (sim.ny / sim.nx) * 2, (z / (sim.nz - 1) - 0.5) * 2));
  }
  // by age; fading cells carry on along the palette
  const s = colony.state[i];
  if (s === 0) return 1;
  return s > 1 ? 0.6 + 0.4 * Math.min(1, (s - 1) / 4) : 1 - Math.exp(-(colony.age[i] - 1) / 7);
}

/** the cells to draw for one generation: which sites, their size before and after, and their colour */
export class Drawn {
  count = 0;
  readonly site: Uint32Array;
  /** pairs: size one generation ago, size now */
  readonly grow: Float32Array;
  readonly colour: Float32Array;
  private readonly stops: RGB[];
  constructor(private readonly colony: Colony, private readonly preset: AutomatonPreset, /** linear light for the graphics card; false = sRGB for a 2D canvas */ private readonly linear = false) {
    this.site = new Uint32Array(colony.sites); this.grow = new Float32Array(colony.sites * 2); this.colour = new Float32Array(colony.sites * 3);
    this.stops = preset.look.palette.map(hexToRgb);
  }
  collect(): this {
    const { colony: c, preset: { sim, look } } = this, states = sim.mode === 'volumetric' ? sim.rule.states : 2, col: RGB = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < c.sites; i++) {
      const a = c.prev[i], b = c.state[i];
      if (!a && !b) continue;
      ramp(this.stops, colourPosition(i, c, sim, look.colourBy), col);
      if (this.linear) for (let k = 0; k < 3; k++) col[k] = toLinear(col[k]);
      this.site[n] = i; this.grow[2 * n] = siteScale(a, states); this.grow[2 * n + 1] = siteScale(b, states); this.colour.set(col, 3 * n); n++;
    }
    this.count = n;
    return this;
  }
}
