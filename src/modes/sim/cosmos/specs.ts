/**
 * Phase 32, Stage 7: cosmos simulations. Each opens in place at #/<env>/<slug> (and at #/sim/<slug>).
 *   hidden-evidence  dimensions/hidden  rotation | expansion | detector | bands
 *   expansion-grid   time/cosmic        age | hubble
 *   entropy-box      time/arrow         urn | trials | reverse
 * Every number on these pages is either data from a cited dataset (the SPARC rotation curves), the arithmetic of a
 * stated textbook model, or labelled illustrative. Statements about the world are pulled from the concept pages.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'hidden-evidence', title: 'Evidence beyond visible light', discipline: 'astronomy', fidelity: 'quantitative',
    summary: 'Four ways a model infers what cannot be seen directly: a galaxy that spins too fast for its visible mass, an expansion history with and without Λ, rings of light in a detector tank, and what each band of the spectrum shows.',
    limitations: [
      'Rotation: SPARC rotation curves and mass models (Lelli, McGaugh & Schombert 2016), the same data and halo fit the Cosmic dark-matter explorer uses. Circular orbits only; the stellar mass-to-light ratio Υ is a chosen input; the halo is an NFW profile fitted to the observed curve with Υ fixed, so it agrees with the data by construction. The drawn disk is schematic: star positions are seeded, not observed.',
      'Expansion: the model’s calculation from the Friedmann equation with matter and Λ only (radiation ignored). The input values are illustrative, not fitted here.',
      'Detector: an illustrative tank, invented for this page (size, sensor count, track length and noise are round numbers). The vertex is taken as known; light travels in straight lines; no scattering, absorption or timing. Not detector data.',
      'Bands: the gamma-ray edge (about 500 keV) is from the concept page; the other band edges are approximate conventional values. The sources in the layers are invented and show only that a source can appear in one band and not another.',
    ],
    equations: [
      { expr: 'V_bar² = |V_gas|V_gas + Υ_disk|V_disk|V_disk + Υ_bul|V_bul|V_bul', name: 'visible (baryonic) speed, SPARC mass models', variables: [{ symbol: 'V_bar', meaning: 'circular speed from visible mass alone', unit: 'km/s' }, { symbol: 'Υ', meaning: 'stellar mass-to-light ratio at 3.6 µm', unit: 'M☉/L☉' }] },
      { expr: 'V_model = √(V_bar² + V_NFW²)', name: 'visible + inferred halo', variables: [{ symbol: 'V_NFW', meaning: 'circular speed of the fitted NFW halo', unit: 'km/s' }] },
      { expr: 'H(a)² = H₀²(Ω_m a⁻³ + Ω_k a⁻² + Ω_Λ)', name: 'Friedmann equation (no radiation)', variables: [{ symbol: 'a', meaning: 'scale factor, 1 today' }, { symbol: 'H₀', meaning: 'Hubble constant', unit: 'km/s/Mpc' }, { symbol: 'Ω_k', meaning: '1 − Ω_m − Ω_Λ' }] },
      { expr: 'cos θ_c = 1/(nβ)', name: 'Cherenkov angle', variables: [{ symbol: 'n', meaning: 'refractive index (1.33 assumed for water)' }, { symbol: 'β', meaning: 'particle speed / c (1 assumed)' }] },
      { expr: 'E = hc/λ,  f = c/λ', name: 'photon energy and frequency', variables: [{ symbol: 'h', meaning: 'Planck constant (CODATA, exact)', unit: 'J s' }, { symbol: 'c', meaning: 'speed of light (exact)', unit: 'm/s' }, { symbol: 'λ', meaning: 'wavelength', unit: 'm' }] },
    ],
    concepts: ['dark-matter', 'dark-energy', 'neutrinos-and-hard-to-detect-particles', 'electromagnetic-spectrum'],
    keywords: ['dark matter', 'rotation curve', 'halo', 'dark energy', 'expansion', 'neutrino', 'Cherenkov', 'detector', 'spectrum', 'bands', 'infrared', 'X-ray'],
    sources: ['lelli-2016-sparc', 'nfw-1997'],
    load: () => import('./HiddenEvidenceView'),
  },
  {
    slug: 'expansion-grid', title: 'Cosmic clock: the age of a model universe and Hubble’s law', discipline: 'astronomy', fidelity: 'quantitative',
    summary: 'Scrub a flat ΛCDM model from early times to today. A comoving grid stretches with the scale factor; the age is the integral of da/(aH). Pick two points and watch v = H·d hold for every pair.',
    limitations: [
      'The model’s calculation: flat ΛCDM with matter and Λ only (radiation ignored), so very early times are not modelled correctly.',
      'H₀ defaults to the value the concept page quotes from Planck data (67.15 km/s/Mpc); Ω_m = 0.31 is a typical fitted value used as an illustrative input. The page fits nothing to data.',
      'Distances are proper distances on a small grid (a few hundred Mpc); nearby galaxies’ own motions and bound systems are not modelled.',
      'The page computes a model and cites nothing itself; statements about the universe are quoted from the concept pages.',
    ],
    equations: [
      { expr: 't(a) = ∫₀^a da′/(a′ H(a′)),  H(a) = H₀√(Ω_m a⁻³ + Ω_Λ)', name: 'cosmic time at scale factor a', variables: [{ symbol: 't', meaning: 'cosmic time since a = 0', unit: 'Gyr' }, { symbol: 'H₀', meaning: 'Hubble constant', unit: 'km/s/Mpc' }] },
      { expr: 't₀ = 2/(3H₀√Ω_Λ) · asinh(√(Ω_Λ/Ω_m))', name: 'closed form for flat ΛCDM (used to check the integral)', variables: [{ symbol: 'Ω_Λ', meaning: '1 − Ω_m (flat)' }] },
      { expr: 'd = a χ,  v = H(a) d', name: 'proper distance and recession rate', variables: [{ symbol: 'χ', meaning: 'comoving distance (today’s distance)', unit: 'Mpc' }, { symbol: 'v', meaning: 'rate of change of proper distance', unit: 'km/s' }] },
    ],
    concepts: ['cosmic-time-and-age-of-universe', 'expanding-universe-hubble-law'],
    keywords: ['age of the universe', 'cosmic time', 'scale factor', 'Hubble law', 'expansion', 'ΛCDM', 'Friedmann'],
    sources: [],
    load: () => import('./ExpansionGridView'),
  },
  {
    slug: 'entropy-box', title: 'Mixing and reversibility in a box of particles', discipline: 'physics', fidelity: 'quantitative',
    summary: 'Particles start in one half of a box and hop at random (the Ehrenfest urn). Compare an early and a later snapshot, repeat many trials, and replay the stored moves backward against carrying on forward.',
    limitations: [
      'The Ehrenfest urn model: only which half each particle is in matters; positions inside a half are drawn for display. One particle moves per step.',
      'Entropy is Boltzmann’s S/k_B = ln C(N, k) of the macrostate “k on the left”.',
      'Random choices come from a seed, so every run can be repeated exactly. Probabilities shown are the model’s calculation (exact binomial) or frequencies over the seeded trials, labelled as such.',
      'The page computes a model and cites nothing itself; statements about the world are quoted from the concept pages.',
    ],
    equations: [
      { expr: 'S/k_B = ln C(N, k)', name: 'Boltzmann entropy of “k on the left”', variables: [{ symbol: 'N', meaning: 'number of particles' }, { symbol: 'k', meaning: 'particles in the left half' }] },
      { expr: '⟨k_t⟩ = N/2 + (k₀ − N/2)(1 − 2/N)^t', name: 'expected count after t steps', variables: [{ symbol: 't', meaning: 'steps' }] },
      { expr: 'P(k) = C(N, k)/2^N', name: 'equilibrium probability of a macrostate', variables: [] },
    ],
    concepts: ['arrow-of-time', 'second-law-of-thermodynamics', 'time-reversal-symmetry'],
    keywords: ['entropy', 'arrow of time', 'Ehrenfest', 'second law', 'reversibility', 'fluctuation', 'time reversal'],
    sources: [],
    load: () => import('./EntropyBoxView'),
  },
];
