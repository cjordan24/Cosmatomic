import type { Source } from '@/shared/sources/sources';

/**
 * Sources for the cell-biology simulations (T-C2). Every URL below was opened on 2026-12-13 and the cited
 * statements were read on the page. OpenStax Biology 2e was read too but is NOT cited: the project does not use
 * OpenStax (it forbids AI ingestion; see DEVELOPMENT_ROADMAP.md). Merge into the Source index via the orchestrator.
 */
const KIMBALL_BIO = 'https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)';
const KIMBALL_BIO_AUTHOR = 'John W. Kimball, credited on every page of the LibreTexts edition (affiliation given there: Tufts University and Harvard).';

export const SOURCES: (Source & { verifiedOn: string })[] = [
  { id: 'kimball-bio-cell-cycle', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §7.2 The Cell Cycle. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'The Cell Cycle (Biology, Kimball §7.2)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/07%3A_Cell_Division/7.02%3A_The_Cell_Cycle`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['phases G1, S (DNA synthesis), G2 and M; interphase = everything but mitosis', 'genome doubled in S and halved in M', 'DNA-damage checkpoints in G1 and G2; spindle checkpoint arrests cells in metaphase'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-meiosis', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §7.7 Meiosis. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'Meiosis (Biology, Kimball §7.7)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/07%3A_Cell_Division/7.07%3A_Meiosis`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['homologous dyads separate at anaphase I; sister chromatids separate at anaphase II, each then an independent chromosome', 'crossing over between nonsister chromatids in prophase I, seen as chiasmata', 'four cells, 2n → n', '2²³ = 8,388,608 combinations from random assortment in humans'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-glycolysis', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §4.4 Glycolysis. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'Glycolysis (Biology, Kimball §4.4)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/04%3A_Cell_Metabolism/4.04%3A_Glycolysis`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['glucose → 2 pyruvic acid + 2 NADH, 2 ATP captured; in eukaryotes glycolysis is in the cytosol'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-respiration', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §4.5 Cellular Respiration. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'Cellular Respiration (Biology, Kimball §4.5)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/04%3A_Cell_Metabolism/4.05%3A_Cellular_Respiration`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['pyruvate → acetyl-CoA + CO₂ + NADH; each pyruvate carbon leaves as CO₂; NAD⁺ reduced at 4 steps and FAD at 1 per pyruvate; 2 ATP per glucose in the cycle', 'matrix (cycle) and inner membrane (electron transport, ATP synthase)', 'electrons from NADH/FADH₂ to O₂ forming water', 'theoretical 34 + 4 = 38 ATP; actual yield “probably seldom exceeds 30”'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-dna-replication', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §5.5 DNA Replication. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'DNA Replication (Biology, Kimball §5.5)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/05%3A_DNA/5.05%3A_DNA_Replication`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['eukaryotic chromosomes have multiple origins, licensed once per cycle; replication begins in S phase'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-meselson-stahl', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §5.6 The Meselson–Stahl Experiment. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'The Meselson–Stahl Experiment (Biology, Kimball §5.6)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/05%3A_DNA/5.06%3A_The_Meselson_-_Stahl_Experiment`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['semiconservative replication: each daughter molecule is one-half old and one-half new'], verifiedOn: '2026-12-13' },
  { id: 'nickle-barrette-ng-dna-content', kind: 'book', citation: 'Nickle, T. and Barrette-Ng, I. Online Open Genetics, §2.4 The Cell Cycle and Changes in DNA Content. Biology LibreTexts (source: opengenetics.net), CC BY-SA 3.0 (read 2026-12-13).', title: 'The Cell Cycle and Changes in DNA Content (Online Open Genetics §2.4)', authors: 'T. Nickle, I. Barrette-Ng', year: 'read 2026-12-13',
    institution: 'LibreTexts / opengenetics.net', url: 'https://bio.libretexts.org/Bookshelves/Genetics/Online_Open_Genetics_(Nickle_and_Barrette-Ng)/02%3A_Chromosomes_Mitosis_and_Meiosis/2.04%3A_The_Cell_Cycle_and_Changes_in_DNA_Content', license: 'CC BY-SA 3.0', authorBio: null,
    usedFor: ['c/n counting: S doubles DNA to 4c while chromosome number stays 2n (sister chromatids counted as one chromosome); mitotic daughters 2c, 2n; gametes 1c, 1n'], verifiedOn: '2026-12-13' },
  { id: 'nigms-new-genetics-2010', kind: 'report', citation: 'National Institute of General Medical Sciences (2010) The New Genetics. NIH Publication No. 10-662, revised April 2010. Bethesda, MD: NIGMS, National Institutes of Health.', title: 'The New Genetics', authors: 'National Institute of General Medical Sciences', year: 2010,
    institution: 'National Institute of General Medical Sciences, National Institutes of Health (scan: Internet Archive, item ost-biology-thenewgenetics)', url: 'https://archive.org/details/ost-biology-thenewgenetics',
    license: 'U.S. government publication; the Internet Archive item is marked Public Domain.', authorBio: null,
    usedFor: ['each parental strand is a template; the two new molecules each have one new and one old strand (pp. 8–10)', 'diploid cells have 23 pairs; haploid eggs and sperm have one set of 23; fertilisation gives 46'], verifiedOn: '2026-12-13' },
  { id: 'nhgri-glossary-cell-division', kind: 'report', citation: 'National Human Genome Research Institute. Talking Glossary of Genomic and Genetic Terms: Cell Cycle, DNA Replication, Meiosis, Mitosis. genome.gov (read 2026-12-13).', title: 'Talking Glossary: Cell Cycle, DNA Replication, Meiosis, Mitosis', authors: 'National Human Genome Research Institute', year: 'read 2026-12-13',
    institution: 'National Human Genome Research Institute, National Institutes of Health', url: 'https://www.genome.gov/genetics-glossary/Mitosis', authorBio: null,
    usedFor: ['mitosis gives two nuclei / daughter cells with identical genomes', 'meiosis: two rounds of division give four haploid gametes from a diploid cell', 'cell cycle: interphase then mitosis', 'DNA replication copies the genome before division (pages /Mitosis, /Meiosis, /Cell-Cycle, /DNA-Replication)'], verifiedOn: '2026-12-13' },
];
