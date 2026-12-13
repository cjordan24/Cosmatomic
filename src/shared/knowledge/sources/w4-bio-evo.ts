import type { Source } from '@/shared/sources/sources';

/**
 * Wave 4 sources (w4-bio-evo). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W4 commit.
 */
const V = '2026-12-13';
const CC_BY_3 = 'CC BY 3.0';
const KIMBALL_BIO = 'John W. Kimball (Tufts University and Harvard, per the LibreTexts byline); author of the textbook “Biology” and of Kimball’s Biology Pages (biology-pages.info), from which these LibreTexts pages are adapted. Not an OpenStax adaptation.';
const CHASNOV_BIO = 'Jeffrey R. Chasnov, Hong Kong University of Science and Technology (per the LibreTexts byline); author of the open textbook “Mathematical Biology”.';

const KIMBALL = (id: string, section: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', verifiedOn: V,
  citation: `Kimball, J. W. ${section}. Biology (Kimball), LibreTexts Biology, adapted from Kimball’s Biology Pages.`,
  title: `Biology (Kimball): ${section}`,
  authors: 'J. W. Kimball', year: 'n.d.', institution: 'LibreTexts (Biology LibreTexts)',
  url: `https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/${path}`,
  license: CC_BY_3, authorBio: KIMBALL_BIO, usedFor,
});

const CHASNOV = (id: string, section: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', verifiedOn: V,
  citation: `Chasnov, J. R. ${section}. Mathematical Biology (Chasnov), LibreTexts Mathematics.`,
  title: `Mathematical Biology (Chasnov): ${section}`,
  authors: 'J. R. Chasnov', year: 'n.d.', institution: 'Hong Kong University of Science and Technology; LibreTexts (Mathematics LibreTexts)',
  url: `https://math.libretexts.org/Bookshelves/Applied_Mathematics/Mathematical_Biology_(Chasnov)/01%3A_Population_Dynamics/${path}`,
  license: CC_BY_3, authorBio: CHASNOV_BIO, usedFor,
});

