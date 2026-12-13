/**
 * Cellular respiration — stage-by-stage bookkeeping per glucose (Expansion T-C2). Pure; no React. Conceptual:
 * this tallies textbook stoichiometry; it does not model rates, regulation or real ATP yield.
 *
 * Per glucose (Kimball, Biology §4.4–4.5, read 2026-12-13; source ids kimball-bio-* pending orchestrator merge):
 *  - glycolysis (cytosol): glucose → 2 pyruvate, 2 NADH, 2 ATP;
 *  - pyruvate oxidation (matrix), ×2: pyruvate → acetyl-CoA + CO₂ + NADH;
 *  - citric acid cycle (matrix), ×2: the remaining two carbons leave as CO₂; NAD⁺ is reduced at 3 further steps and
 *    FAD at 1 (Kimball counts 4 NADH steps per pyruvate including pyruvate oxidation); 2 ATP per glucose;
 *  - electron transport + ATP synthase (inner membrane): electrons from NADH and FADH₂ pass to O₂, forming water.
 *    ATP made here VARIES with conditions and is not computed.
 * Net equation C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O (berg-biochemistry-2019).
 */

export type RespStageId = 'glycolysis' | 'pyruvate-oxidation' | 'citric-acid-cycle' | 'electron-transport';

export interface Tally { glucose: number; pyruvate: number; acetylCoA: number; co2: number; nadh: number; fadh2: number; atpSubstrate: number; o2: number; h2o: number }
export const ZERO: Tally = { glucose: 0, pyruvate: 0, acetylCoA: 0, co2: 0, nadh: 0, fadh2: 0, atpSubstrate: 0, o2: 0, h2o: 0 };

export interface RespStage {
  id: RespStageId;
  label: string;
  location: string;
  description: string;
  /** change in the running tally caused by this stage, per glucose (negative = consumed) */
  delta: Partial<Tally>;
  /** needs O₂ (directly or because its NAD⁺/FAD supply depends on the chain) */
  needsOxygen: boolean;
}

export const STAGES: RespStage[] = [
  { id: 'glycolysis', label: 'Glycolysis', location: 'cytosol', needsOxygen: false,
    description: 'In the cytosol, one glucose (6 carbons) is split into two pyruvate (3 carbons each). Two NAD⁺ are reduced to NADH and 2 ATP are made.',
    delta: { glucose: -1, pyruvate: 2, nadh: 2, atpSubstrate: 2 } },
  { id: 'pyruvate-oxidation', label: 'Pyruvate oxidation', location: 'mitochondrial matrix', needsOxygen: true,
    description: 'Each pyruvate enters the mitochondrion, loses one carbon as CO₂ and is oxidised by NAD⁺ (→ NADH), leaving acetyl-CoA. Happens twice per glucose.',
    delta: { pyruvate: -2, acetylCoA: 2, co2: 2, nadh: 2 } },
  { id: 'citric-acid-cycle', label: 'Citric acid cycle', location: 'mitochondrial matrix', needsOxygen: true,
    description: 'Each acetyl-CoA is oxidised in the cycle: its two carbons leave as CO₂, three more NAD⁺ and one FAD are reduced, and one ATP is made. Twice per glucose.',
    delta: { acetylCoA: -2, co2: 4, nadh: 6, fadh2: 2, atpSubstrate: 2 } },
  { id: 'electron-transport', label: 'Electron transport + ATP synthase', location: 'inner mitochondrial membrane', needsOxygen: true,
    description: 'NADH and FADH₂ hand their electrons down the chain of membrane complexes to O₂, which (with protons) becomes water. The energy released drives ATP synthase; how much ATP results varies with conditions.',
    delta: { nadh: -10, fadh2: -2, o2: -6, h2o: 6 } },
];

/** running tally after stages 0..i (inclusive). Without O₂ the stages that need it do not run. */
export function tallyThrough(i: number, oxygen = true): Tally {
  const t: Tally = { ...ZERO, glucose: 1 };
  for (let k = 0; k <= i && k < STAGES.length; k++) {
    const st = STAGES[k];
    if (st.needsOxygen && !oxygen) break;
    for (const [key, v] of Object.entries(st.delta) as [keyof Tally, number][]) t[key] += v;
  }
  return t;
}

/** carbon atoms held in glucose, pyruvate, acetyl groups and CO₂ (should stay 6 per glucose) */
export const carbonAtoms = (t: Tally) => 6 * t.glucose + 3 * t.pyruvate + 2 * t.acetylCoA + t.co2;

/** totals of reduced carriers made per glucose (before the chain re-oxidises them) */
export function carriersMade(): { nadh: number; fadh2: number; co2: number; atpSubstrate: number } {
  let nadh = 0; let fadh2 = 0; let co2 = 0; let atpSubstrate = 0;
  for (const s of STAGES) {
    if ((s.delta.nadh ?? 0) > 0) nadh += s.delta.nadh!;
    if ((s.delta.fadh2 ?? 0) > 0) fadh2 += s.delta.fadh2!;
    co2 += s.delta.co2 ?? 0;
    atpSubstrate += s.delta.atpSubstrate ?? 0;
  }
  return { nadh, fadh2, co2, atpSubstrate };
}

// ---- atom balance of the net equation -------------------------------------------------------------------------

/** count atoms in a simple formula like "C6H12O6" */
export function atoms(formula: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of formula.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[m[1]] = (out[m[1]] ?? 0) + (m[2] ? Number(m[2]) : 1);
  return out;
}
export function sideAtoms(side: [number, string][]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [coef, f] of side) for (const [el, n] of Object.entries(atoms(f))) out[el] = (out[el] ?? 0) + coef * n;
  return out;
}
export const NET_REACTANTS: [number, string][] = [[1, 'C6H12O6'], [6, 'O2']];
export const NET_PRODUCTS: [number, string][] = [[6, 'CO2'], [6, 'H2O']];
