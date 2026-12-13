import type { Source } from '@/shared/sources/sources';

/**
 * Wave 5 sources (w5-bio-cell). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W5 commit.
 */
const V = '2026-12-13';
const KIMBALL_BIO = 'https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)';
const KIMBALL_BIO_AUTHOR = 'John W. Kimball, credited on every page of the LibreTexts edition (affiliation given there: Tufts University and Harvard).';

const kimball = (id: string, section: string, title: string, path: string, usedFor: string[]): Source & { verifiedOn: string } => ({
  id, kind: 'book', verifiedOn: V,
  citation: `Kimball, J. W. Biology (Kimball), §${section} ${title}. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).`,
  title: `${title} (Biology, Kimball §${section})`, authors: 'J. W. Kimball', year: 'read 2026-12-13',
  institution: 'LibreTexts', url: `${KIMBALL_BIO}/${path}`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
  usedFor,
});

export const SOURCES: (Source & { verifiedOn: string })[] = [
  kimball('kimball-bio-cell-membranes', '3.2', 'Cell Membranes', '03%3A_The_Cellular_Basis_of_Life/3.02%3A_Cell_Membranes', [
    'membrane lipids mainly phospholipids (e.g. phosphatidyl ethanolamine) in a bilayer, tails facing each other; substantial cholesterol among the tails',
    'transmembrane proteins cross the bilayer once or several times; G-protein-coupled receptors (peptide-hormone and odor receptors) cross seven times; in-bilayer segment mainly hydrophobic amino acids, usually an α-helix so peptide C=O and N–H bond to each other; outward-facing parts usually glycoproteins',
    'peripheral proteins attached noncovalently to exposed parts of integral proteins',
    'some membrane proteins move freely, others are tethered to cytoskeleton (actin) or extracellular matrix (collagen); integral proteins cannot pass tight junctions',
  ]),
  kimball('kimball-bio-nucleus', '3.3', 'The Nucleus', '03%3A_The_Cellular_Basis_of_Life/3.03%3A_The_Nucleus', [
    'nuclear envelope: two membranes whose lumen is continuous with the ER; thousands of nuclear pore complexes built from nucleoporins; active transport needing energy and cargo-specific carriers; nuclear localization sequence (import) and nuclear export sequence (export)',
    'nucleolus makes 28S, 18S and 5.8S rRNA',
    'electron micrograph of chromatin shows nucleosomes as “beads on a string”; chromosome-specific fluorescent stains label two nuclear regions (chromosome territories)',
  ]),
  kimball('kimball-bio-ribosomes', '3.4', 'Ribosomes', '03%3A_The_Cellular_Basis_of_Life/3.04%3A_Ribosomes', [
    'ribosomes about 20 nm, resolved only by electron microscope',
    'free ribosomes make cytosolic proteins; ER-bound ribosomes make proteins for secretion, plasma membrane and lysosomes, pushed into the ER lumen as made, then processed in the Golgi',
    'S value = sedimentation coefficient, the rate at which particles are spun down in the ultracentrifuge; S values not additive; bacterial 70S (50S + 30S), eukaryotic 80S (60S + 40S), mitochondrial 55S; mitochondrial ribosomes make 13 inner-membrane proteins',
  ]),
  kimball('kimball-bio-endoplasmic-reticulum', '3.5', 'Endoplasmic Reticulum', '03%3A_The_Cellular_Basis_of_Life/3.05%3A_Endoplasmic_Reticulum', [
    'growing polypeptide inserted into the RER membrane; secreted proteins enter the lumen, transmembrane proteins stay in the membrane; extensive (mainly N-linked) glycosylation in the lumen',
    'SER lacks ribosomes; major function lipid synthesis, including steroids',
  ]),
  kimball('kimball-bio-calvin-cycle', '4.7', 'Photosynthesis - Pathway of Carbon Fixation', '04%3A_Cell_Metabolism/4.07%3A_Photosynthesis_-_Pathway_of_Carbon_Fixation', [
    'overall equation 6CO₂ + 12H₂O → C₆H₁₂O₆ + 6H₂O + 6O₂',
    'RuBisCO adds CO₂ to ribulose bisphosphate; six-carbon product splits into two 3-phosphoglyceric acid (PGA); ATP phosphorylates and NADPH reduces PGA to PGAL, starting material for glucose and fructose; all in the stroma (Calvin cycle)',
    'Calvin group: Scenedesmus given ¹⁴CO₂ for varying times, extracts separated by paper chromatography, labelled compounds found by autoradiography; at 10 s most label in 3-phosphoglyceric acid; ¹⁴C in glucose within 30 s',
  ]),
  kimball('kimball-bio-light-reactions', '4.8', 'Photosynthesis - The Role of Light', '04%3A_Cell_Metabolism/4.08%3A_Photosynthesis_-_The_Role_of_Light', [
    'water splitting 2H₂O → 4e⁻ + 4H⁺ + O₂',
    'antenna pigments pass energy to reaction centres P680 (PSII) and P700 (PSI); one photon removes one electron from P680, which then takes electrons from water; four events release one O₂ and four H⁺',
    'electrons via plastoquinone to cytochrome b6/f (pumps H⁺ into thylakoid interior), plastocyanin to P700, ferredoxin to NADP⁺ → NADPH (Z-scheme); protons leave only through ATP synthase (chemiosmosis)',
    'each CO₂ fixed needs 2 NADPH and 3 ATP; proton shortfall of linear flow; cyclic photophosphorylation proposed to fill it',
  ]),
  kimball('kimball-bio-stem-cells', '14.7', 'Stem Cells', '14%3A_Embryonic_Development_and_its_Regulation/14.07%3A_Stem_Cells', [
    'stem cell divides to two stem cells or one stem cell plus a differentiating daughter; the deciding mechanism is unknown',
    'totipotent (fertilized egg and about the first four cleavage cells; any cell type plus extraembryonic membranes; “totipotent stem cell” a misnomer), pluripotent (any body cell, probably not trophoblast-derived placenta), multipotent (few types, e.g. bone-marrow blood cells)',
    'mouse/rat ES cells form chimeras after blastocyst injection, enter the germline, and form teratomas with all three germ layers in SCID mice',
    'iPSCs: 2007 mouse fibroblasts reprogrammed with c-Myc, Sox2, Oct3/4, Klf4; human 2007 with the same four (Yamanaka lab) or SOX2, OCT4, NANOG, LIN28 (Thomson lab); human iPSCs carry mutations and epigenetic (DNA methylation) differences absent in ES cells, some seen in cancer cells',
  ]),
  kimball('kimball-bio-transcription', '6.2', 'The Transcription of DNA into RNA', '06%3A_Gene_Expression/6.02%3A_The_Transcription_of_DNA_into_RNA', [
    'RNA polymerase reads the template 3′→5′ and synthesises RNA 5′→3′ from ribonucleoside triphosphates; U inserted opposite A',
    'transcription factors bind promoter sites, usually on the 5′ side of the gene, and recruit RNA polymerase',
    'Pol I: 28S/18S/5.8S rRNA precursor; Pol II: protein-coding genes (mRNA) and snRNA; Pol III: 5S rRNA and all tRNAs',
    'pre-mRNA processing: modified-guanine 5′ cap, poly(A) tail, spliceosomes remove introns and join exons; 92–94 % of human genes give alternatively spliced pre-mRNAs',
    'non-coding RNAs estimated at about three-quarters of nuclear transcription',
  ]),
  kimball('kimball-bio-translation', '6.4', 'The Translation of RNA into Proteins', '06%3A_Gene_Expression/6.04%3A_The_Translation_of_RNA_into_Proteins', [
    'aminoacyl-tRNA synthetases (20) attach each amino acid to its tRNA; anticodon pairs antiparallel with codon; wobble at the third position',
    'small subunit scans from the 5′ end to AUG; initiator tRNA (Met in eukaryotes, fMet in bacteria) in the P site; aminoacyl-tRNA enters the A site with an elongation factor and GTP; stop codons have no tRNA and are recognised by release factors; polysomes',
  ]),
  kimball('kimball-bio-ests', '6.6', 'Expressed Sequence Tags', '06%3A_Gene_Expression/6.06%3A_Expressed_Sequence_Tags', [
    'mRNA from a tissue copied by reverse transcriptase into intron-free cDNA; 200–500 nucleotides at each end sequenced (ESTs) and matched to the genome, showing which genes are expressed',
  ]),
];
