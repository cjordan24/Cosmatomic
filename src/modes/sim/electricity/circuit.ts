/**
 * DC resistor networks: series/parallel equivalents and a general nodal solve (modified nodal analysis).
 *
 * Physics (Johnson, Fundamentals of EE I, §3.4 interconnection laws, §3.6 series/parallel, §3.15 node method):
 *  - Ohm's law for each resistor, i = (v_a − v_b)/R.
 *  - Kirchhoff's current law at every node except the reference (ground, node 0).
 *  - Each ideal voltage source adds one unknown (its current) and one equation v_a − v_b = V.
 * The linear system is solved by Gaussian elimination with partial pivoting. Pure TypeScript, no React.
 */

export type Element =
  | { kind: 'R'; id: string; a: number; b: number; ohms: number }
  | { kind: 'V'; id: string; a: number; b: number; volts: number };

export interface Network { nodes: number; elements: Element[] }

export interface Solution {
  /** node voltages (V), index = node; node 0 is ground (0 V) */
  v: number[];
  /** element current (A), conventional direction from terminal a to terminal b through the element.
   *  For a voltage source this is the current flowing a→b inside the source (negative when it delivers power to the circuit
   *  with a = + terminal, because conventional current leaves the + terminal into the external circuit). */
  i: Record<string, number>;
  /** power absorbed by each element (W); negative = delivering */
  p: Record<string, number>;
}

/** series equivalent R_s = ΣR_i */
export const seriesR = (rs: number[]) => rs.reduce((s, r) => s + r, 0);
/** parallel equivalent: conductances add, R_p = (Σ1/R_i)⁻¹ */
export const parallelR = (rs: number[]) => 1 / rs.reduce((s, r) => s + 1 / r, 0);

/** Solve A x = b in place (Gaussian elimination, partial pivoting). Throws on a singular matrix. */
export function solveLinear(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-15) throw new Error('singular circuit matrix (floating node or voltage-source loop)');
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      if (f !== 0) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return x;
}

/** Modified nodal analysis of a DC network of ideal resistors and ideal voltage sources. */
export function solveNetwork(net: Network): Solution {
  const N = net.nodes - 1; // unknown node voltages (ground excluded)
  const vs = net.elements.filter((e): e is Extract<Element, { kind: 'V' }> => e.kind === 'V');
  const size = N + vs.length;
  const A = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const z = new Array<number>(size).fill(0);
  const idx = (node: number) => node - 1; // −1 for ground
  for (const e of net.elements) {
    if (e.kind !== 'R') continue;
    if (!(e.ohms > 0)) throw new Error(`resistor ${e.id} must have R > 0`);
    const g = 1 / e.ohms, a = idx(e.a), b = idx(e.b);
    if (a >= 0) A[a][a] += g;
    if (b >= 0) A[b][b] += g;
    if (a >= 0 && b >= 0) { A[a][b] -= g; A[b][a] -= g; }
  }
  vs.forEach((e, k) => {
    const row = N + k, a = idx(e.a), b = idx(e.b);
    // source current j flows a→b inside the source: it leaves node a's KCL sum (+j) and enters node b's (−j)
    if (a >= 0) { A[a][row] += 1; A[row][a] += 1; }
    if (b >= 0) { A[b][row] -= 1; A[row][b] -= 1; }
    z[row] = e.volts;
  });
  const x = solveLinear(A, z);
  const v = [0, ...x.slice(0, N)];
  const i: Record<string, number> = {};
  const p: Record<string, number> = {};
  for (const e of net.elements) {
    if (e.kind === 'R') i[e.id] = (v[e.a] - v[e.b]) / e.ohms;
    p[e.id] = 0;
  }
  vs.forEach((e, k) => { i[e.id] = x[N + k]; });
  for (const e of net.elements) p[e.id] = (v[e.a] - v[e.b]) * i[e.id];
  return { v, i, p };
}

/* ------------------------------------------------------------------ topologies used by the view */

export type Topology = 'series' | 'parallel' | 'mixed' | 'bridge';

/**
 * Build a network from a battery (V volts, + terminal on node 1, − on ground) and up to five resistors.
 *  - series:   1 –R1– 2 –R2– 3 –R3– 0
 *  - parallel: R1, R2, R3 each between 1 and 0
 *  - mixed:    1 –R1– 2, then R2 ∥ R3 between 2 and 0
 *  - bridge:   Wheatstone bridge; R1: 1–2, R2: 2–0, R3: 1–3, R4: 3–0, R5 (galvanometer arm): 2–3.
 *              Not reducible to series/parallel combinations — the nodal solve is needed.
 */
export function buildTopology(t: Topology, V: number, R: number[]): Network {
  const r = (id: string, a: number, b: number, ohms: number): Element => ({ kind: 'R', id, a, b, ohms });
  const bat: Element = { kind: 'V', id: 'B', a: 1, b: 0, volts: V };
  switch (t) {
    case 'series': return { nodes: 4, elements: [bat, r('R1', 1, 2, R[0]), r('R2', 2, 3, R[1]), r('R3', 3, 0, R[2])] };
    case 'parallel': return { nodes: 2, elements: [bat, r('R1', 1, 0, R[0]), r('R2', 1, 0, R[1]), r('R3', 1, 0, R[2])] };
    case 'mixed': return { nodes: 3, elements: [bat, r('R1', 1, 2, R[0]), r('R2', 2, 0, R[1]), r('R3', 2, 0, R[2])] };
    case 'bridge': return { nodes: 4, elements: [bat, r('R1', 1, 2, R[0]), r('R2', 2, 0, R[1]), r('R3', 1, 3, R[2]), r('R4', 3, 0, R[3]), r('R5', 2, 3, R[4])] };
  }
}

/** resistor ids used by each topology */
export const TOPOLOGY_RESISTORS: Record<Topology, string[]> = {
  series: ['R1', 'R2', 'R3'], parallel: ['R1', 'R2', 'R3'], mixed: ['R1', 'R2', 'R3'], bridge: ['R1', 'R2', 'R3', 'R4', 'R5'],
};

/** equivalent resistance seen by the battery: V / I_supplied */
export function equivalentResistance(net: Network, sol: Solution): number {
  const b = net.elements.find((e) => e.kind === 'V')!;
  return (b as Extract<Element, { kind: 'V' }>).volts / -sol.i[b.id];
}
