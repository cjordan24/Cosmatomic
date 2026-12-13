import type { Source } from '@/shared/sources/sources';

/**
 * Wave 4 sources (w4-bio-cell). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W4 commit.
 */
const V = '2026-12-13';
const KIMBALL_BIO = 'https://bio.libretexts.org/Bookshelves/Introductory_and_General_Biology/Biology_(Kimball)';
const KIMBALL_BIO_AUTHOR = 'John W. Kimball, credited on every page of the LibreTexts edition (affiliation given there: Tufts University and Harvard).';
const US_GOV = 'U.S. government work (public domain)';

export const SOURCES: (Source & { verifiedOn: string })[] = [
  {
    id: 'kimball-bio-membrane-transport', kind: 'book', verifiedOn: V,
    citation: 'Kimball, J. W. Biology (Kimball), §3.23 Diffusion, Active Transport and Membrane Channels. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).',
    title: 'Diffusion, Active Transport and Membrane Channels (Biology, Kimball §3.23)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/03%3A_The_Cellular_Basis_of_Life/3.23%3A_Diffusion_Active_Transport_and_Membrane_Channels`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: [
      'all cells acquire the molecules and ions they need from the extracellular fluid across the plasma membrane',
      'active transport moves molecules or ions against their concentration gradient, needs a transporter and energy, usually ATP; direct vs indirect active transport',
      'Na⁺/K⁺ ATPase pumps 3 Na⁺ out for 2 K⁺ in; cytosolic K⁺ up to 20× ECF, ECF Na⁺ up to 10× cytosol; helps make the interior negative; almost one-third of mitochondrial energy in animal cells runs this pump',
      'symport (Na⁺/glucose transporter in intestine and kidney) and antiport pumps driven by the Na⁺ gradient',
      'W5: lipid bilayer permeable to water and a few small uncharged molecules (O₂, CO₂) but not to ions or small hydrophilic molecules like glucose; patch clamp with a ~0.5 µm pipette shows channels open and close all-or-none; Neher and Sakmann, Nobel Prize 1991',
    ],
  },
  {
    id: 'kimball-bio-atp-synthase', kind: 'book', verifiedOn: V,
    citation: 'Kimball, J. W. Biology (Kimball), §4.6 ATP Synthase. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).',
    title: 'ATP Synthase (Biology, Kimball §4.6)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/04%3A_Cell_Metabolism/4.06%3A_ATP_Synthase`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['ATP synthase in the inner mitochondrial membrane; 3 to 4 protons per ATP; >100 ATP per second per complex; protons rotate Fo and its stalk (~6000 rpm), changing the head proteins so they make ATP from ADP and Pi'],
  },
  {
    id: 'kimball-bio-endosymbiosis', kind: 'book', verifiedOn: V,
    citation: 'Kimball, J. W. Biology (Kimball), §18.11 Endosymbiosis. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).',
    title: 'Endosymbiosis (Biology, Kimball §18.11)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/18%3A_Evolution/18.11%3A_Endosymbiosis`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: [
      'theory: mitochondria from an aerobic bacterium (probably related to rickettsias) in an archaeal host; chloroplasts from an endosymbiotic cyanobacterium in a mitochondria-containing host',
      'evidence: organelles arise only from preexisting ones; own bacteria-like circular genome without histones; bacteria-like protein synthesis (fMet start, streptomycin sensitivity)',
      'human mtDNA 16,569 bp encoding 2 rRNAs, 22 tRNAs, 13 polypeptides; >900 nuclear-encoded proteins imported',
      'secondary endosymbiosis: eukaryotes engulfing photosynthetic eukaryotes',
    ],
  },
  {
    id: 'kimball-bio-tumor-suppressors', kind: 'book', verifiedOn: V,
    citation: 'Kimball, J. W. Biology (Kimball), §12.4 Tumor Suppressor Genes. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).',
    title: 'Tumor Suppressor Genes (Biology, Kimball §12.4)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/12%3A_Cancer/12.04%3A_Tumor_Suppressor_Genes`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: [
      'unphosphorylated Rb binds E2F and blocks entry into S phase; phosphorylated Rb releases E2F',
      'p53 halts the cycle when DNA is damaged and triggers apoptosis if the damage cannot be repaired; p16INK4a inhibits Cdk4',
      'tumor suppressor alleles behave as recessives; oncogenes as dominants',
    ],
  },
  {
    id: 'kimball-bio-human-hormones', kind: 'book', verifiedOn: V,
    citation: 'Kimball, J. W. Biology (Kimball), §15.6.1 Human Hormones. Biology LibreTexts, CC BY 3.0 (read 2026-12-13).',
    title: 'Human Hormones (Biology, Kimball §15.6.1)', authors: 'J. W. Kimball', year: 'read 2026-12-13',
    institution: 'LibreTexts', url: `${KIMBALL_BIO}/15%3A_The_Anatomy_and_Physiology_of_Animals/15.06%3A_Hormones/15.6.01%3A_Human_Hormones`, license: 'CC BY 3.0', authorBio: KIMBALL_BIO_AUTHOR,
    usedFor: ['hormone levels held by homeostatic mechanisms: insulin lowers raised blood glucose and glucagon raises it; low blood Ca²⁺ stimulates and high Ca²⁺ suppresses parathyroid hormone; estrogen suppresses FSH'],
  },
  {
    id: 'mccarty-2025-cell-size', kind: 'report', verifiedOn: V,
    citation: 'McCarty, N. (2025) What Limits a Cell’s Size? Asimov Press, 26 March 2025. DOI: 10.62211/97to-41re.',
    title: 'What Limits a Cell’s Size?', authors: 'N. McCarty', year: 2025,
    institution: 'Asimov Press', url: 'https://press.asimov.com/articles/cell-size', doi: '10.62211/97to-41re', license: '© Asimov, Inc., all rights reserved (cited, not reproduced)', authorBio: null,
    usedFor: [
      'for a roughly spherical cell volume grows with the cube of the radius and surface with the square, so volume outgrows surface; elongated or donut shapes have higher ratios',
      'diffusion: a typical protein crosses a ~1 µm bacterium in ~0.01 s but takes more than six hours to move 1 cm',
      'red blood cells ~8 µm biconcave discs; Thiomargarita magnifica exceeds 1 cm by filling 65–80 % of its volume with a vacuole; compartmentalisation in eukaryotes',
    ],
  },
  {
    id: 'byui-homeostasis-explained', kind: 'report', verifiedOn: V,
    citation: 'Brigham Young University–Idaho. Homeostasis Explained (course reading, Module 1). content.byui.edu (read 2026-12-13).',
    title: 'Homeostasis Explained', authors: 'Brigham Young University–Idaho', year: 'n.d.',
    institution: 'Brigham Young University–Idaho', url: 'https://content.byui.edu/file/a236934c-3c60-4fe9-90aa-d343b3e3a640/1/module1/readings/homeo_explained.html', authorBio: null,
    usedFor: [
      'homeostasis: keeping relatively stable internal conditions while the outside changes; set points; Bernard (1854) and Cannon (1926, the name)',
      'receptor → control centre → effector; hypothalamus as temperature control centre; sweating and skin vessel dilation to cool, vessel constriction and shivering to warm',
      'set point for body temperature can rise temporarily in infection (fever)',
    ],
  },
  {
    id: 'byui-homeostasis-feedback', kind: 'report', verifiedOn: V,
    citation: 'Brigham Young University–Idaho. Homeostasis Feedback Response Loops (course reading, Module 1). content.byui.edu (read 2026-12-13).',
    title: 'Homeostasis Feedback Response Loops', authors: 'Brigham Young University–Idaho', year: 'n.d.',
    institution: 'Brigham Young University–Idaho', url: 'https://content.byui.edu/file/a236934c-3c60-4fe9-90aa-d343b3e3a640/1/module1/readings/homeo_feedback.html', authorBio: null,
    usedFor: [
      'negative feedback returns a variable toward its set point (sweating, blood glucose by insulin)',
      'positive feedback increases the deviation; usually a failing negative-feedback loop (severe blood loss), but useful in childbirth: oxytocin strengthens contractions, cervical stretch releases more oxytocin until birth',
    ],
  },
  {
    id: 'seer-body-functions', kind: 'report', verifiedOn: V,
    citation: 'National Cancer Institute. SEER Training Modules: Body Functions & Life Process. U.S. National Institutes of Health (read 2026-12-13).',
    title: 'SEER Training Modules: Body Functions & Life Process', authors: 'National Cancer Institute, SEER Program', year: 'read 2026-12-13',
    institution: 'National Cancer Institute, National Institutes of Health', url: 'https://training.seer.cancer.gov/anatomy/body/functions.html', license: US_GOV, authorBio: null,
    usedFor: ['homeostasis as a state of relative constancy of the internal environment; Claude Bernard’s observation; Walter Cannon named it and stressed that it “means a condition that may vary, but which is relatively constant”'],
  },
];
