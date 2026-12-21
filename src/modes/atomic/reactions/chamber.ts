/**
 * Reaction chamber model (Phase 32, atomic). Pure TypeScript; the view draws what this decides.
 *
 * Model kind: STOICHIOMETRY ARITHMETIC on a curated, balanced equation. Nothing here predicts products, rates,
 * mechanisms, motion or geometry:
 *   - the equation and its coefficients come from the curated library (datasets/chemistry/reactions.json), checked
 *     by the exact balancer (balance.ts / equation.ts);
 *   - amounts are whole counts of formula units (molecules, ions, or formula units of a solid) of each reactant;
 *   - one "event" turns one set of reactants, in the equation's proportions, into one set of products; the largest
 *     whole number of events is limited by the reactant that runs out first (the limiting reagent);
 *   - a "step" is one event. Steps are bookkeeping, not time: there is no rate and no time scale.
 * Photons (hν) and the unspecified third body (M) carry no atoms and no charge; they are not inputs. Photons are counted
 * (one per event); M is present before and after, unchanged.
 */
import { REACTIONS, analyseInput, getReaction, toEquation, type Analysis, type CuratedReaction } from './library';
import { conservation } from './equation';
import type { ParsedSpecies } from './formula';

/** largest amount of one reactant the chamber accepts (keeps the 3D view legible) */
export const MAX_AMOUNT = 30;

export interface ChamberSpecies {
  raw: string;
  name?: string;
  coef: number;
  /** false for hν and M: no atoms, no charge, not an input */
  counted: boolean;
  parsed: ParsedSpecies;
}
export interface ChamberSetup { reaction: CuratedReaction; reactants: ChamberSpecies[]; products: ChamberSpecies[] }

export function setupOf(r: CuratedReaction): ChamberSetup {
  const eq = toEquation(r);
  const map = (xs: CuratedReaction['reactants'], terms: typeof eq.reactants): ChamberSpecies[] =>
    xs.map((x, i) => ({ raw: x.s, name: x.name, coef: x.c, counted: terms[i].species.kind === 'chemical' || terms[i].species.kind === 'electron', parsed: terms[i].species }));
  return { reaction: r, reactants: map(r.reactants, eq.reactants), products: map(r.products, eq.products) };
}

/** Curated reactions the chamber can run: every one in the library (all have at least one counted reactant). */
export const CHAMBER_REACTIONS: CuratedReaction[] = REACTIONS.filter((r) => setupOf(r).reactants.some((s) => s.counted));
export const DEFAULT_RX = 'methane-combustion';

/**
 * Default amounts: reactant i gets (i + 2) × its coefficient, capped at MAX_AMOUNT; uncounted species get 0.
 * With two or more reactants this leaves the first one limiting and the others in excess.
 */
export function defaultAmounts(s: ChamberSetup): number[] {
  return s.reactants.map((x, i) => (x.counted ? Math.min(MAX_AMOUNT, x.coef * (i + 2)) : 0));
}

export interface AmountCheck { ok: boolean; value: number; reason?: string }
/** Accept a whole number 0…MAX_AMOUNT; anything else is rejected with a reason (the caller keeps the old value). */
export function checkAmount(raw: string | number, previous: number): AmountCheck {
  const text = String(raw).trim();
  if (text === '') return { ok: false, value: previous, reason: 'Enter a whole number of formula units.' };
  const v = Number(text);
  if (!Number.isFinite(v)) return { ok: false, value: previous, reason: `“${text}” is not a number.` };
  if (!Number.isInteger(v)) return { ok: false, value: previous, reason: `${text} is not a whole number. The chamber counts whole formula units (molecules, ions or formula units of a solid); a fraction of one is not supported.` };
  if (v < 0) return { ok: false, value: previous, reason: 'An amount cannot be negative.' };
  if (v > MAX_AMOUNT) return { ok: false, value: previous, reason: `The chamber holds at most ${MAX_AMOUNT} of each reactant so the 3D view stays legible. Scaling every amount by the same factor (for example to moles) does not change the proportions.` };
  return { ok: true, value: v };
}

/** Amounts from the address: "6.20" → [6, 20]; malformed or wrong-length lists give the defaults. */
export function parseAmounts(text: string | null, s: ChamberSetup): number[] {
  const d = defaultAmounts(s);
  if (!text) return d;
  const parts = text.split('.');
  if (parts.length !== s.reactants.length) return d;
  const out = parts.map((p, i) => (s.reactants[i].counted ? checkAmount(p, d[i]) : { ok: true, value: 0 }));
  return out.every((c) => c.ok) ? out.map((c) => c.value) : d;
}
export const encodeAmounts = (a: number[]) => a.join('.');

export interface Extent { events: number; limiting: number[] }
/** Largest whole number of events and the reactant(s) that run out (ties: all of them). */
export function maxExtent(s: ChamberSetup, amounts: number[]): Extent {
  let events = Infinity;
  s.reactants.forEach((x, i) => { if (x.counted) events = Math.min(events, Math.floor(amounts[i] / x.coef)); });
  if (!Number.isFinite(events)) events = 0;
  // limiting: a reactant with fewer left than one more event needs
  const limiting = s.reactants.map((x, i) => (x.counted && amounts[i] - x.coef * events < x.coef ? i : -1)).filter((i) => i >= 0);
  return { events, limiting };
}

