import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'reaction-kinetics', title: 'Reaction kinetics and equilibrium (Le Chatelier)', discipline: 'chemistry',
    summary: 'Integrate the rate laws for A + B ⇌ C; disturb the equilibrium by adding species, changing volume or temperature and watch Q return to K.',
    fidelity: 'quantitative',
    limitations: [
      'One elementary reversible reaction in an ideal dilute solution; concentrations stand in for activities.',
      'Rate constants come from the Arrhenius equation with your chosen barriers and pre-factors, not from a real reaction.',
      'The temperature change is applied instantly; no heat of reaction feeds back into the temperature.',
      'Well mixed: no diffusion limits or spatial gradients.',
    ],
    equations: [
      { expr: 'rate = k_f·[A]·[B] − k_r·[C]', name: 'mass-action rate law', variables: [{ symbol: 'k_f', meaning: 'forward rate constant', unit: 'L mol⁻¹ s⁻¹' }, { symbol: 'k_r', meaning: 'reverse rate constant', unit: 's⁻¹' }, { symbol: '[X]', meaning: 'concentration', unit: 'mol L⁻¹' }] },
      { expr: 'K_c = k_f / k_r = [C]/([A][B])', name: 'equilibrium constant', variables: [{ symbol: 'K_c', meaning: 'equilibrium constant', unit: 'L mol⁻¹' }], validity: 'at equilibrium' },
      { expr: 'k = A·e^(−Eₐ/RT)', name: 'Arrhenius equation', variables: [{ symbol: 'A', meaning: 'pre-exponential factor' }, { symbol: 'Eₐ', meaning: 'activation energy', unit: 'J mol⁻¹' }, { symbol: 'T', meaning: 'temperature', unit: 'K' }] },
    ],
    concepts: ['reaction-rates-and-rate-laws', 'le-chatelier-principle', 'arrhenius-equation-activation-energy'],
    keywords: ['Arrhenius', 'rate constant', 'reaction quotient', 'dynamic equilibrium', 'Le Chatelier'],
    sources: ['codata-2018'],
    load: () => import('./KineticsView'),
  },
];
