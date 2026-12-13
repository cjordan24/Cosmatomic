/**
 * Ideal (inviscid, incompressible, steady) flow along a streamline, and Archimedes' principle.
 *
 *  continuity   A₁·v₁ = A₂·v₂
 *  Bernoulli    p₁ + ½ρv₁² + ρgh₁ = p₂ + ½ρv₂² + ρgh₂
 *  buoyancy     F_b = ρ_fluid · V_displaced · g
 *  floating     submerged fraction = ρ_object / ρ_fluid  (when ρ_object < ρ_fluid)
 *
 * g = 9.80665 m s⁻² is the conventional standard acceleration of gravity (a defined value).
 */
export const G_STANDARD = 9.80665;

export const continuityV2 = (A1: number, v1: number, A2: number) => (A1 * v1) / A2;

export function bernoulliP2(p1: number, v1: number, h1: number, v2: number, h2: number, rho: number, g = G_STANDARD): number {
  return p1 + 0.5 * rho * (v1 * v1 - v2 * v2) + rho * g * (h1 - h2);
}

/** Venturi meter: inlet speed from the pressure difference Δp = p₁ − p₂ and area ratio A₁/A₂ (same height). */
export function venturiV1(dp: number, A1: number, A2: number, rho: number): number {
  return Math.sqrt((2 * dp) / (rho * ((A1 / A2) ** 2 - 1)));
}

/** Torricelli: efflux speed from depth h below a free surface. */
export const torricelli = (h: number, g = G_STANDARD) => Math.sqrt(2 * g * h);

export const buoyantForce = (rhoFluid: number, Vdisp: number, g = G_STANDARD) => rhoFluid * Vdisp * g;

export interface FloatResult { floats: boolean; submergedFraction: number; buoyancy: number; weight: number; netUp: number }

/** Body of volume V and density ρ_obj released in fluid ρ_f; equilibrium if it floats, else net force fully submerged. */
export function floatState(rhoObj: number, rhoFluid: number, V: number, g = G_STANDARD): FloatResult {
  const weight = rhoObj * V * g;
  if (rhoObj < rhoFluid) {
    const f = rhoObj / rhoFluid;
    return { floats: true, submergedFraction: f, buoyancy: buoyantForce(rhoFluid, f * V, g), weight, netUp: 0 };
  }
  const buoyancy = buoyantForce(rhoFluid, V, g);
  return { floats: false, submergedFraction: 1, buoyancy, weight, netUp: buoyancy - weight };
}
