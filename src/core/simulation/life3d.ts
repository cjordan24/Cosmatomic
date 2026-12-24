/**
 * Volumetric cellular automata (Phase 36). Pure and deterministic; the three-dimensional sibling of `life.ts`.
 *
 * Conway's B3/S23 is a rule for the eight neighbours of a flat square grid. It says nothing about a cube with 6, 18 or
 * 26 neighbours, so a volume always names its own neighbourhood and its own birth and survival counts.
 *
 * `states` = 2 is plain alive / dead. With more states ("Generations" rules) a cell that fails to survive fades through
 * states 2 … states−1 before it is dead: a fading cell is not counted as a live neighbour and blocks a birth on its site.
 * Every cell is updated at the same moment from the previous generation.
 */
export type Neighbourhood = 'faces' | 'edges' | 'moore';
export interface Rule3D { neighbourhood: Neighbourhood; birth: number[]; survive: number[]; states: number }
export type Boundary3D = 'dead' | 'torus';
/** `mask` (optional, one byte per site): 1 = the site exists, 0 = it is outside the shape and always dead */
export interface VolumeSpec { nx: number; ny: number; nz: number; boundary: Boundary3D; mask?: Uint8Array }

export const neighbourOffsets = (n: Neighbourhood): [number, number, number][] => {
  const max = n === 'faces' ? 1 : n === 'edges' ? 2 : 3, out: [number, number, number][] = [];
  for (let z = -1; z <= 1; z++) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
    const d = Math.abs(x) + Math.abs(y) + Math.abs(z);
    if (d > 0 && d <= max) out.push([x, y, z]);
  }
  return out;
};

export const siteIndex = (v: VolumeSpec, x: number, y: number, z: number) => (z * v.ny + y) * v.nx + x;

/** neighbour sites of every site, `k` per site, −1 where there is none (outside the box or the mask) */
export interface Topology { sites: number; k: number; table: Int32Array; mask?: Uint8Array }
export function makeTopology(v: VolumeSpec, n: Neighbourhood): Topology {
  const off = neighbourOffsets(n), k = off.length, sites = v.nx * v.ny * v.nz, table = new Int32Array(sites * k).fill(-1);
  const wrap = (a: number, m: number) => ((a % m) + m) % m;
  for (let z = 0, i = 0; z < v.nz; z++) for (let y = 0; y < v.ny; y++) for (let x = 0; x < v.nx; x++, i++) {
    if (v.mask && !v.mask[i]) continue;
    for (let j = 0; j < k; j++) {
      let a = x + off[j][0], b = y + off[j][1], c = z + off[j][2];
      if (v.boundary === 'torus') { a = wrap(a, v.nx); b = wrap(b, v.ny); c = wrap(c, v.nz); }
      else if (a < 0 || b < 0 || c < 0 || a >= v.nx || b >= v.ny || c >= v.nz) continue;
      const q = siteIndex(v, a, b, c);
      if (!v.mask || v.mask[q]) table[i * k + j] = q;
    }
  }
  return { sites, k, table, mask: v.mask };
}

/** one simultaneous generation, written to `out` (never the array being read) */
export function step3d(cells: Uint8Array, t: Topology, rule: Rule3D, out: Uint8Array): Uint8Array {
  let born = 0, stay = 0; // bit n set = n live neighbours give a birth / let a cell survive (n ≤ 26)
  for (const n of rule.birth) born |= 1 << n;
  for (const n of rule.survive) stay |= 1 << n;
  const { k, table, mask } = t;
  for (let i = 0, p = 0; i < t.sites; i++, p += k) {
    if (mask && !mask[i]) { out[i] = 0; continue; }
    const s = cells[i];
    if (s > 1) { out[i] = s + 1 < rule.states ? s + 1 : 0; continue; }
    let n = 0;
    for (let j = 0; j < k; j++) { const q = table[p + j]; if (q >= 0 && cells[q] === 1) n++; }
    out[i] = s === 1 ? ((stay >> n) & 1 ? 1 : rule.states > 2 ? 2 : 0) : (born >> n) & 1;
  }
  return out;
}

/** e.g. "B4/S4/5, 26 neighbours" */
export const ruleLabel3d = (r: Rule3D): string =>
  `B${r.birth.join(',')}/S${r.survive.join(',') || '–'}${r.states > 2 ? `/${r.states}` : ''}, ${neighbourOffsets(r.neighbourhood).length} neighbours`;
