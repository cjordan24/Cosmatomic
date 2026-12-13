import type { Source } from '@/shared/sources/sources';

/**
 * Wave 4 orchestrator sources. Pending merges from W2/3, each re-fetched by the orchestrator on 2026-12-13
 * (robots.txt first: bio.libretexts.org, archive.org, genome.gov, www.noaa.gov all allow these paths).
 *  - T-C2 cell-biology sources (proposal: research/expansion/proposed/T-C2-sources.ts). The LibreTexts pages
 *    are Kimball's own text (CC BY 3.0, source biology-pages.info) and Nickle & Barrette-Ng (CC BY-SA 3.0,
 *    opengenetics.net); none is an OpenStax adaptation. Three `usedFor` lines were corrected to what the
 *    pages say, and the NIGMS publication number was dropped (not shown in the archive.org item).
 *  - T-C4 `noaa-jetstream-wxmaps`.
 * USED_FOR_EXTENSIONS adds re-checked sections to two sources that live in src/shared/sources/sources.ts.
 */
const KIMBALL_BIO = 'https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)';
const KIMBALL_BIO_AUTHOR = 'John W. Kimball, credited on every page of the LibreTexts edition (affiliation given there: Tufts University and Harvard).';

const T_C2: (Source & { verifiedOn: string })[] = [
  { id: 'kimball-bio-cell-cycle', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §7.2 The Cell Cycle. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'The Cell Cycle (Biology, Kimball §7.2)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/07%3A_Cell_Division/7.02%3A_The_Cell_Cycle`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['phases G1, S (DNA synthesis), G2 and M; interphase = everything but mitosis', 'genome doubled in S and halved in M', 'DNA-damage checkpoints in G1 and G2; spindle checkpoint arrests cells in metaphase'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-meiosis', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §7.7 Meiosis. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'Meiosis (Biology, Kimball §7.7)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/07%3A_Cell_Division/7.07%3A_Meiosis`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['homologous dyads separate at anaphase I; sister chromatids separate at anaphase II, each then an independent chromosome', 'crossing over between nonsister chromatids in prophase I, seen as chiasmata', 'four cells, 2n → n', '2²³ = 8,388,608 combinations from random assortment in humans'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-glycolysis', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §4.4 Glycolysis. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'Glycolysis (Biology, Kimball §4.4)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/04%3A_Cell_Metabolism/4.04%3A_Glycolysis`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['glucose → 2 pyruvic acid + 2 NADH, 2 ATP captured; in eukaryotes glycolysis is in the cytosol', 'W5: alcoholic and lactic fermentation (pyruvic acid reduced by NADH); some 95% of glucose free energy remains in ethanol; lactic acid can lower blood pH; respiration traps approximately 40% of glucose energy in ATP'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-respiration', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §4.5 Cellular Respiration. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'Cellular Respiration (Biology, Kimball §4.5)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/04%3A_Cell_Metabolism/4.05%3A_Cellular_Respiration`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['pyruvate → acetyl-CoA + CO₂ + NADH; each pyruvate carbon leaves as CO₂; NAD⁺ reduced at 4 steps and FAD at 1 per turn of the cycle; 2 ATP per glucose in the cycle', 'matrix holds the soluble enzymes that respire pyruvic acid; the inner membrane holds the electron-transport complexes and ATP synthase', 'electrons from NADH/FADH₂ to O₂ forming water', 'theoretical 34 + 4 = 38 ATP; actual yield “probably seldom exceeds 30”'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-dna-replication', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §5.5 DNA Replication. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'DNA Replication (Biology, Kimball §5.5)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/05%3A_DNA/5.05%3A_DNA_Replication`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['eukaryotic chromosomes have multiple origins; licensing factors accumulate in the nucleus during G1; replication begins in S phase; DNA is not replicated again until mitosis is complete'], verifiedOn: '2026-12-13' },
  { id: 'kimball-bio-meselson-stahl', kind: 'book', citation: 'Kimball, J. W. Biology (Kimball), §5.6 The Meselson–Stahl Experiment. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).', title: 'The Meselson–Stahl Experiment (Biology, Kimball §5.6)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/05%3A_DNA/5.06%3A_The_Meselson_-_Stahl_Experiment`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['semiconservative replication: each daughter molecule is one-half old and one-half new'], verifiedOn: '2026-12-13' },
  { id: 'nickle-barrette-ng-dna-content', kind: 'book', citation: 'Nickle, T. and Barrette-Ng, I. Online Open Genetics, §2.4 The Cell Cycle and Changes in DNA Content. Biology LibreTexts (source: opengenetics.net), CC BY-SA 3.0 (read 2026-12-13).', title: 'The Cell Cycle and Changes in DNA Content (Online Open Genetics §2.4)', authors: 'T. Nickle, I. Barrette-Ng', year: 'read 2026-12-13',
    institution: 'LibreTexts / opengenetics.net', url: 'https://bio.libretexts.org/Bookshelves/Genetics/Online_Open_Genetics_(Nickle_and_Barrette-Ng)/02%3A_Chromosomes_Mitosis_and_Meiosis/2.04%3A_The_Cell_Cycle_and_Changes_in_DNA_Content', license: 'CC BY-SA 3.0', authorBio: null,
    usedFor: ['c/n counting: S doubles DNA to 4c while chromosome number stays 2n (sister chromatids counted as one chromosome); mitotic daughters 2c, 2n; gametes 1c, 1n'], verifiedOn: '2026-12-13' },
  { id: 'nigms-new-genetics-2010', kind: 'report', citation: 'National Institute of General Medical Sciences (2010) The New Genetics. NIH Publication. Bethesda, MD: NIGMS, National Institutes of Health.', title: 'The New Genetics', authors: 'National Institute of General Medical Sciences', year: 2010,
    institution: 'National Institute of General Medical Sciences, National Institutes of Health (scan: Internet Archive, item ost-biology-thenewgenetics)', url: 'https://archive.org/details/ost-biology-thenewgenetics',
    license: 'U.S. government publication; the Internet Archive item is marked Public Domain.', authorBio: null,
    usedFor: ['each parental strand is a template; the two new molecules each have one new and one old strand (p. 8, “Copycat”: “Each strand becomes a pattern, or template, for making a new strand, so the two new DNA molecules have one new strand and one old strand”; re-read by the orchestrator in W5 from the item’s text layer, thenewgenetics_djvu.txt, page located by its running footers)', 'diploid cells have 23 pairs; haploid eggs and sperm have one set of 23; fertilisation gives 46 (pp. 9–10, “Let’s Call It Even”; same W5 re-read)'], verifiedOn: '2026-12-13' },
  { id: 'nhgri-glossary-cell-division', kind: 'report', citation: 'National Human Genome Research Institute. Talking Glossary of Genomic and Genetic Terms: Cell Cycle, DNA Replication, Meiosis, Mitosis. genome.gov (read 2026-12-13).', title: 'Talking Glossary: Cell Cycle, DNA Replication, Meiosis, Mitosis', authors: 'National Human Genome Research Institute', year: 'read 2026-12-13',
    institution: 'National Human Genome Research Institute, National Institutes of Health', url: 'https://www.genome.gov/genetics-glossary/Mitosis', authorBio: null,
    usedFor: ['mitosis gives two nuclei / daughter cells with identical genomes', 'meiosis: two rounds of division give four haploid gametes from a diploid cell', 'cell cycle: interphase then mitosis', 'DNA replication copies the genome before division (pages /Mitosis, /Meiosis, /Cell-Cycle, /DNA-Replication)'], verifiedOn: '2026-12-13' },
];

export const SOURCES: (Source & { verifiedOn: string })[] = [
  ...T_C2,
  { id: 'noaa-jetstream-wxmaps', kind: 'report', verifiedOn: '2026-12-13',
    citation: 'NOAA JetStream: How to read Surface Weather Maps (last updated 23 September 2025).',
    title: 'How to read Surface Weather Maps', authors: 'National Oceanic and Atmospheric Administration', year: 2025,
    institution: 'NOAA', url: 'https://www.noaa.gov/jetstream/wxmaps', license: 'U.S. government work (public domain)', authorBio: null,
    usedFor: ['an example warm-frontal passage followed by a cold-frontal passage (“clouds lower and thicken as the warm front approaches”)', 'cold fronts typically move faster than warm fronts and can catch up to them', 'cold occlusion: the cold front overtakes the warm front; warm occlusions also described'] },
];

/** Extra `usedFor` lines for sources defined in src/shared/sources/sources.ts (sections re-read 2026-12-13). */
export const USED_FOR_EXTENSIONS: Record<string, string[]> = {
  'johnson-fundamentals-ee': [
    '§3.6 Series and Parallel Circuits: series resistances add; parallel conductances add; voltage divider v_out/v_in = R₂/(R₁+R₂)',
    '§3.8 Circuits with Capacitors and Inductors: RC dv_out/dt + v_out = v_in',
    '§3.11 Power in the Frequency Domain: P_ave = ½ Re(V Ī) = V_rms I_rms cos(φ−θ)',
    '§3.15 Formal Circuit Methods, Node Method: KCL written at each node with an unknown node voltage',
  ],
  'ellingson-2018-vol1': [
    '§7.5 (LibreTexts edition): field of an infinitely long straight wire H = φ̂ I/(2πρ) for ρ ≥ a, H = φ̂ Iρ/(2πa²) inside',
    '§7.6 (LibreTexts edition): deep inside a long, closely wound straight coil (l ≫ a, away from the ends) H ≈ ẑ NI/l',
  ],
  // W5 (re-fetched by the orchestrator 2026-12-13): cited by the continental-drift advanced level.
  'usgs-dynamic-earth': [
    'Historical perspective (historical.html): continental drift seriously considered from 1912 (Wegener); matching fossils on the coasts of South America and Africa; Glossopteris in now-polar regions and glacial deposits in now-warm regions; Harold Jeffreys argued correctly that it was physically impossible for a large mass of solid rock to plow through the ocean floor without breaking up',
  ],
};
