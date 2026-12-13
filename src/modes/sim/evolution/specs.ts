import type { SimulationSpec } from '@/shared/knowledge/schema';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'population-dynamics', title: 'Population dynamics: logistic growth and predator–prey', discipline: 'biology',
    summary: 'Solve the logistic equation and the Lotka–Volterra predator–prey equations; compare with the exact logistic curve.',
    fidelity: 'quantitative',
    limitations: [
      'Deterministic, continuous populations: no individuals, no chance events, no age structure.',
      'Parameters are constant in time; no seasons, migration or environmental change.',
      'Lotka–Volterra prey grow without limit when predators are absent; real prey are also limited by resources.',
      'Parameter values are illustrative inputs, not measurements of any real species.',
    ],
    equations: [
      { expr: 'dN/dt = r·N·(1 − N/K)', name: 'logistic growth', variables: [{ symbol: 'N', meaning: 'population size' }, { symbol: 'r', meaning: 'intrinsic growth rate', unit: 'per unit time' }, { symbol: 'K', meaning: 'carrying capacity' }], validity: 'single population, constant r and K' },
      { expr: 'dx/dt = α·x − β·x·y;  dy/dt = δ·x·y − γ·y', name: 'Lotka–Volterra', variables: [{ symbol: 'x', meaning: 'prey population' }, { symbol: 'y', meaning: 'predator population' }, { symbol: 'α', meaning: 'prey growth rate' }, { symbol: 'β', meaning: 'predation rate coefficient' }, { symbol: 'γ', meaning: 'predator death rate' }, { symbol: 'δ', meaning: 'predator growth per prey eaten' }], validity: 'well-mixed populations, no prey self-limitation' },
    ],
    concepts: ['logistic-growth', 'predator-prey', 'exponential-growth-decay', 'differential-equations'],
    keywords: ['carrying capacity', 'exponential growth', 'Lotka Volterra', 'ecology', 'predator', 'prey'],
    sources: [],
    load: () => import('./PopulationView'),
  },
  {
    slug: 'natural-selection', title: 'Natural selection and Hardy–Weinberg', discipline: 'biology',
    summary: 'Follow one gene with two alleles: Hardy–Weinberg proportions, selection on genotype fitness, and optional genetic drift.',
    fidelity: 'quantitative',
    limitations: [
      'One gene, two alleles, diploid, non-overlapping generations, random mating.',
      'No mutation, migration or linkage; fitness values are constant and chosen by you.',
      'Drift uses Wright–Fisher sampling with a seeded pseudo-random generator; one run is one possible history.',
    ],
    equations: [
      { expr: 'AA : Aa : aa = p² : 2pq : q²', name: 'Hardy–Weinberg proportions', variables: [{ symbol: 'p', meaning: 'frequency of allele A' }, { symbol: 'q', meaning: 'frequency of allele a (1 − p)' }], validity: 'random mating, no selection, drift, mutation or migration' },
      { expr: "p' = (p²·w_AA + p·q·w_Aa) / w̄", name: 'selection recursion', variables: [{ symbol: 'w_AA, w_Aa, w_aa', meaning: 'relative fitness of each genotype' }, { symbol: 'w̄', meaning: 'mean fitness p²w_AA + 2pq·w_Aa + q²w_aa' }] },
    ],
    concepts: ['natural-selection', 'hardy-weinberg', 'genetic-drift', 'probability-basics'],
    keywords: ['allele frequency', 'evolution', 'fitness', 'population genetics', 'Wright Fisher'],
    sources: [],
    load: () => import('./SelectionView'),
  },
];