export interface ChamberState { k: number; reactants: number[]; products: number[]; photonsAbsorbed: number; photonsEmitted: number; thirdBody: boolean }
/** Counts after k events (k is clamped to 0…maxExtent). */
export function stateAt(s: ChamberSetup, amounts: number[], k: number): ChamberState {
  const kk = Math.max(0, Math.min(Math.floor(k), maxExtent(s, amounts).events));
  const photonsIn = s.reactants.some((x) => x.parsed.kind === 'photon');
  const photonsOut = s.products.some((x) => x.parsed.kind === 'photon');
  return {
    k: kk,
    reactants: s.reactants.map((x, i) => (x.counted ? amounts[i] - x.coef * kk : 0)),
    products: s.products.map((x) => (x.counted ? x.coef * kk : 0)),
    photonsAbsorbed: photonsIn ? kk : 0,
    photonsEmitted: photonsOut ? kk : 0,
    thirdBody: s.reactants.some((x) => x.parsed.kind === 'third-body'),
  };
}

/** Atoms per element and the total charge of everything in the chamber. */
export function tally(s: ChamberSetup, st: ChamberState): { atoms: Map<string, number>; charge: number } {
  const atoms = new Map<string, number>();
  let charge = 0;
  const add = (x: ChamberSpecies, n: number) => {
    if (!x.counted || n === 0) return;
    for (const [el, c] of x.parsed.atoms) atoms.set(el, (atoms.get(el) ?? 0) + c * n);
    charge += x.parsed.charge * n;
  };
  s.reactants.forEach((x, i) => add(x, st.reactants[i]));
  s.products.forEach((x, i) => add(x, st.products[i]));
  return { atoms, charge };
}

export interface ConservationRow { el: string; before: number; after: number; pass: boolean }
export interface ChamberConservation { rows: ConservationRow[]; chargeBefore: number; chargeAfter: number; chargePass: boolean; pass: boolean }
/** Compare the chamber before any event with the chamber after k events. */
export function chamberConservation(s: ChamberSetup, amounts: number[], k: number): ChamberConservation {
  const a = tally(s, stateAt(s, amounts, 0)), b = tally(s, stateAt(s, amounts, k));
  const els = [...new Set([...a.atoms.keys(), ...b.atoms.keys()])].sort();
  const rows = els.map((el) => { const before = a.atoms.get(el) ?? 0, after = b.atoms.get(el) ?? 0; return { el, before, after, pass: before === after }; });
  const chargePass = a.charge === b.charge;
  return { rows, chargeBefore: a.charge, chargeAfter: b.charge, chargePass, pass: chargePass && rows.every((r) => r.pass) };
}

/** The curated equation itself conserves atoms and charge (coefficient level). */
export const equationConserves = (r: CuratedReaction) => { const c = conservation(toEquation(r)); return c.atomsBalanced && c.chargeBalanced; };

// ------------------------------------------------------------------ the reader's prediction (kept private by the view)
export interface Prediction { limiting: number | null; product: number | null }
export interface PredictionResult { limitingRight: boolean | null; productRight: boolean | null; events: number; limiting: number[]; firstProduct: number; firstProductCount: number }
/** first counted product: the one the reader predicts a count for */
export const firstProductIndex = (s: ChamberSetup) => Math.max(0, s.products.findIndex((x) => x.counted));
export function scorePrediction(s: ChamberSetup, amounts: number[], p: Prediction): PredictionResult {
  const { events, limiting } = maxExtent(s, amounts);
  const fp = firstProductIndex(s);
  const count = s.products[fp]?.coef * events;
  return {
    limitingRight: p.limiting === null ? null : limiting.includes(p.limiting),
    productRight: p.product === null ? null : p.product === count,
    events, limiting, firstProduct: fp, firstProductCount: count,
  };
}

// ------------------------------------------------------------------ typed input: accepted only if it is a curated reaction
export interface ChamberInputCheck { accepted: boolean; reaction?: CuratedReaction; status: Analysis['status']; reason: string }
/**
 * The chamber runs curated reactions only. A typed equation is accepted when it matches one; everything else is
 * rejected with the analyser's reason plus why the chamber will not run it. The caller keeps the reader's current
 * reaction, amounts and prediction either way.
 */
export function checkChamberInput(text: string): ChamberInputCheck {
  if (!text.trim()) return { accepted: false, status: 'parse-error', reason: 'Type an equation, for example “CH4 + O2 -> CO2 + H2O”.' };
  const a = analyseInput(text);
  if (a.status === 'curated' && a.match) return { accepted: true, reaction: a.match, status: a.status, reason: `Matches the curated reaction “${a.match.name}”. Loaded into the chamber.` };
  const why: Record<Analysis['status'], string> = {
    curated: '',
    'balanced-unverified': 'The chamber only runs curated reactions: a balanced equation shows the atoms can add up, not that the reaction happens.',
    unsupported: 'The chamber does not predict products. Pick a curated reaction that contains these reactants instead.',
    unbalanceable: 'A reaction that cannot conserve atoms and charge cannot be run.',
    ambiguous: 'The chamber needs one fixed set of coefficients.',
    infeasible: 'The chamber needs every species on the side where it is used up or made.',
    'parse-error': 'The chamber could not read this input.',
  };
  return { accepted: false, status: a.status, reason: `${a.message} ${why[a.status]}`.trim() };
}

export const reactionOrDefault = (id: string | null | undefined): CuratedReaction => (id && getReaction(id)) || getReaction(DEFAULT_RX) || REACTIONS[0];
