/**
 * Phase 32, Stage 7: the Dimensions · quantum section simulation. Opens in place at #/dimensions/quantum-bench (and
 * at #/sim/quantum-bench). One optical bench (source, apparatus, detector) whose apparatus changes with `do=`.
 * Every number is the arithmetic of a stated textbook model (equations below); statements about experiments and
 * interpretations come from the concept pages at runtime.
 */
import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'quantum-bench', title: 'Quantum workbench: one bench, nine apparatus', discipline: 'physics', fidelity: 'quantitative',
    summary: 'An optical bench in 3D with a source, an apparatus and a detector. Swap the apparatus: two slits, a two-path interferometer, path marking, coherence, entangled pairs, a wave packet, a box, a barrier and a metal surface. Each shows the textbook model’s calculation.',
    limitations: [
      'Every value on this page is the model’s calculation from the equations listed, with CODATA constants (h, ħ, m_e, e, c). Nothing is measured data, and the page reports no experiment of its own.',
      'Two slits: ideal far-field (Fraunhofer) pattern for 50 kV electrons, 50 nm slits and a screen 1 m away; these sizes are illustrative. Hits are drawn at random from the predicted distribution (Born rule) with a fixed seed; detector response and blur are not modelled.',
      'Which-path marking and coherence are both modelled as a mixture: a fraction of electrons forms no fringes. Visibility = 1 − f; with coherence |c| the visibility is 2|c|. No particular detector or environment is modelled.',
      'Two paths: an ideal lossless interferometer with 50:50 beam splitters; the phase dial changes one arm only.',
      'Entangled pairs: the singlet-state correlation E(a, b) = −cos(a − b) of the textbook model. The sampled pairs are drawn from that model, not from an experiment. |S| ≤ 2 is the bound any local hidden-variable model obeys; 2√2 is the largest value quantum mechanics allows.',
      'Wave packet: a Gaussian, which is the case where σx·σp equals ħ/2 exactly; other shapes give a larger product. Its mean wavenumber (6 nm⁻¹) is illustrative.',
      'Box: infinitely high walls, one electron, no other forces. Real wells have finite walls.',
      'Barrier: a one-dimensional rectangular barrier and an electron; the exact formula covers E below, equal to and above the barrier. The curve drawn inside the barrier is a sketch of the decay, not a solved wavefunction.',
      'Photoelectric surface: the work function is an adjustable, illustrative value, not a measured property of a named material; the colours drawn for wavelengths are approximate.',
    ],
    equations: [
      { expr: 'I(θ) = I₀ · sinc²(π a sinθ/λ) · cos²(π d sinθ/λ);  Δy = λL/d', name: 'two-slit far field and fringe spacing', variables: [{ symbol: 'a', meaning: 'slit width', unit: 'm' }, { symbol: 'd', meaning: 'slit separation', unit: 'm' }, { symbol: 'λ', meaning: 'electron wavelength h/√(2 m_e e V)', unit: 'm' }, { symbol: 'L', meaning: 'slit-to-screen distance', unit: 'm' }] },
      { expr: 'V = 1 − f;  V = 2|c|', name: 'fringe visibility with path marking or reduced coherence', variables: [{ symbol: 'f', meaning: 'fraction of paths marked' }, { symbol: 'c', meaning: 'off-diagonal element of the density matrix' }] },
      { expr: 'P_A = |½ + ½e^{iφ}|² = cos²(φ/2);  P_B = sin²(φ/2)', name: 'two-path interferometer (Born rule)', variables: [{ symbol: 'φ', meaning: 'phase difference between the arms', unit: 'rad' }] },
      { expr: 'E(a, b) = −cos(a − b);  S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′)', name: 'singlet correlation and CHSH combination', variables: [{ symbol: 'a, a′, b, b′', meaning: 'analyser angles', unit: 'rad' }], validity: 'Local hidden-variable models obey |S| ≤ 2; quantum mechanics allows up to 2√2.' },
      { expr: 'σx · σp = ħ/2', name: 'Gaussian wave packet (minimum uncertainty)', variables: [{ symbol: 'σx', meaning: 'standard deviation of position', unit: 'm' }, { symbol: 'σp', meaning: 'standard deviation of momentum', unit: 'kg m s⁻¹' }] },
      { expr: 'Eₙ = n² h² / (8 m_e L²);  ψₙ(x) = √(2/L) sin(nπx/L)', name: 'particle in an infinite well', variables: [{ symbol: 'n', meaning: 'level number' }, { symbol: 'L', meaning: 'well width', unit: 'm' }] },
      { expr: 'T = [1 + V₀² sinh²(κa) / (4E(V₀ − E))]⁻¹,  κ = √(2m_e(V₀ − E))/ħ', name: 'rectangular barrier, E < V₀ (sin² and k₂ = √(2m_e(E − V₀))/ħ for E > V₀)', variables: [{ symbol: 'V₀', meaning: 'barrier height', unit: 'J' }, { symbol: 'a', meaning: 'barrier width', unit: 'm' }, { symbol: 'E', meaning: 'electron energy', unit: 'J' }] },
      { expr: 'K_max = h f − φ;  f₀ = φ/h;  e V_s = K_max', name: 'photoelectric equation', variables: [{ symbol: 'f', meaning: 'light frequency', unit: 'Hz' }, { symbol: 'φ', meaning: 'work function (illustrative here)', unit: 'J' }] },
    ],
    concepts: [
      'wave-particle-duality-double-slit', 'superposition-and-probability-amplitudes', 'which-path-information-and-complementarity', 'quantum-decoherence',
      'quantum-entanglement-and-bell-tests', 'heisenberg-uncertainty-principle', 'particle-in-a-box', 'quantum-tunnelling', 'photoelectric-effect',
    ],
    keywords: ['quantum', 'double slit', 'interferometer', 'Mach-Zehnder', 'which path', 'decoherence', 'density matrix', 'Bell', 'CHSH', 'entanglement', 'uncertainty', 'wave packet', 'particle in a box', 'tunnelling', 'photoelectric', 'work function'],
    sources: ['nobel-1929-de-broglie-facts', 'sep-qm', 'sep-qm-decoherence', 'sep-bell-theorem-myrvold', 'hyperphysics-uncertainty', 'hyperphysics-particle-in-box', 'hyperphysics-barrier-penetration', 'hyperphysics-photoelectric', 'nist-codata-e'],
    load: () => import('./QuantumBenchView'),
  },
];
