/**
 * Phase 32, Stage 9: coverage of the biologic mode's routes (one row per route or tab). See src/modes/modeCoverage.ts.
 *
 * Rows marked '3d' open the route's Stage 9 3D view (src/modes/biologic/s9/, `do=3d`) or a Stage 8 experience; each
 * names its Life experiment (src/modes/sim/life/modes/biologic.ts). tests/science/phase32-s9-biologic.test.ts checks
 * that every '3d' row here has a matching 3D view spec with the same Life id.
 */
import type { ModeCoverageRow } from '@/modes/modeCoverage';

type R = [route: string, entry: string, title: string, action: string, life: string];
const s9 = (rows: R[]): ModeCoverageRow[] => rows.map(([route, entry, title, action, life]) => ({ mode: 'biologic', route, title, entry, action, scene: '3d', life, status: 'covered' }));

export const COVERAGE_BIOLOGIC: ModeCoverageRow[] = [
  ...s9([
    ['atlas', '#/biologic/?do=3d', 'Scale of life (the mode’s index, #/biologic)', 'pick two items → spheres at true relative size; ratio', 'biologic-atlas'],
    ['molecules?tab=amino', '#/biologic/molecules?tab=amino&do=3d', 'Biomolecules · amino acids', 'pick a molecule, hide hydrogens → atoms, bonds, counts', 'biologic-molecules-amino'],
    ['molecules?tab=nucleic', '#/biologic/molecules?tab=nucleic&do=3d', 'Biomolecules · nucleic-acid parts', 'pick a molecule, hide hydrogens → atoms, bonds, counts', 'biologic-molecules-nucleic'],
    ['molecules?tab=carbs', '#/biologic/molecules?tab=carbs&do=3d', 'Biomolecules · sugars', 'pick a molecule, hide hydrogens → atoms, bonds, counts', 'biologic-molecules-carbs'],
    ['molecules?tab=lipids', '#/biologic/molecules?tab=lipids&do=3d', 'Biomolecules · lipids', 'pick a molecule, hide hydrogens → atoms, bonds, counts', 'biologic-molecules-lipids'],
    ['molecules?tab=code', '#/biologic/molecules?tab=code&do=3d&aa=L', 'Genetic code', 'pick amino acid and code → codons lit in a 4×4×4 cube; count', 'biologic-molecules-code'],
    ['proteins', '#/biologic/proteins?do=3d&id=4HHB', 'Protein and DNA structures', 'pick structure, highlight helix/strand → trace and fractions', 'biologic-proteins'],
    ['cells?tab=compare', '#/biologic/cells?tab=compare&do=3d', 'Cells · eukaryote and prokaryote', 'change diameters → spheres to scale; volume ratio', 'biologic-cells-compare'],
    ['cells?tab=scaling', '#/biologic/cells?tab=scaling&do=3d', 'Cells · size and surface', 'change diameter → scale bar; S/V', 'biologic-cells-scaling'],
    ['membranes?tab=potential', '#/biologic/membranes?tab=potential&do=3d', 'Membranes · membrane potential', 'change permeability state / outside / T → ion columns; V_m', 'biologic-membranes-potential'],
    ['membranes?tab=bilayer', '#/biologic/membranes?tab=bilayer&do=3d', 'Membranes · lipid bilayer', 'isolate a leaflet, resize the patch → lipids drawn (schematic)', 'biologic-membranes-bilayer'],
    ['transport?tab=diffusion', '#/biologic/transport?tab=diffusion&do=3d', 'Transport · diffusion', 'molecule and time → 200 walkers; rms distance, escapes', 'biologic-transport-diffusion'],
    ['transport?tab=osmosis', '#/biologic/transport?tab=osmosis&do=3d', 'Transport · osmosis', 'concentration, temperature → water column; π', 'biologic-transport-osmosis'],
    ['transport?tab=enzymes', '#/biologic/transport?tab=enzymes&do=3d', 'Transport · enzyme kinetics', '[S], k → bound enzymes of 100; V', 'biologic-transport-enzymes'],
    ['plants?tab=photosynthesis', '#/biologic/plants?tab=photosynthesis&do=3d', 'Plants · photosynthesis', 'wavelength → marker over spectrum; photon energy, nearest peak', 'biologic-plants-photosynthesis'],
    ['plants?tab=microbes', '#/biologic/plants?tab=microbes&do=3d', 'Plants · microorganisms', 'pick a microbe → neighbours to scale; ratios', 'biologic-plants-microbes'],
    ['body', '#/biologic/body?do=3d&sel=heart', 'Human body (measured organ boxes)', 'pick and isolate an organ → its BodyParts3D box; size, volume', 'biologic-body'],
    ['movement?tab=bones', '#/biologic/movement?tab=bones&do=3d', 'Movement · bones', 'division, bone type → highlighted count, shape, quote', 'biologic-movement-bones'],
    ['movement?tab=muscle', '#/biologic/movement?tab=muscle&do=3d', 'Movement · muscle', 'load → block, speed arrow, power bar; Hill values', 'biologic-movement-muscle'],
    ['circulation?tab=heart', '#/biologic/circulation?tab=heart&do=3d', 'Circulation · heart', 'heart rate → beat volume cylinder; stroke volume, cycle', 'biologic-circulation-heart'],
    ['circulation?tab=flow', '#/biologic/circulation?tab=flow&do=3d', 'Circulation · flow in tubes', 'diameter ratio → tube and flow markers; (D₂/D₁)⁴', 'biologic-circulation-flow'],
    ['circulation?tab=blood', '#/biologic/circulation?tab=blood&do=3d', 'Circulation · blood', 'pick a location → its share of 100 drops; litres', 'biologic-circulation-blood'],
    ['circulation?tab=lungs', '#/biologic/circulation?tab=lungs&do=3d', 'Circulation · lungs', 'minutes, rate → breath discs; counts', 'biologic-circulation-lungs'],
    ['nerves?tab=spike', '#/biologic/nerves?tab=spike&do=3d', 'Nerves · action potential', 'stimulus, temperature → V and gate ribbons; fires, peak', 'biologic-nerves-spike'],
    ['nerves?tab=conduction', '#/biologic/nerves?tab=conduction&do=3d', 'Nerves · conduction', 'axon radius, R₂ → fibre and distance marker; θ', 'biologic-nerves-conduction'],
    ['systems?tab=urinary', '#/biologic/systems?tab=urinary&do=3d', 'Organ systems · kidneys', 'hours → filtered and urine tanks; litres, share', 'biologic-systems-urinary'],
    ['systems?tab=digestive', '#/biologic/systems?tab=digestive&do=3d', 'Organ systems · digestion', 'food class → schematic chain and its units; NIDDK statement', 'biologic-systems-digestive'],
    ['systems?tab=skin', '#/biologic/systems?tab=skin&do=3d', 'Organ systems · skin', 'site, dermis → layers to scale; thickness, share', 'biologic-systems-skin'],
    ['systems?tab=reproductive', '#/biologic/systems?tab=reproductive&do=3d', 'Organ systems · reproduction', 'birth / puberty → oocyte tokens; decline', 'biologic-systems-reproductive'],
    ['zoom', '#/biologic/zoom?do=3d', 'From the body to a molecule', 'view width → nested objects at quoted sizes; what is in view', 'biologic-zoom'],
    ['senses?tab=eye', '#/biologic/senses?tab=eye&do=3d', 'Senses · the eye', 'object size, distance, pupil → rays and image; size, blur', 'biologic-senses-eye'],
    ['senses?tab=colour', '#/biologic/senses?tab=colour&do=3d', 'Senses · colour', 'pick a peak → pin over the spectrum; λ, photon energy', 'biologic-senses-colour'],
    ['senses?tab=hearing', '#/biologic/senses?tab=hearing&do=3d', 'Senses · hearing', 'level → stack of tenfold discs; intensity', 'biologic-senses-hearing'],
    ['senses?tab=ecg', '#/biologic/senses?tab=ecg&do=3d', 'Senses · heart signals', 'axis angle → dipole and lead projections; I, II, III', 'biologic-senses-ecg'],
    ['imaging?tab=tissue', '#/biologic/imaging?tab=tissue&do=3d', 'Imaging · radio and tissue', 'tissue, frequency → fading wave in a slab; skin depth', 'biologic-imaging-tissue'],
    ['imaging?tab=microscope', '#/biologic/imaging?tab=microscope&do=3d', 'Imaging · microscopes', 'λ, aperture, illumination → resolved pairs; Abbe limit', 'biologic-imaging-microscope'],
    ['imaging?tab=xray', '#/biologic/imaging?tab=xray&do=3d', 'Imaging · X-rays', 'energy, thickness → beams after five slabs; transmission', 'biologic-imaging-xray'],
    ['imaging?tab=ultrasound', '#/biologic/imaging?tab=ultrasound&do=3d', 'Imaging · ultrasound', 'tissues, depth, frequency → echo beam; intensity, echo time', 'biologic-imaging-ultrasound'],
    ['imaging?tab=mri', '#/biologic/imaging?tab=mri&do=3d', 'Imaging · MRI', 'field → spin phase after 10 ns; Larmor frequency', 'biologic-imaging-mri'],
    ['imaging?tab=compare', '#/biologic/imaging?tab=compare&do=3d', 'Imaging · compare', 'pick a method → wavelength pin on a log axis; ratio', 'biologic-imaging-compare'],
    // Stage 8 leading experiences (built then; recorded here)
    ['zoom?do=journey', '#/biologic/zoom?do=journey', 'Heart → vessel → blood cell (Stage 8)', 'zoom / step → scene, scale bar, ratio; return to the same heart part', 'biologic-journey'],
    ['cells?do=division', '#/biologic/cells?do=division', 'Cell division in 3D (Stage 8)', 'stage, tissue, damage → chromosomes; counts, checkpoint', 'biologic-division'],
  ]),
  {
    mode: 'biologic', route: 'body?do=coverage', title: 'Anatomy coverage table (Stage 8)', entry: '#/biologic/body?do=coverage&sp=mouse',
    action: 'animal, system → table rows and counts', scene: '2d', life: 'biologic-coverage', status: 'partial',
    note: 'A table by design. It records the gap the brief asks about: no verified species-specific 3D anatomy exists in the app, so multi-species anatomy (mouse and other mammals) stays open; human meshes are never rescaled to stand in for another species.',
  },
  {
    mode: 'biologic', route: 'zoom?animal', title: 'Life zoom for eight animals (Phase 29)', entry: '#/biologic/zoom?animal=mouse',
    action: 'zoom / select a structure → schematic 2D sizes', scene: '2d', life: null, status: 'partial',
    note: 'Quoted sizes drawn as 2D schematics; no species-specific 3D models exist (no new anatomy assets in Stage 9), so no 3D scene and no own Life experiment.',
  },
  {
    mode: 'biologic', route: 'systems?tab=endocrine', title: 'Organ systems · hormones', entry: '#/biologic/systems?tab=endocrine',
    action: 'read quoted statements (SEER)', scene: '2d', life: 'biologic-systems-endocrine', status: 'partial',
    note: 'Quoted text only: the app holds no gland positions, sizes or hormone quantities from an allowed source, so a 3D scene would be invented. Life experiment wired; no 3D.',
  },
  {
    mode: 'biologic', route: 'systems?tab=blood', title: 'Organ systems · blood and lymph', entry: '#/biologic/systems?tab=blood',
    action: 'read quoted statements (SEER)', scene: '2d', life: 'biologic-systems-blood', status: 'partial',
    note: 'Quoted text only (no counts or geometry in the app’s sources); the blood volumes have a 3D view under circulation?tab=blood. Life experiment wired; no 3D here.',
  },
];
