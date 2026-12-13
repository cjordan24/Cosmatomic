/**
 * Reaction kinetics and equilibrium for the elementary reversible reaction  A + B ⇌ C  (ideal dilute solution).
 *
 *  rate laws (mass action):  r_f = k_f·[A]·[B],   r_r = k_r·[C]
 *  d[A]/dt = d[B]/dt = −r_f + r_r,   d[C]/dt = r_f − r_r
 *  equilibrium constant      K_c = k_f / k_r = [C]/([A][B])  (at equilibrium)
 *  Arrhenius                 k = A·e^(−Eₐ/(R·T))
 *  ΔH (from the two barriers) = Eₐ,f − Eₐ,r ;  K_c(T) follows the van 't Hoff relation
 *
 * Le Chatelier, demonstrated rather than assumed: adding a species or changing the volume moves Q away
 * from K_c, and integrating the rate laws brings Q back to K_c.
 */
import { R_GAS } from '@/modes/sim/physics/idealGasModel';
import { rk4Step } from '@/modes/sim/evolution/populationModel';

export interface Conc { A: number; B: number; C: number }
export interface RateConsts { kf: number; kr: number }

export const arrhenius = (A: number, Ea: number, T: number) => A * Math.exp(-Ea / (R_GAS * T));
export const equilibriumConstant = ({ kf, kr }: RateConsts) => kf / kr;
export const reactionQuotient = ({ A, B, C }: Conc) => (A * B > 0 ? C / (A * B) : Infinity);

export function derivs({ A, B, C }: Conc, { kf, kr }: RateConsts): Conc {
  const net = kf * A * B - kr * C;
  return { A: -net, B: -net, C: net };
}

export function stepKinetics(c: Conc, k: RateConsts, dt: number): Conc {
  const [A, B, C] = rk4Step((_t, [a, b, cc]) => { const d = derivs({ A: a, B: b, C: cc }, k); return [d.A, d.B, d.C]; }, 0, [c.A, c.B, c.C], dt);
  return { A: Math.max(A, 0), B: Math.max(B, 0), C: Math.max(C, 0) };
}

/**
 * Analytic equilibrium: with extent x from the current state, K(A−x)(B−x) = C + x.
 * K x² − (K(A+B) + 1) x + (K·A·B − C) = 0; the physical root keeps all concentrations ≥ 0.
 */
export function equilibrium(c: Conc, K: number): Conc {
  const a = K, b = -(K * (c.A + c.B) + 1), cc = K * c.A * c.B - c.C;
  const disc = Math.sqrt(b * b - 4 * a * cc);
  const roots = [(-b - disc) / (2 * a), (-b + disc) / (2 * a)];
  const x = roots.find((r) => c.A - r >= -1e-12 && c.B - r >= -1e-12 && c.C + r >= -1e-12) ?? roots[0];
  return { A: c.A - x, B: c.B - x, C: c.C + x };
}

/** Change the volume by factor f (V → f·V): every concentration scales by 1/f. */
export const scaleVolume = (c: Conc, f: number): Conc => ({ A: c.A / f, B: c.B / f, C: c.C / f });

/** First-order decay A → products: [A](t) = [A]₀·e^(−k·t); used as a kinetics check. */
export const firstOrder = (A0: number, k: number, t: number) => A0 * Math.exp(-k * t);

/** Arrhenius written relative to a reference temperature: k(T) = k_ref·e^(−(Eₐ/R)(1/T − 1/T_ref)). */
export const arrheniusFromRef = (kRef: number, Ea: number, T: number, Tref: number) => kRef * Math.exp(-(Ea / R_GAS) * (1 / T - 1 / Tref));
