import type { Source } from '@/shared/sources/sources';

// T-B2 (life sciences). Every URL below was opened and checked on 2026-12-13 by the agent that added it.
// Project source rule: public-agency pages only (no OpenStax/LibreTexts, Wikipedia, NCBI Bookshelf/PMC).
// genome.gov robots.txt checked 2026-12-13: /genetics-glossary/ is not disallowed.

/** One entry of the NHGRI Talking Glossary (genome.gov), cited per term page. */
const NHGRI = (id: string, term: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id,
  kind: 'database',
  citation: `National Human Genome Research Institute. “${term}”. Talking Glossary of Genomic and Genetic Terms. genome.gov.`,
  title: `Talking Glossary: ${term}`,
  authors: 'National Human Genome Research Institute',
  year: 'n.d.',
  institution: 'National Human Genome Research Institute (NHGRI), National Institutes of Health',
  url: `https://www.genome.gov/genetics-glossary/${path}`,
  authorBio: null,
  usedFor,
  verifiedOn: '2026-12-13',
});

/** A page of the NCI SEER Training Modules (training.seer.cancer.gov). */
const SEER = (id: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id,
  kind: 'report',
  citation: `National Cancer Institute. ${title}. SEER Training Modules.`,
  title: `SEER Training Modules: ${title}`,
  authors: 'National Cancer Institute, Surveillance, Epidemiology, and End Results (SEER) Program',
  year: 'n.d.',
  institution: 'National Cancer Institute, National Institutes of Health',
  url: `https://training.seer.cancer.gov/${path}`,
  authorBio: null,
  usedFor,
  verifiedOn: '2026-12-13',
});

export const SOURCES: (Source & { verifiedOn: string })[] = [
  NHGRI('nhgri-gg-mitosis', 'Mitosis', 'Mitosis', ['mitosis replicates and segregates chromosomes into two identical nuclei, generally followed by division into two daughter cells with identical genomes']),
  NHGRI('nhgri-gg-meiosis', 'Meiosis', 'Meiosis', ['meiosis: one diploid cell divides twice to give four haploid gametes; humans have 46 chromosomes, 23 from each parent']),
  NHGRI('nhgri-gg-cell-cycle', 'Cell Cycle', 'Cell-Cycle', ['cell cycle: interphase (G1, S, G2) then mitosis (M)']),
  NHGRI('nhgri-gg-dna-replication', 'DNA Replication', 'DNA-Replication', ['the genome is copied before division by DNA polymerases; takes several hours in a human cell']),
  NHGRI('nhgri-gg-double-helix', 'Double Helix', 'Double-Helix', ['two strands with sugar–phosphate backbones; A pairs with T, C with G; each strand is a template for the other; structure discovered in the 1950s']),
  NHGRI('nhgri-gg-crossing-over', 'Crossing Over', 'Crossing-Over', ['exchange of DNA between paired homologous chromosomes in meiosis; new allele combinations']),
  NHGRI('nhgri-gg-genetic-drift', 'Genetic Drift', 'Genetic-Drift', ['random fluctuations in allele frequency; strongest in small, isolated populations; can eliminate or fix alleles']),
  NHGRI('nhgri-gg-evolution', 'Evolution', 'Evolution', ['evolution as change over time from genomic variation; better-suited individuals leave more offspring']),
  NHGRI('nhgri-gg-mendelian-inheritance', 'Mendelian Inheritance', 'Mendelian-Inheritance', ['Mendel’s pea experiments; dominant and recessive modes of inheritance']),
  NHGRI('nhgri-gg-genetic-code', 'Genetic Code', 'Genetic-Code', ['three-letter codons of A, C, G, T specify amino acids']),
  NHGRI('nhgri-gg-linkage', 'Linkage', 'Linkage', ['genes close together on a chromosome are more likely to be inherited together; distance raises recombination']),
  NHGRI('nhgri-gg-mutation', 'Mutation', 'Mutation', ['mutation = change in DNA sequence; causes; germline mutations heritable, somatic not']),
  NHGRI('nhgri-gg-cell-membrane', 'Cell Membrane (Plasma Membrane)', 'Cell-Membrane', ['semipermeable lipid bilayer in all cells; controls what enters and leaves; carries proteins; plant and microbe cell walls']),
  SEER('seer-cell-structure', 'Cell Structure', 'anatomy/cells_tissues_membranes/cells/structure.html', ['plasma membrane as phospholipid bilayer with channel, carrier and receptor proteins; organelles; diffusion works only over short distances']),
  SEER('seer-nerve-tissue', 'Nerve Tissue', 'anatomy/nervous/tissue.html', ['neuron cell body, dendrites, single axon; myelin from Schwann cells and oligodendrocytes; nodes of Ranvier']),
  {
    id: 'nih-stem-cell-basics', kind: 'report',
    citation: 'National Institutes of Health. Stem Cell Basics. NIH Stem Cell Information.',
    title: 'Stem Cell Basics', authors: 'National Institutes of Health', year: 'n.d.',
    institution: 'National Institutes of Health, U.S. Department of Health and Human Services',
    url: 'https://stemcells.nih.gov/info/basics/stc-basics', authorBio: null,
    usedFor: ['self-renewal and differentiation; potency; embryonic vs adult stem cells; induced pluripotent stem cells'],
    verifiedOn: '2026-12-13',
  },
];