export const SOURCES: (Source & { verifiedOn: string })[] = [
  KIMBALL('kimball-hardy-weinberg', '18.6: The Hardy-Weinberg Equilibrium', '18%3A_Evolution/18.06%3A_The_Hardy-Weinberg_Equilibrium', [
    'p + q = 1 and (p+q)² = p² + 2pq + q²; p², q² homozygote and 2pq heterozygote fractions; gene pool = all genes in a population',
    'hamster example: 80% B / 20% b gametes give 64% BB, 32% Bb, 4% bb, and the next generation’s gametes are again 80% / 20%',
    'Hardy-Weinberg law: in a randomly breeding population, gene and genotype frequencies stay constant if conditions are met; recessive alleles are not lost however rare',
    'law named for the two men who first saw the significance of the binomial expansion to population genetics; a population in HW equilibrium shows no change',
    'the law fails under five conditions: mutation, gene flow, genetic drift, nonrandom mating, natural selection',
    'W5: by itself, mutation of one allele to another probably plays only a minor role (rates too low); gene flow can introduce new genes or alter frequencies; 1–3% of human genes acquired by introgression from Neanderthals; inbreeding predisposes to homozygosity',
  ]),
  KIMBALL('kimball-speciation', '18.2: Speciation', '18%3A_Evolution/18.02%3A_Speciation', [
    'Ernst Mayr’s species definition (interbreeding populations); horse × donkey gives a sterile mule',
    'allopatric speciation: geographic isolation lets selection or drift produce distinct gene pools; Darwin’s finches (13, perhaps 17, species from one ancestor)',
    'reunion test: subspecies that meet again and fail to interbreed have become species',
    'prezygotic isolating mechanisms (mate choice, habitat, flowering time, structure) and postzygotic ones (hybrid inviability or sterility)',
    'hybridization followed by chromosome doubling (polyploidy) a frequent mechanism of speciation in angiosperms',
    'adaptive radiation = formation of diverse species from one ancestral species',
    'sympatric speciation (some biologists doubt it occurs); three-spined sticklebacks; clines and ring species (parapatric speciation)',
  ]),
  KIMBALL('kimball-human-population', '17.3A: The Human Population', '17%3A_Ecology/17.03%3A_The_Growth_of_Populations/17.3A%3A_The_Human_Population', [
    'r = birth rate − death rate; dN/dt = rN with solution N = N₀e^(rt)',
    'growth as “compound interest”: as long as r is positive, the plot of population against time is an exponential curve',
    'doubling time t = 0.69 / r (ln 2 ≈ 0.69); Sri Lanka, r = 1.2% per year, doubling time 57.5 years assuming constant r',
  ]),
  KIMBALL('kimball-population-growth', '17.3B: Principles of Population Growth', '17%3A_Ecology/17.03%3A_The_Growth_of_Populations/17.3B%3A_Principles_of_Population_Growth', [
    'density-independent checks (drought, freezes, floods, fires) vs density-dependent checks (competition, migration, predation, parasitism)',
    'Gause’s Paramecium experiment: each species alone grew exponentially then levelled off; together P. caudatum declined to extinction; niche; character displacement',
    'Crombie’s flour beetles: Tribolium predation drove Oryzaephilus extinct unless glass-tube refuges were present',
    'Hudson Bay hare and lynx 10-year cycles (1850–1910): lynx numbers closely dependent on hares; causes of the hare cycle still debated, predation probably only one factor',
    'lemming cycles in Greenland (4-year): stoat population follows lemmings with a 1-year lag; Finnish vole 3-year cycles ceased when predators were removed',
    'Grants’ Daphne Major finches: after the 2003–2004 drought, G. fortis offspring born in 2005 had beaks averaging over 5% smaller (character displacement); in natural habitats the weaker competitor is usually not driven extinct',
    'yeast culture: exponential growth then levelling off (sigmoid); causes running out of food and ethanol accumulation',
    'carrying capacity K; logistic equation dN/dt = rN(K − N)/K; populations unlikely to follow the curve exactly; growth fastest at K/2 (maximum sustainable yield)',
    'reindeer on St Paul and St George Islands boom-and-bust; r- and K-strategists',
  ]),
  KIMBALL('kimball-symbiosis', '17.4A: Symbiosis', '17%3A_Ecology/17.04%3A_Interactions_between_Species/17.4A%3A_Symbiosis', [
    'most interactions between species involve food: competing for it, predation and avoiding predation',
    'symbiosis: at least one partner benefits; the other may be harmed (parasitism), unaffected (commensalism) or also benefit (mutualism)',
    'examples: mycorrhizae, pea aphid and Buchnera, legumes and nitrogen-fixing bacteria; remora and shark; tapeworm loses eyes and gut',
    'myxoma virus and rabbits in Australia: rabbits became more resistant and the virus less virulent',
    'parasitism can evolve towards mutualism (Jeon’s amoebas) and vice versa',
    'chemoautotrophic bacteria make food from carbon dioxide using energy from oxidizing inorganic substances (H₂S, H₂)',
  ]),
  KIMBALL('kimball-ecosystem-productivity', '17.1A: Ecosystem Productivity', '17%3A_Ecology/17.01%3A_Energy_Flow_through_the_Biosphere/17.1A%3A_Ecosystem_Productivity', [
    'gross productivity = energy trapped in organic matter at a trophic level over an interval; net productivity = gross minus respiration at that level',
    'cattail marsh: plants trap 2.2% of visible sunlight; at least half lost to the plants’ own respiration',
    'net productivity about 500 kcal/m²/year (desert), 15,000 (tropical rain forest), 25,000 (sugar cane, Hawaii)',
    'net productivity measured by harvesting and weighing plant material (≈ 4.25 kcal per gram); values vary with temperature, fertility and water',
    'all light trapped in photosynthesis is ultimately released as heat',
  ]),
  KIMBALL('kimball-food-chains', '17.1B: Food Chains and Food Webs', '17%3A_Ecology/17.01%3A_Energy_Flow_through_the_Biosphere/17.1B%3A_Food_Chains_and_Food_Webs', [
    'producers (autotrophs), primary, secondary, tertiary consumers; each level of a food chain is a trophic level; grass → grasshopper → toad → snake → hawk',
    'food chains interconnect into food webs',
    'Silver Springs gross production all lost to respiration, decay and downstream export (mature ecosystem, no storage); young forests and peat bogs store energy',
    'Odum’s Silver Springs: conversion efficiency 17% producers→primary consumers, 4.5% primary→secondary; ≈ 10% average for producers→herbivores, ≈ 1% herbivores→carnivores',
    'gross–net difference greater for animals than producers (greater activity); energy dissipated, ultimately as heat, at each link; pyramids of energy, biomass and numbers',
  ]),
  CHASNOV('chasnov-malthusian-growth', '1.1: The Malthusian Growth Model', '1.01%3A_The_Malthusian_Growth_Model', [
    'dN/dt = (b − d)N with r = b − d; solution N(t) = N₀e^(rt); same law as continuously compounded interest',
  ]),
  CHASNOV('chasnov-logistic-equation', '1.2: The Logistic Equation', '1.02%3A_The_Logistic_Equation', [
    'exponential growth unrealistic over long times; carrying capacity K; dN/dt = rN(1 − N/K)',
    'fixed points N = 0 (unstable) and N = K (stable); solution N(t) = N₀ / (N₀/K + (1 − N₀/K)e^(−rt)); S-shaped curve',
  ]),
  CHASNOV('chasnov-species-competition', '1.3: A Model of Species Competition', '1.03%3A_A_Model_of_Species_Competition', [
    'coupled logistic competition model; species in the same niche consuming resources at the same rate cannot coexist; coexistence possible for some competition coefficients',
  ]),
  CHASNOV('chasnov-lotka-volterra', '1.4: The Lotka-Volterra Predator-Prey Model', '1.04%3A_The_Lotka-Volterra_Predator-Prey_Model', [
    'Hudson Bay hare and lynx pelt records show near-periodic oscillations; Lotka and Volterra independently proposed the model in the 1920s',
    'dU/dt = αU − γUV, dV/dt = eγUV − βV: prey grow exponentially without predators, predators decay without prey; γ capture rate, e conversion factor',
    'non-trivial fixed point is a centre (oscillation period 2π/√(αβ)); long-time solution depends on initial conditions, usually considered a flaw; predator population lags prey',
  ]),
  {
    id: 'nps-sean-sea-otters', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service, Inventory & Monitoring, Southeast Alaska Network. Sea Otters.',
    title: 'Sea Otters', authors: 'U.S. National Park Service', year: 'n.d.', institution: 'National Park Service (US Department of the Interior)',
    url: 'https://www.nps.gov/im/sean/seaotters.htm', license: 'U.S. government work (public domain)', authorBio: null,
    usedFor: ['sea otters a keystone species in nearshore marine environments; a keystone species dramatically affects the structure and complexity of its environment; otters eat urchins, lowering urchin grazing on kelp and giving a more diverse nearshore ecosystem'],
  },
];
