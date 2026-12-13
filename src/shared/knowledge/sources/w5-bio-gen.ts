import type { Source } from '@/shared/sources/sources';

/**
 * Wave 5 sources (w5-bio-gen). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W5 commit.
 */
const V = '2026-12-13';
const CC_BY_3 = 'CC BY 3.0';
const KIMBALL_BIO = 'John W. Kimball (Tufts University and Harvard, per the LibreTexts byline); author of the textbook “Biology” and of Kimball’s Biology Pages (biology-pages.info), from which these LibreTexts pages are adapted. Not an OpenStax adaptation.';

const KIMBALL = (id: string, section: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', verifiedOn: V,
  citation: `Kimball, J. W. ${section}. Biology (Kimball), LibreTexts Biology, adapted from Kimball’s Biology Pages.`,
  title: `Biology (Kimball): ${section}`,
  authors: 'J. W. Kimball', year: 'n.d.', institution: 'LibreTexts (Biology LibreTexts)',
  url: `https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)/${path}`,
  license: CC_BY_3, authorBio: KIMBALL_BIO, usedFor,
});

export const SOURCES: (Source & { verifiedOn: string })[] = [
  KIMBALL('kimball-mendel-monohybrid', '8.1: Mendel’s Monohybrid Crosses', '08%3A_The_Genetic_Consequences_of_Meiosis/8.01%3A_Mendel\'s_Monohybrid_Crosses', [
    'testcross (Rr × rr) “tests” the genotype when RR and Rr look alike; predicted one-half round, one-half wrinkled; Mendel harvested 106 round and 101 wrinkled',
    'F2: 25% RR, 50% Rr, 25% rr; one-third (193/565) of round F2 seeds bred true, two-thirds (372/565) did not',
    'individual plants deviated widely from 3:1; as sample size grows, chance deviations are minimised and ratios approach the prediction',
    'chromosome behaviour in meiosis (2n → n) and fertilisation (n + n → 2n) is the structural basis of Mendel’s rules',
    'limits: in many allele pairs neither is fully dominant; several gene pairs can affect a phenotype additively; many loci show linkage',
  ]),
  KIMBALL('kimball-linkage-maps', '8.4: Genetic Linkage and Genetic Maps', '08%3A_The_Genetic_Consequences_of_Meiosis/8.04%3A_Genetic_linkage_and_Genetic_Maps', [
    'test cross of the dihybrid with a homozygous recessive strain exposes the genotype of all its gametes; parental vs recombinant gamete classes (corn, c–sh–bz)',
    'a second crossover restores the parental combination, so recombinant percentage understates the distance in centimorgans as distance grows',
    'maximum frequency of recombinants is 50%, the same as for independently assorting genes, so distant linked loci cannot be told from unlinked ones by recombinant counts alone',
  ]),
  KIMBALL('kimball-three-point-cross', '8.5: Gene Mapping with Three-point Crosses', '08%3A_The_Genetic_Consequences_of_Meiosis/8.05%3A_Gene_Mapping_with_Three-point_Crosses', [
    'one parent homozygous recessive for all three genes; recombination frequency = recombinant progeny / total (e.g. (28 + 2)/1000 = 3.0% = 3.0 cM for C–Sh)',
    'double recombinants are the rarest classes and identify the middle locus; counting only two loci missed them (C–Bz 4.6% uncorrected vs 5.0 cM corrected)',
  ]),
  KIMBALL('kimball-mutation-causes', '10.1: Mutations — Causes and Significance', '10%3A_Mutation/10.01%3A_Mutations_-_Causes_and_Significance', [
    'point mutations (missense, nonsense, silent), indels/frameshifts, translocations; most replication errors are repaired, a mutation is a failure of repair',
    'somatic mutations disappear with the individual; germline mutations are in every cell descended from the zygote',
    'about 70 new mutations in each child, from comparing complete genome sequences of two children and their parents; C. elegans 2.1 × 10⁻⁸ per base pair per generation from 198 sequenced lines',
  ]),
  KIMBALL('kimball-mutation-evolution', '18.5: Mutation and Evolution', '18%3A_Evolution/18.05%3A_Mutation_and_Evolution', [
    'mutation is the only way new alleles and new regulatory regions are created; most observed mutations are harmful or at best neutral (e.g. silent)',
  ]),
  KIMBALL('kimball-evolution-adaptation', '18.1: Evolution and Adaptation', '18%3A_Evolution/18.01%3A_Evolution_and_Adaptation', [
    'Grants’ Daphne Major study (from 1973): 1976–77 drought, Geospiza fortis fell from 1400 to 200; survivors had larger beaks; offspring beak depth up 4–5%',
    'peppered moth: black form found near Manchester in 1849 reached 90% of the population there within a century',
  ]),
  KIMBALL('kimball-nitrogen-cycle', '17.2B: Nitrogen Cycle', '17%3A_Ecology/17.02%3A_Cycles_of_Matter_in_the_Biosphere/17.2B%3A_Nitrogen_Cycle', [
    'biological nitrogen fixation needs a complex set of enzymes and a huge expenditure of ATP; only certain bacteria and archaea fix nitrogen; lightning and industrial fixation (high pressure, 600 °C, catalyst)',
    'decay organisms make ammonia; Nitrosomonas oxidises ammonia to nitrite, Nitrobacter nitrite to nitrate; Nitrospira (comammox, 2015) and Crenarchaeota also nitrify',
    'denitrification in anaerobic soil and sediments returns N₂; anammox NH₄⁺ + NO₂⁻ → N₂ + 2H₂O may be up to 50% of ocean denitrification; N₂O 300 × as potent a greenhouse gas as CO₂',
    'agriculture may be responsible for one-half of nitrogen fixation on Earth; fertiliser runoff causes algal blooms (eutrophication)',
  ]),
  KIMBALL('kimball-synapses', '15.8B: Synapses', '15%3A_The_Anatomy_and_Physiology_of_Animals/15.08%3A_Nervous_System/15.8B%3A_Synapses', [
    'chemical synapse cleft ~20 nm; electrical synapses via gap junctions (~2 nm) up to ten times faster',
    'Ca²⁺ influx triggers exocytosis of vesicles; ACh opens ligand-gated Na⁺ channels; GABA_A is a ligand-gated Cl⁻ channel (~1 ms); GABA_B acts via a G protein to open K⁺ channels (up to ~1 s)',
    'threshold about −50 mV; IPSPs to about −80 mV; ACh removed by acetylcholinesterase; other transmitters taken back into the knob by active transport',
  ]),
  KIMBALL('kimball-neurons', '15.8A: Neurons', '15%3A_The_Anatomy_and_Physiology_of_Animals/15.08%3A_Nervous_System/15.8A%3A_Neurons', [
    'impulses recorded with an intracellular electrode and traced on an oscilloscope',
    'EPSPs in quick succession, or from separate synapses, add together; the axon initial segment sums EPSPs and IPSPs and fires only if net depolarisation exceeds its threshold (about −50 mV in mammals)',
  ]),
  {
    id: 'ju-patch-clamp', kind: 'book', verifiedOn: V,
    citation: 'Ju, W. 3.2: Patch-Clamp Electrophysiology. Neuroscience (Ju), LibreTexts Medicine, from eCampus Ontario.',
    title: 'Neuroscience (Ju): 3.2 Patch-Clamp Electrophysiology', authors: 'W. Ju', year: 'n.d.', institution: 'eCampus Ontario; LibreTexts (Medicine LibreTexts)',
    url: 'https://med.libretexts.org/Bookshelves/Pharmacology_and_Neuroscience/Neuroscience_(Ju)/03%3A_Fundamental_Neuroscience_Techniques/3.02%3A_Patch-Clamp_Electrophysiology',
    license: 'CC BY 4.0', authorBio: 'William Ju, University of Toronto (per the LibreTexts attribution, via eCampus Ontario). Not an OpenStax adaptation.',
    usedFor: [
      'gigaohm seal between membrane and a glass or quartz micropipette; cell-attached, whole-cell, inside-out, outside-out and perforated-patch configurations',
      'current clamp measures membrane potential, voltage clamp manipulates it; channel properties on millisecond timescales; cell-attached mode records single-channel currents and synaptic potentials',
      'limits: whole-cell dialysis can wash out second messengers (rundown); excised patches lose intracellular signalling; perforated patch is noisier and loses single-channel resolution',
    ],
  },
  {
    id: 'nps-radiometric-age-dating', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service. Radiometric Age Dating. NPS Geology (last updated 3 October 2018).',
    title: 'Radiometric Age Dating', authors: 'U.S. National Park Service', year: 2018, institution: 'U.S. National Park Service',
    url: 'https://www.nps.gov/subjects/geology/radiometric-age-dating.htm', license: 'U.S. government work (public domain)', authorBio: null,
    usedFor: [
      'half-life = time for one-half of the original radioactive isotope to decay; decay occurs at a fixed rate',
      'U-238→Pb-206 (4.5 billion yr) and U-235→Pb-207 (704 million yr) in zircon; K-40→Ar-40 (1.25 billion yr) in whole crushed volcanic rock incl. lava flows and ash; C-14→N-14 (5,730 yr) in previously living things, effective range 100–50,000 years',
    ],
  },
  {
    id: 'nps-old-dog-in-the-sand-2022', kind: 'journal-article', verifiedOn: V,
    citation: 'Prassack, K. A. and Walkup, L. C. (2022) The Curious Case of the Old Dog in the Sand. Park Science 36(2), Winter 2022. U.S. National Park Service.',
    title: 'The Curious Case of the Old Dog in the Sand', authors: 'K. A. Prassack, L. C. Walkup', year: 2022, institution: 'U.S. National Park Service (Park Science; Hagerman Fossil Beds National Monument)',
    url: 'https://www.nps.gov/articles/000/the-curious-case-of-the-old-dog-in-the-sand.htm', authorBio: null,
    usedFor: [
      'fossils are often in rock types that cannot be dated directly; radiocarbon unusable because fossilisation replaces organic matter and C-14 is gone after 50,000 years',
      'volcanic ash dated by argon-40/argon-39; fossils dated as younger (above) or older (below) a dated ash bed; canid jaw between bed G ash (3.84 million yr) and bed F (at least 3.9 million yr)',
    ],
  },
];
