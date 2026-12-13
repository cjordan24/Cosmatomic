import type { Concept } from '../schema';

/**
 * T-B2 — life-science concepts, written for Voyager Ventures (not quotations).
 * Numbers in text come from the cited sources (src/shared/knowledge/sources/biology.ts or
 * src/shared/sources/sources.ts). Simplifications are labelled as such; open research sits in
 * `openQuestions`.
 */

const BIO = 'biology' as const;
const T = {
  structure: ['biology', 'cell-biology', 'cell-structure'],
  membranes: ['biology', 'cell-biology', 'membranes-transport'],
  energy: ['biology', 'cell-biology', 'cell-energy'],
  reproduction: ['biology', 'cell-biology', 'cell-reproduction'],
  biomolecules: ['biology', 'molecular-biology', 'biomolecules'],
  dna: ['biology', 'molecular-biology', 'dna-genes'],
  expression: ['biology', 'molecular-biology', 'gene-expression'],
  inheritance: ['biology', 'genetics', 'inheritance'],
  popgen: ['biology', 'genetics', 'population-genetics'],
  selection: ['biology', 'evolution', 'natural-selection'],
  evidence: ['biology', 'evolution', 'evidence-for-evolution'],
  diversity: ['biology', 'evolution', 'diversity-of-life'],
  populations: ['biology', 'ecology', 'population-ecology'],
  ecosystems: ['biology', 'ecology', 'ecosystems'],
  systems: ['biology', 'organisms', 'organ-systems'],
  nerves: ['biology', 'organisms', 'nervous-system'],
  plants: ['biology', 'organisms', 'plant-biology'],
};

const V = {
  cells: { label: 'Cells', route: '#/biologic/cells' },
  cellScaling: { label: 'Cell size and scaling', route: '#/biologic/cells?tab=scaling' },
  membranes: { label: 'Membranes', route: '#/biologic/membranes' },
  bilayer: { label: 'Lipid bilayer', route: '#/biologic/membranes?tab=bilayer' },
  potential: { label: 'Membrane potential', route: '#/biologic/membranes?tab=potential' },
  diffusion: { label: 'Diffusion', route: '#/biologic/transport?tab=diffusion' },
  osmosis: { label: 'Osmosis', route: '#/biologic/transport?tab=osmosis' },
  enzymes: { label: 'Enzyme kinetics', route: '#/biologic/transport?tab=enzymes' },
  nerves: { label: 'Nerve impulse', route: '#/biologic/nerves?tab=spike' },
  conduction: { label: 'Nerve conduction', route: '#/biologic/nerves?tab=conduction' },
  photosynthesis: { label: 'Photosynthesis', route: '#/biologic/plants?tab=photosynthesis' },
  microbes: { label: 'Microbes', route: '#/biologic/plants?tab=microbes' },
  nucleic: { label: 'Nucleic acids', route: '#/biologic/molecules?tab=nucleic' },
  code: { label: 'The genetic code', route: '#/biologic/molecules?tab=code' },
  proteins: { label: 'Protein structures', route: '#/biologic/proteins' },
  systems: { label: 'Organ systems', route: '#/biologic/systems' },
  body: { label: 'Human body', route: '#/biologic/body' },
  zoom: { label: 'Scale of life', route: '#/biologic/zoom' },
  oceans: { label: 'Oceans, ice and biomes', route: '#/meteorology/oceans' },
};

export const CONCEPTS: Concept[] = [
  // ═══════════════════════════ CELL STRUCTURE ═══════════════════════════
  {
    slug: 'cell-types-prokaryote-eukaryote',
    title: 'Prokaryotic and eukaryotic cells',
    aliases: ['cell types', 'prokaryotes vs eukaryotes', 'cell theory'],
    discipline: BIO, taxonomy: T.structure,
    summary: 'Cells are the basic building blocks of living things: prokaryotes lack a nucleus; eukaryotes keep DNA in a nucleus and have membrane-bound organelles.',
    levels: {
      foundational: { body: [
        'A cell is a tiny bag of gel-like fluid (cytoplasm) wrapped in a thin skin (the plasma membrane), which controls what passes in and out.',
        'There are two basic designs. Prokaryotes, such as the bacteria in yogurt, have no nucleus (no inner compartment for their DNA). Eukaryotes, including plants and animals, keep their DNA in a nucleus and have membrane-bound organelles.',
      ] },
      intermediate: { body: [
        'Both kinds of cell have a plasma membrane, cytoplasm and ribosomes, but prokaryotic ribosomes are smaller (70S) than eukaryotic ones (80S). Prokaryotes (Bacteria and Archaea) keep their DNA in a nucleoid region, not a membrane-bound nucleus; most have a cell wall, and some have a capsule or flagella.',
        'Eukaryotic cells have a nucleus, membrane-bound organelles and linear chromosomes. They are usually much larger.',
      ] },
      advanced: { body: [
        'Size matters because every material in a cell must reach the membrane to be exchanged, and diffusion works only over short distances.',
        'The two-category split is a simplification: Archaea and Bacteria both lack a nucleus, but they differ so much that they must have had a long, independent evolutionary history.',
      ] },
    },
    analogy: { text: 'A prokaryote is a one-room workshop with the blueprints on the bench; a eukaryote is a factory with a locked archive (nucleus) and separate departments (organelles).', limits: 'Cells are not designed and have no managers; the “rooms” are membranes, and prokaryotes have no such membrane-enclosed rooms at all.' },
    examples: ['Lactobacillus, a yogurt-making bacterium (a prokaryote), beside a human cell (a eukaryote).'],
    misconceptions: [
      { claim: 'Bacteria are just small, simple versions of our cells.', correction: 'Prokaryotes are built differently, not just smaller: their ribosomes, flagella and chromosome differ from those of eukaryotes.' },
    ],
    prerequisites: [],
    related: ['eukaryotic-organelles', 'cell-size-surface-volume', 'endosymbiotic-theory', 'cell-membrane-structure'],
    simulations: [],
    views: [V.cells, V.zoom, V.microbes],
    terms: ['prokaryote', 'eukaryote', 'ribosome'],
    sources: ['nhgri-glossary', 'seer-cell-structure', 'nhgri-gg-cell', 'kimball-bio-bacteria',
      'umd-bsci223-prokaryotic-vs-eukaryotic'],
    keywords: ['bacteria', 'archaea', 'nucleoid', 'cell wall'],
  },
  {
    slug: 'eukaryotic-organelles',
    title: 'Organelles of the eukaryotic cell',
    aliases: ['organelles', 'cell organelles', 'parts of a cell'],
    discipline: BIO, taxonomy: T.structure,
    summary: 'Organelles are compartments with set jobs: the nucleus stores DNA, mitochondria make ATP, the ER and Golgi build and ship proteins and lipids.',
    levels: {
      foundational: { body: [
        'An organelle (“little organ”) is a specialized structure inside a cell with a defined function, the way a kitchen, office and post room each do one job in a building.',
        'The nucleus stores the DNA instructions. Ribosomes build proteins. Mitochondria release energy from food. The endoplasmic reticulum (ER) and Golgi apparatus build, package and ship products. Lysosomes break down waste.',
      ] },
      intermediate: { body: [
        'The nucleus holds chromosomes and its nucleolus assembles ribosomal subunits. Rough ER (studded with ribosomes) makes proteins destined for secretion or for the membranes of the cell and other organelles; the Golgi helps them mature, packs them up and sends them to their final destinations. Smooth ER makes lipids. Lysosomes use powerful enzymes and acids to chip molecules into their component parts, which the cell mostly recycles.',
        'Mitochondria are the organelles where ATP, the main energy source in the body, is made.',
      ] },
      advanced: { body: [
        'Passage of molecules in and out of the nucleus is controlled by nuclear pore complexes. The nuclear envelope is two membranes whose lumen is continuous with that of the ER, so the “rooms” are not fully separate. Thousands of nuclear pore complexes, built from proteins called nucleoporins, perforate it. Transport through them needs energy and cargo-specific carriers: proteins bound for the nucleus carry a nuclear localization sequence, and molecules leaving carry a nuclear export sequence.',
        'Free ribosomes make proteins used in the cytosol. Ribosomes on the rough ER make proteins for secretion, the plasma membrane and lysosomes, pushing them into the ER as they are made. There the proteins are extensively glycosylated (mainly N-linked) before processing in the Golgi. The smooth ER lacks ribosomes; its major job is making lipids, including steroids.',
        'Ribosomes, about 20 nm across, can be resolved only with an electron microscope. They are classed by how fast they sediment in an ultracentrifuge, by their S value (sedimentation coefficient): 80S in the eukaryotic cytosol (60S + 40S subunits), 70S in bacteria and 55S in mitochondria. S values are not additive, which is why the subunits do not sum to the whole. Electron micrographs also show chromatin as nucleosome “beads on a string”, and chromosome-specific fluorescent stains show each chromosome occupying its own territory in the nucleus.',
      ] },
    },
    analogy: { text: 'Organelles are departments of a factory: archive (nucleus), assembly lines (ribosomes, ER), shipping (Golgi), power plant (mitochondria), recycling (lysosomes).', limits: 'Organelles are not sealed rooms: the Golgi receives new proteins and lipids from the ER and ships them on to their destinations.' },
    misconceptions: [
      { claim: 'Plant cells do not have mitochondria because they have chloroplasts.', correction: 'Plant cells have both: all contain mitochondria for aerobic respiration, and cells in green parts also have chloroplasts for photosynthesis.' },
    ],
    prerequisites: ['cell-types-prokaryote-eukaryote'],
    related: ['endosymbiotic-theory', 'cellular-respiration', 'photosynthesis', 'gene-expression-central-dogma'],
    simulations: [],
    views: [V.cells],
    terms: ['organelle', 'cell-nucleus', 'mitochondrion', 'chloroplast', 'ribosome'],
    sources: ['seer-cell-structure', 'nigms-biobeat-organelles-2021', 'nhgri-glossary', 'nigms-glossary', 'kimball-bio-nucleus', 'kimball-bio-ribosomes', 'kimball-bio-endoplasmic-reticulum', 'saps-misconceptions-biology'],
    keywords: ['golgi', 'endoplasmic reticulum', 'lysosome', 'vacuole', 'peroxisome', 'cell wall'],
  },
  {
    slug: 'cell-size-surface-volume',
    title: 'Why cells are small: surface area to volume',
    aliases: ['surface area to volume ratio', 'SA:V', 'cell size limit'],
    discipline: BIO, taxonomy: T.structure,
    summary: 'As a cell grows its volume rises faster than its surface, so the membrane eventually cannot supply it; this limits cell size.',
    levels: {
      foundational: { body: [
        'Everything a cell takes in or gets rid of must cross its surface, the membrane. As a cell grows, its volume (the part that needs supplying) grows faster than its surface, so a big cell has less surface for its size.',
        'Inside the cell, molecules mostly get around by diffusion, which is fast over tiny distances and very slow over long ones. Both facts help explain why cells are so small.',
      ] },
      intermediate: { body: [
        'For a roughly spherical cell, volume grows with the cube of the radius and surface area with its square, so the surface-to-volume ratio falls as the cell gets bigger. Elongated or donut-shaped cells have a higher surface-to-volume ratio than a roughly spherical cell.',
        'Diffusion sets a second limit: a typical protein crosses a bacterium about 1 µm wide in roughly 0.01 s, but would take more than six hours to move 1 cm.',
      ] },
      advanced: { body: [
        'Shapes and structures show the trade-off. Red blood cells, about 8 µm across, are biconcave discs, which gives them more surface without more volume. Eukaryotic cells can be larger partly because organelles split them into compartments that keep reacting molecules close together.',
        'The giant bacterium Thiomargarita magnifica can exceed 1 cm by filling 65–80 % of its volume with an empty vacuole, which pushes its working molecules to the edge and keeps diffusion distances short.',
      ] },
    },
    equations: [
      { expr: 'A ∝ r²,  V ∝ r³,  so A/V ∝ 1/r', name: 'Sphere: how surface area and volume scale with radius',
        variables: [{ symbol: 'A', meaning: 'surface area', unit: 'm²' }, { symbol: 'V', meaning: 'volume', unit: 'm³' }, { symbol: 'r', meaning: 'radius', unit: 'm' }],
        validity: 'Holds only for roughly spherical cells; elongated or donut-shaped cells have a higher surface area-to-volume ratio.' },
    ],
    examples: ['Red blood cells: ~8 µm biconcave discs.', 'Thiomargarita magnifica: a bacterium over 1 cm wide, mostly vacuole.'],
    analogy: { text: 'A town supplied only by roads at its boundary: as the town grows, the population to feed grows faster than the border.', limits: 'Cell sizes are not fixed, even within a single species, and cells use internal compartments, so the limit is soft, not a fixed maximum size.' },
    prerequisites: ['cell-types-prokaryote-eukaryote'],
    related: ['membrane-diffusion-osmosis', 'cell-cycle'],
    simulations: ['diffusion-osmosis'],
    views: [V.cellScaling, V.diffusion],
    terms: ['surface-area-to-volume-ratio'],
    sources: ['mccarty-2025-cell-size', 'kimball-bio-membrane-transport'],
  },
  {
    slug: 'endosymbiotic-theory',
    title: 'Endosymbiotic origin of mitochondria and chloroplasts',
    aliases: ['endosymbiosis', 'endosymbiotic theory'],
    discipline: BIO, taxonomy: T.structure,
    summary: 'Mitochondria and chloroplasts are thought to descend from bacteria that came to live inside ancestral host cells.',
    levels: {
      foundational: { body: [
        'Mitochondria and chloroplasts carry their own DNA, and it resembles the DNA of bacteria. The endosymbiosis theory says mitochondria evolved from an aerobic bacterium living within a host cell, and chloroplasts from a cyanobacterium living within a host cell that already had mitochondria.',
      ] },
      intermediate: { body: [
        'The theory traces mitochondria to an aerobic bacterium, probably related to the rickettsias, and the chloroplasts of red algae, green algae and plants to a cyanobacterium living inside a host cell that already had mitochondria.',
        'Evidence: both organelles arise only from pre-existing ones; each has its own genome, a single circular DNA molecule without histones, like a bacterium’s; and each has its own protein-making machinery that resembles bacteria’s more than the eukaryotic cytoplasm’s.',
      ] },
      advanced: { body: [
        'Antibiotics such as streptomycin that block bacterial protein synthesis also block it inside mitochondria and chloroplasts but not in the cytoplasm, and organelle proteins start with fMet as bacterial proteins do.',
        'Nuclear genes encode some of the proteins that mitochondria and chloroplasts are made of. Human mitochondrial DNA has 16,569 base pairs coding for 2 rRNAs, 22 tRNAs and 13 polypeptides, while more than 900 proteins made from nuclear genes are imported. Some algae got their chloroplasts by secondary endosymbiosis, engulfing an already photosynthetic eukaryote.',
      ] },
    },
    examples: ['Cryptomonad algae keep a nucleomorph, the shrunken nucleus of an engulfed red alga (secondary endosymbiosis).'],
    openQuestions: ['The order of events in early eukaryote origin (which host, and whether mitochondria came before or after other eukaryotic features) is an active research question.'],
    prerequisites: ['eukaryotic-organelles'],
    related: ['cell-types-prokaryote-eukaryote', 'cellular-respiration', 'photosynthesis'],
    simulations: [],
    views: [V.cells],
    terms: ['endosymbiosis', 'mitochondrion', 'chloroplast'],
    sources: ['kimball-bio-endosymbiosis', 'kimball-bio-respiration', 'poole-gribaldo-2014-eukaryote-origins'],
  },

  // ═══════════════════════════ MEMBRANES AND TRANSPORT ═══════════════════════════
  {
    slug: 'cell-membrane-structure',
    title: 'Cell membrane structure (fluid mosaic model)',
    aliases: ['plasma membrane', 'cell membrane', 'fluid mosaic model', 'lipid bilayer'],
    discipline: BIO, taxonomy: T.membranes,
    summary: 'The cell membrane is a semi-fluid double layer of phospholipids, with proteins and cholesterol, and sugar chains (glycans) attached to some lipids and proteins.',
    levels: {
      foundational: { body: [
        'Every cell is wrapped in a membrane, a skin only two molecules thick. Each molecule, a phospholipid, has a head that likes water and a tail that avoids it, so in water they line up with their tails facing one another and their heads pointing outward, like soap forming a bubble.',
        'Proteins in this oily sheet act as channels and pumps that move ions and other molecules, and some carry sugar chains that help with cell communication. The membrane is semi-fluid: some proteins float about freely, while others are tethered in place.',
      ] },
      intermediate: { body: [
        'Membranes are semi-fluid barriers made mainly of lipids and proteins; cholesterol helps regulate stiffness, and attached carbohydrate chains (glycans) take part in communication. Phospholipids are amphiphilic: hydrophilic heads face the water inside and outside the cell, hydrophobic tails face each other.',
        'Transmembrane proteins cross the lipid bilayer; peripheral proteins are more loosely attached, usually noncovalently to protruding parts of integral membrane proteins. Cholesterol is a lipid often present in membranes that helps regulate their stiffness. Some lipids and many membrane proteins have attached glycans, carbohydrate chains that stick out from the cell surface and play a role in protection and communication.',
      ] },
      advanced: { body: [
        'Membrane lipids are mainly phospholipids, such as phosphatidyl ethanolamine, with substantial cholesterol tucked among the tails. A transmembrane protein’s chain crosses the bilayer once or several times; G-protein-coupled receptors, such as many peptide-hormone and odour receptors, cross it seven times. The segment inside the bilayer is mostly hydrophobic amino acids, usually coiled into an α-helix so that the polar C=O and N–H groups of the peptide bonds bond to each other instead of facing the oily core. Parts outside the bilayer are hydrophilic, and outward-facing parts are usually glycoproteins. Peripheral proteins attach noncovalently to the exposed parts of integral proteins.',
        '“Fluid” is a simplification. Some membrane proteins drift freely, but others are tethered to the cytoskeleton (for example actin filaments) on the inner face or to extracellular matrix such as collagen on the outer face, and integral proteins cannot pass the tight junctions between epithelial cells.',
        'The bare bilayer lets water and a few small uncharged molecules such as O₂ and CO₂ through, but not ions such as Na⁺, K⁺ and Ca²⁺, or glucose; selective channel proteins provide their paths. The patch-clamp technique presses a pipette with an opening of about 0.5 µm against the membrane and measures the current through a single channel, showing that each channel is either fully open or fully closed; Erwin Neher and Bert Sakmann received the 1991 Nobel Prize for it.',
      ] },
    },
    misconceptions: [
      { claim: 'The membrane is a rigid wall.', correction: 'It is a semi-fluid layer; plants and microbes such as bacteria and algae have a cell wall outside the membrane that is much tougher than the membrane.' },
    ],
    prerequisites: ['cell-types-prokaryote-eukaryote'],
    related: ['membrane-diffusion-osmosis', 'active-transport', 'resting-membrane-potential'],
    simulations: [],
    views: [V.bilayer, V.membranes],
    terms: ['phospholipid-bilayer', 'fluid-mosaic-model'],
    sources: ['nhgri-gg-cell-membrane', 'nigms-biobeat-membranes-2021', 'kimball-bio-cell-membranes', 'kimball-bio-membrane-transport'],
    keywords: ['phospholipid', 'cholesterol', 'glycocalyx', 'integral protein'],
  },
  {
    slug: 'membrane-diffusion-osmosis',
    title: 'Passive transport: diffusion and osmosis across membranes',
    aliases: ['passive transport', 'diffusion in cells', 'osmosis', 'tonicity'],
    discipline: BIO, taxonomy: T.membranes,
    summary: 'Substances move down their concentration gradients without energy; water does so by osmosis, which makes cells swell or shrink.',
    levels: {
      foundational: { body: [
        'Diffusion is the spreading of particles from where they are crowded to where they are sparse, like the smell of toast filling a kitchen. Small molecules such as oxygen slip straight through the membrane this way, with no energy spent.',
        'Osmosis is diffusion of water across a membrane toward the side with more dissolved stuff. That is why a red blood cell in pure water swells and bursts, and why plant cells in sea water shrink away from their walls.',
      ] },
      intermediate: { body: [
        'Membranes let only some substances through. Small uncharged molecules (O₂, CO₂) cross the lipid bilayer; ions and small hydrophilic molecules such as glucose need facilitated diffusion through selective, often gated protein channels (aquaporins speed water).',
        'Tonicity describes the effect on a cell: in hypotonic solution water enters (red blood cells burst; plant cells build turgor), in hypertonic solution water leaves (red cells shrivel; plant cells plasmolyse), and isotonic solutions cause no gain or loss. At equilibrium molecules keep moving but net flow stops.',
      ] },
      advanced: { body: [
        'Fick’s first law gives the flux down a gradient; the van ’t Hoff relation gives the osmotic pressure of a dilute solution. Both are idealisations: the osmotic-pressure formula assumes an ideal, dilute solution, behaviour that real solutions only approximate.',
      ] },
    },
    equations: [
      { expr: 'J = −D · dc/dx', name: 'Fick’s first law',
        variables: [{ symbol: 'J', meaning: 'diffusive flux', unit: 'mol m⁻² s⁻¹' }, { symbol: 'D', meaning: 'diffusion coefficient', unit: 'm² s⁻¹' }, { symbol: 'c', meaning: 'concentration', unit: 'mol m⁻³' }, { symbol: 'x', meaning: 'position', unit: 'm' }],
        validity: 'For a membrane of thickness x, Fick\'s law becomes flux = permeability × concentration difference, with permeability P = D/x.' },
      { expr: 'Π = c·R·T', name: 'van ’t Hoff osmotic pressure',
        variables: [{ symbol: 'Π', meaning: 'osmotic pressure', unit: 'Pa' }, { symbol: 'c', meaning: 'molar concentration of solute particles', unit: 'mol m⁻³' }, { symbol: 'R', meaning: 'molar gas constant', unit: 'J mol⁻¹ K⁻¹' }, { symbol: 'T', meaning: 'absolute temperature', unit: 'K' }],
        validity: 'Ideal dilute solutions with a membrane fully impermeable to the solute.' },
    ],
    analogy: { text: 'Diffusion is like people leaving a packed room for an empty corridor simply by wandering at random.', limits: 'Molecules have no intent; net flow emerges from random motion, and individual molecules keep moving both ways at equilibrium.' },
    misconceptions: [
      { claim: 'Diffusion stops at equilibrium.', correction: 'Molecules keep moving in both directions; only the net flow stops (dynamic equilibrium).' },
      { claim: 'In osmosis, the solute moves to dilute the water.', correction: 'In osmosis it is water that crosses; the solute cannot pass the membrane.' },
    ],
    prerequisites: ['cell-membrane-structure'],
    related: ['active-transport', 'cell-size-surface-volume'],
    simulations: ['diffusion-osmosis'],
    views: [V.diffusion, V.osmosis],
    terms: ['selective-permeability', 'facilitated-diffusion', 'tonicity'],
    sources: ['seer-cell-structure', 'fick-1855', 'van-t-hoff-1887', 'kimball-bio-membrane-transport',
      'mathbench-umd-diffusion-watching', 'mathbench-umd-fick-first-law', 'mathbench-umd-diffusion-summary',
      'uw-chem452-osmotic-pressure', 'jakubowski-simple-diffusion'],
    keywords: ['aquaporin', 'channel', 'carrier', 'hypotonic', 'hypertonic', 'isotonic', 'turgor', 'plasmolysis', 'lysis'],
  },
  {
    slug: 'active-transport',
    title: 'Active transport and the sodium–potassium pump',
    aliases: ['sodium potassium pump', 'Na/K ATPase', 'cotransport', 'secondary active transport'],
    discipline: BIO, taxonomy: T.membranes,
    summary: 'Cells spend energy (usually ATP) to move substances against their gradients; the Na⁺/K⁺ pump moves Na⁺ out and K⁺ in.',
    levels: {
      foundational: { body: [
        'Sometimes a cell needs to collect something that is already more crowded inside than outside, like pumping water uphill. That costs energy, so cells use transporter proteins that get their energy from ATP.',
        'A key pump swaps sodium and potassium: it pushes sodium out and pulls potassium in. The gradients it builds prepare nerve and muscle cells to send signals.',
      ] },
      intermediate: { body: [
        'Active transport pumps molecules or ions against their concentration gradient. It needs a transmembrane protein, a transporter, and energy, usually from ATP. Direct (primary) active transport uses ATP hydrolysis itself: the Na⁺/K⁺ ATPase pumps 3 Na⁺ out for every 2 K⁺ in, which helps make the inside of the cell negative.',
        'Indirect (secondary) active transport uses the energy stored in a gradient built by a direct pump, usually the Na⁺ gradient. In symport, Na⁺ and the pumped molecule cross in the same direction (the Na⁺/glucose transporter); in antiport they cross in opposite directions (Ca²⁺ pumped out by Na⁺-driven antiporters).',
      ] },
      advanced: { body: [
        'In animal cells cytosolic K⁺ can be up to 20 times higher than in the extracellular fluid, and extracellular Na⁺ up to 10 times higher than in the cytosol. Pumping Na⁺ out also keeps the cell from swelling with water. Almost one-third of the energy made by mitochondria in animal cells goes to running the Na⁺/K⁺ pump.',
        'Other ATP-driven pumps include the H⁺/K⁺ ATPase that stomach parietal cells use to make acid gastric juice, Ca²⁺ ATPases, and ABC transporters, some of which pump chemotherapy drugs out of cancer cells.',
      ] },
    },
    examples: ['The Na⁺/glucose symporter pulls glucose out of the intestine and kidney tubules into the blood.', 'ABC transporters: the human genome has 48 genes for them, including CFTR.'],
    analogy: { text: 'The Na⁺/K⁺ pump charges a battery; cotransporters then run off that battery.', limits: 'The stored energy is the concentration gradient of an ion across the membrane.' },
    misconceptions: [
      { claim: 'Secondary active transport does not use energy.', correction: 'It uses energy indirectly: the gradient it spends was built by ATP-powered pumps.' },
    ],
    prerequisites: ['membrane-diffusion-osmosis'],
    related: ['resting-membrane-potential', 'oxidative-phosphorylation'],
    simulations: [],
    views: [V.potential, V.membranes],
    terms: ['sodium-potassium-pump', 'cotransport'],
    sources: ['kimball-bio-membrane-transport'],
    keywords: ['ATPase', 'symporter', 'antiporter', 'electrochemical gradient'],
  },

  // ═══════════════════════════ CELL ENERGY ═══════════════════════════
  {
    slug: 'enzyme-function',
    title: 'How enzymes work',
    aliases: ['enzymes', 'biological catalysts', 'enzyme inhibition', 'Michaelis–Menten'],
    discipline: BIO, taxonomy: T.biomolecules,
    summary: 'Enzymes are (mostly protein) catalysts that lower activation energy at an active site; temperature, pH and inhibitors control their rate.',
    levels: {
      foundational: { body: [
        'An enzyme is a protein that speeds up a chemical reaction without being used up. The molecule it acts on (its substrate) fits into a pocket called the active site. Biological washing powder uses enzymes to break down food stains at low temperatures.',
        'Too much heat or the wrong acidity can disrupt the enzyme’s shape, so it works less well.',
      ] },
      intermediate: { body: [
        'Enzymes lower the activation energy of a reaction; reactants and products keep the same energies, so enzymes do not shift the equilibrium. In the induced-fit model, enzyme and substrate both change shape slightly on binding.',
        'Each enzyme works best at a certain temperature and pH; heat can disrupt its shape, and pH changes alter charged amino acids needed for binding or catalysis. Competitive inhibitors bind the active site in place of the substrate, so adding more substrate restores the rate. Allosteric regulators and feedback inhibition tune pathways; many enzymes need cofactors (metal ions) or coenzymes (often vitamin-derived).',
      ] },
      advanced: { body: [
        'The Michaelis–Menten equation describes initial rate versus substrate concentration for a single-substrate enzyme. It is measured by recording product formation at several substrate concentrations and fitting Vmax and Km. It assumes the enzyme–substrate complex is at steady state, its concentration roughly constant.',
      ] },
    },
    equations: [
      { expr: 'v = Vmax·[S] / (Km + [S])', name: 'Michaelis–Menten equation',
        variables: [{ symbol: 'v', meaning: 'initial reaction rate', unit: 'mol L⁻¹ s⁻¹' }, { symbol: 'Vmax', meaning: 'maximum rate at saturating substrate', unit: 'mol L⁻¹ s⁻¹' }, { symbol: '[S]', meaning: 'substrate concentration', unit: 'mol L⁻¹' }, { symbol: 'Km', meaning: 'Michaelis constant: [S] at which v = Vmax/2', unit: 'mol L⁻¹' }],
        validity: 'Steady-state complex and a single substrate; a minimal model that may omit intermediate steps.' },
    ],
    analogy: { text: 'Lock and key: only the right substrate fits the active site.', limits: 'Enzymes flex (induced fit), some accept several substrates, and the “key” is changed by the reaction.' },
    misconceptions: [
      { claim: 'Enzymes are used up in the reaction.', correction: 'Enzymes are catalysts and are released unchanged after each reaction.' },
      { claim: 'Enzymes are killed by heat.', correction: 'Enzymes are not alive; heat breaks the hydrogen bonds that hold the enzyme’s shape.' },
    ],
    prerequisites: [],
    related: ['cellular-respiration', 'dna-replication'],
    simulations: [],
    views: [V.enzymes, V.proteins],
    terms: ['active-site', 'activation-energy-enzyme'],
    sources: ['michaelis-menten-1913', 'kimball-bio-enzymes', 'uw-chem452-enzyme-kinetics', 'sis-laundry-enzymes-2019'],
    keywords: ['catalyst', 'substrate', 'induced fit', 'denature', 'allosteric', 'cofactor', 'coenzyme'],
  },
  {
    slug: 'cellular-respiration',
    title: 'Cellular respiration',
    aliases: ['aerobic respiration', 'respiration (cells)', 'ATP production'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Cells oxidise glucose to CO₂ and water and trap the energy as ATP, through glycolysis, the citric acid cycle and electron transport in mitochondria.',
    levels: {
      foundational: { body: [
        'Cellular respiration is how your cells release energy stored in food. It is not breathing, though breathing supplies the oxygen it uses and removes the carbon dioxide it makes.',
        'Glucose (a sugar) is broken down step by step, and the energy is stored in small molecules called ATP, which cells spend like coins to power muscles, pumps and building work. It is the same overall reaction as burning sugar in a fire.',
      ] },
      intermediate: { body: [
        'Overall: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + energy. The work happens in stages, in this order:',
      ], steps: [
        'Glycolysis (cytoplasm): glucose → pyruvate, with a small net gain of ATP and NADH; no oxygen used directly.',
        'Pyruvate oxidation and the citric acid cycle (mitochondrial matrix): carbons leave as CO₂; electrons are loaded onto NADH and FADH₂.',
        'Oxidative phosphorylation (inner mitochondrial membrane): the electron transport chain uses those electrons to pump protons, and ATP synthase makes most of the ATP. Oxygen is the final electron acceptor, forming water.',
      ] },
      advanced: { body: [
        'Most of the ATP comes from chemiosmosis, and only about 40% of glucose’s energy is trapped in ATP. The total ATP per glucose is not fixed: the proton gradient also powers transport into mitochondria and NADH is used in other reactions, so the yield varies and probably seldom exceeds 30. Energy use can be measured as oxygen consumption and CO₂ production; their ratio, the respiratory quotient, varies with the fuel being used.',
      ] },
    },
    equations: [
      { expr: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O', name: 'Net equation of aerobic respiration of glucose',
        variables: [{ symbol: 'C₆H₁₂O₆', meaning: 'glucose' }, { symbol: 'O₂', meaning: 'oxygen' }, { symbol: 'CO₂', meaning: 'carbon dioxide' }, { symbol: 'H₂O', meaning: 'water' }],
        validity: 'Net stoichiometry only; it hides the many enzymatic steps and the variable ATP yield.' },
    ],
    analogy: { text: 'Like a hydroelectric dam: electrons fall from food to oxygen, pumping protons up behind a membrane “dam”, and their flow back through ATP synthase turns the turbine.', limits: 'Protons cross a membrane rather than fall under gravity; the energy is stored in a proton gradient, a miniature battery, not in height.' },
    misconceptions: [
      { claim: 'Respiration is the same as breathing.', correction: 'Breathing is gas exchange in the lungs; cellular respiration is the chemistry inside cells that uses the oxygen.' },
      { claim: 'Plants photosynthesise instead of respiring.', correction: 'Plants also break down sugar to get the energy they need to grow; photosynthesis is an additional process.' },
      { claim: 'Each glucose always yields one fixed number of ATP.', correction: 'The yield varies with conditions; the textbook count of 38 is theoretical, and the real yield probably seldom exceeds 30.' },
    ],
    prerequisites: ['eukaryotic-organelles', 'enzyme-function'],
    related: ['glycolysis', 'citric-acid-cycle', 'oxidative-phosphorylation', 'fermentation', 'photosynthesis', 'nutrient-cycles-ecology'],
    simulations: ['cellular-respiration'],
    views: [V.photosynthesis, V.cells],
    terms: ['nadh', 'mitochondrion', 'atp-synthase'],
    sources: ['berg-biochemistry-2019', 'nasa-carbon-cycle-2011', 'kimball-bio-respiration', 'kimball-bio-glycolysis',
      'kimball-bio-human-respiratory-system', 'utmb-nutrition-respiratory-quotient'],
    keywords: ['ATP', 'mitochondria', 'aerobic', 'energy'],
  },
  {
    slug: 'glycolysis',
    title: 'Glycolysis',
    aliases: ['sugar splitting', 'Embden–Meyerhof pathway'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'In the cytosol of eukaryotes, glucose is converted into 2 molecules of pyruvic acid, which captures some of the energy in 2 ATP; the process is anaerobic.',
    levels: {
      foundational: { body: [
        'In the fluid of the cell (the cytosol), one glucose molecule is broken into two smaller molecules of pyruvic acid (pyruvate). The cell captures a small amount of usable energy as 2 ATP.',
        'It needs no oxygen, and it happens in virtually all cells.',
      ] },
      intermediate: { body: [
        'Overall, glucose plus 2 NAD⁺ gives 2 pyruvic acid plus 2 NADH. The two pyruvates hold somewhat less free energy than the glucose did; part of the difference is captured in 2 ATP, which are made directly at two steps of the pathway rather than by a proton gradient.',
        'What happens next depends on the cell. In mitochondria, pyruvic acid is oxidised completely to carbon dioxide and water (cellular respiration). In yeast it becomes ethanol and CO₂, and in red blood cells and hard-working muscle it becomes lactic acid; both of these fermentations use NADH and give back NAD⁺.',
      ] },
      advanced: { body: [
        'Fermentation is energetically wasteful: in alcoholic fermentation some 95 % of the free energy of glucose stays in the ethanol. When pyruvic acid is instead oxidised in mitochondria, about 40 % of the energy in the original glucose is trapped in ATP.',
      ] },
    },
    equations: [
      { expr: 'C₆H₁₂O₆ + 2 NAD⁺ → 2 C₃H₄O₃ + 2 NADH + 2 H⁺', name: 'Net glycolysis (glucose → 2 pyruvic acid)',
        variables: [{ symbol: 'C₆H₁₂O₆', meaning: 'glucose' }, { symbol: 'C₃H₄O₃', meaning: 'pyruvic acid' }, { symbol: 'NAD⁺', meaning: 'oxidised electron carrier' }, { symbol: 'NADH', meaning: 'reduced electron carrier' }, { symbol: 'H⁺', meaning: 'hydrogen ion' }],
        validity: 'The equation does not show the 2 ATP that are captured.' },
    ],
    prerequisites: ['enzyme-function'],
    related: ['cellular-respiration', 'citric-acid-cycle', 'fermentation'],
    simulations: ['cellular-respiration'],
    views: [],
    terms: ['nadh'],
    sources: ['kimball-bio-glycolysis', 'kimball-bio-respiration'],
  },
  {
    slug: 'citric-acid-cycle',
    title: 'Pyruvate oxidation and the citric acid cycle',
    aliases: ['Krebs cycle', 'TCA cycle', 'tricarboxylic acid cycle'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'In the mitochondrial matrix, pyruvate becomes acetyl CoA and is oxidised to CO₂, loading electrons onto NADH and FADH₂.',
    levels: {
      foundational: { body: [
        'After glycolysis, the pyruvate moves into the mitochondria. There a looping series of reactions (a cycle) releases its carbon as carbon dioxide and loads pairs of electrons onto carrier molecules, NADH and FADH₂, for the final stage.',
      ] },
      intermediate: { body: [
        'In the mitochondrial matrix each pyruvic acid is oxidised by NAD⁺ (making NADH) and loses one carbon as CO₂; the remaining 2-carbon acetate is bound to coenzyme A as acetyl-CoA. The acetyl group is handed to oxaloacetic acid, making citric acid, which gives the cycle its name; the last step regenerates oxaloacetic acid so the cycle can turn again.',
        'Counting from the pyruvate that entered: each of its 3 carbons leaves as CO₂, NAD⁺ is reduced to NADH at 4 steps, and FAD is reduced to FADH₂ at one step (from succinic acid). The electrons of NADH and FADH₂ go on to the electron transport chain.',
      ] },
      advanced: { body: [
        'Only one step of the cycle makes ATP directly, the conversion of alpha-ketoglutaric acid to succinic acid, giving 2 ATP per glucose. Most of the ATP from glucose comes later, from the proton gradient built by the electron transport chain.',
      ] },
    },
    prerequisites: ['glycolysis'],
    related: ['cellular-respiration', 'oxidative-phosphorylation'],
    simulations: ['cellular-respiration'],
    views: [],
    terms: ['acetyl-coa', 'nadh'],
    sources: ['kimball-bio-respiration'],
  },
  {
    slug: 'oxidative-phosphorylation',
    title: 'Electron transport chain and chemiosmosis',
    aliases: ['oxidative phosphorylation', 'ETC', 'ATP synthase', 'proton gradient'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Electrons from NADH and FADH₂ pass along membrane proteins to oxygen; the energy pumps protons, whose return through ATP synthase makes ATP.',
    levels: {
      foundational: { body: [
        'This is where most of the ATP from food is made. Electrons carried by NADH and FADH₂ from earlier stages are passed step by step along protein complexes in the mitochondrion’s inner membrane, like a bucket brigade.',
        'The energy released pumps protons (hydrogen ions) across the membrane. The protons can only flow back through a rotating enzyme, ATP synthase, which uses their flow to make ATP. Oxygen takes the electrons at the end, forming water.',
      ] },
      intermediate: { body: [
        'The chain is made of three protein complexes, NADH dehydrogenase (I), cytochrome c reductase (III) and cytochrome c oxidase (IV), plus two mobile carriers, ubiquinone and cytochrome c, that shuttle electrons between them. Complexes I, III and IV pump protons from the matrix into the intermembrane space; about 20 protons are pumped for the 4 electrons needed to reduce one O₂ to water.',
        'The only way back for the protons is through ATP synthase (complex V), and the energy they release flowing down their gradient makes ATP. This is chemiosmosis.',
      ] },
      advanced: { body: [
        'Three to four protons passing through ATP synthase make one ATP from ADP and phosphate. The flow turns the membrane part of the enzyme and its stalk at about 6000 rpm, and one complex can make more than 100 ATP a second.',
        'In theory each electron pair from NADH yields 3 ATP and each pair from FADH₂ only 2, giving 34 ATP per glucose, or 38 with the 4 made directly in glycolysis and the cycle. The gradient also powers other transport and NADH has other uses, so the real yield varies and probably seldom exceeds 30.',
      ] },
    },
    misconceptions: [
      { claim: 'Oxygen is turned into carbon dioxide.', correction: 'The O₂ you breathe ends up in water; the CO₂ comes from the carbon of food, released as pyruvate is broken down in the mitochondria.' },
    ],
    history: [
      { text: 'Half of the 1997 Nobel Prize in Chemistry went to Paul D. Boyer and John E. Walker for discovering how ATP synthase works.', source: 'kimball-bio-respiration' },
    ],
    prerequisites: ['citric-acid-cycle', 'active-transport'],
    related: ['cellular-respiration', 'photosynthesis'],
    simulations: ['cellular-respiration'],
    views: [],
    terms: ['electron-transport-chain', 'chemiosmosis', 'atp-synthase'],
    sources: ['kimball-bio-respiration', 'kimball-bio-atp-synthase'],
  },
  {
    slug: 'fermentation',
    title: 'Fermentation and anaerobic metabolism',
    aliases: ['lactic acid fermentation', 'alcoholic fermentation', 'anaerobic respiration'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Pyruvic acid from glycolysis is reduced by NADH to lactic acid (muscle, red blood cells) or to carbon dioxide and ethanol (yeast), regenerating NAD⁺.',
    levels: {
      foundational: { body: [
        'Active muscle makes lactic acid; yeast makes ethanol and carbon dioxide, the bubbles and alcohol in beer and champagne.',
      ] },
      intermediate: { body: [
        'Lactic acid fermentation reduces pyruvic acid with NADH to lactic acid, in red blood cells and active muscles. In yeast, pyruvic acid is decarboxylated and reduced by NADH to form carbon dioxide and ethanol.',
      ] },
      advanced: { body: [
        'The bookkeeping shows why fermentation works. Glycolysis turns one glucose into two pyruvic acid and reduces two NAD⁺ to NADH, capturing two ATP. Both lactic acid fermentation (red blood cells, active muscle) and alcoholic fermentation (yeast) then use that NADH to reduce pyruvic acid, so NAD⁺ reappears on the product side of each equation, ready to be used by glycolysis again.',
        'Limits: fermentation is energetically wasteful. About 95 % of glucose’s free energy is still in the ethanol, and much remains in lactic acid, whereas complete oxidation of pyruvic acid in mitochondria puts about 40 % of glucose’s energy into ATP. The equations below are written per pyruvic acid, in the acid form the source uses.',
        'The products are what we observe: carbon dioxide bubbles and alcohol in beer and champagne, and lactic acid from overworked muscle that is carried into the blood, where it can lower blood pH.',
      ] },
    },
    equations: [
      { expr: 'C₆H₁₂O₆ + 2 NAD⁺ → 2 C₃H₄O₃ + 2 NADH + 2 H⁺', name: 'Glycolysis (carbon and electron balance)',
        variables: [{ symbol: 'C₆H₁₂O₆', meaning: 'glucose' }, { symbol: 'NAD⁺', meaning: 'the form regenerated when NADH reduces pyruvic acid' }, { symbol: 'C₃H₄O₃', meaning: 'pyruvic acid' }, { symbol: 'NADH', meaning: 'the molecule that reduces pyruvic acid' }, { symbol: 'H⁺', meaning: 'hydrogen ion' }],
        validity: 'Net reaction; the 2 ATP captured per glucose are not written in.' },
      { expr: 'C₃H₄O₃ + NADH + H⁺ → C₃H₆O₃ + NAD⁺', name: 'Lactic acid fermentation',
        variables: [{ symbol: 'C₃H₄O₃', meaning: 'pyruvic acid' }, { symbol: 'NADH', meaning: 'the molecule that reduces pyruvic acid' }, { symbol: 'H⁺', meaning: 'hydrogen ion' }, { symbol: 'C₃H₆O₃', meaning: 'lactic acid' }, { symbol: 'NAD⁺', meaning: 'the form regenerated when NADH reduces pyruvic acid' }],
        validity: 'Per pyruvic acid; regenerates the NAD⁺ used in glycolysis.' },
      { expr: 'C₃H₄O₃ + NADH + H⁺ → CO₂ + C₂H₅OH + NAD⁺', name: 'Alcoholic fermentation',
        variables: [{ symbol: 'C₃H₄O₃', meaning: 'pyruvic acid' }, { symbol: 'NADH', meaning: 'the molecule that reduces pyruvic acid' }, { symbol: 'H⁺', meaning: 'hydrogen ion' }, { symbol: 'CO₂', meaning: 'carbon dioxide' }, { symbol: 'C₂H₅OH', meaning: 'ethanol' }, { symbol: 'NAD⁺', meaning: 'the form regenerated when NADH reduces pyruvic acid' }],
        validity: 'Per pyruvic acid; net of the decarboxylation and reduction steps.' },
    ],
    misconceptions: [
      { claim: 'Fermentation and anaerobic respiration are the same thing.', correction: 'Fermentation makes ATP by substrate-level phosphorylation when no acceptor for respiration is available; anaerobic respiration uses acceptors such as nitrate instead of oxygen.' },
    ],
    prerequisites: ['glycolysis'],
    related: ['cellular-respiration'],
    simulations: [],
    views: [V.microbes],
    terms: ['nadh'],
    sources: ['berg-biochemistry-2019', 'kimball-bio-glycolysis', 'ucla-microbescholar-fermentation'],
    keywords: ['yeast', 'lactate', 'ethanol', 'methanogen'],
  },
  {
    slug: 'photosynthesis',
    title: 'Photosynthesis',
    aliases: ['light reactions', 'Calvin cycle', 'carbon fixation'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Plants, algae and some bacteria use light to turn carbon dioxide and water into sugar and oxygen: light reactions in the thylakoids, Calvin cycle in the stroma.',
    levels: {
      foundational: { body: [
        'Photosynthesis is how plants make their own food. Using light energy, plants combine carbon dioxide from the air with water to build sugar, and release oxygen.',
        'It happens in chloroplasts, which contain thylakoid membranes surrounded by a fluid stroma.',
      ] },
      intermediate: { body: [
        'Overall: 6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 H₂O + 6 O₂, driven by light. Two linked stages:',
      ], steps: [
        'Light-dependent reactions (thylakoid membranes): chlorophyll absorbs light; water is split and O₂ released; energy is stored in carrier molecules (ATP and NADPH).',
        'Calvin cycle (stroma): the carriers’ energy is used to fix CO₂ into sugar.',
      ] },
      advanced: { body: [
        'Light reactions (thylakoid membrane): antenna pigments pass absorbed energy to the reaction-centre chlorophylls P680 in photosystem II and P700 in photosystem I. Each photon absorbed removes one electron from P680, which can then take an electron from water; four such events release one O₂ and four H⁺ from two water molecules. The electrons pass through plastoquinone to the cytochrome b6/f complex, which pumps H⁺ into the thylakoid interior, then through plastocyanin to P700 and on through ferredoxin to reduce NADP⁺ to NADPH (the “Z-scheme”). The protons can leave only through ATP synthase, which uses their flow to make ATP (chemiosmosis).',
        'Calvin cycle (stroma): the enzyme RuBisCO adds CO₂ to ribulose bisphosphate. The six-carbon product splits into two molecules of 3-phosphoglyceric acid (PGA), which ATP phosphorylates and NADPH reduces to phosphoglyceraldehyde (PGAL), the starting material for glucose and fructose. Each CO₂ fixed needs 2 NADPH and 3 ATP. Linear electron flow appears to pump slightly too few protons for that much ATP; cyclic photophosphorylation, in which electrons from photosystem I return through cytochrome b6/f, is the proposed way the shortfall is made up, so this part of the accounting is a model rather than a settled tally.',
        'How it was worked out: Melvin Calvin’s group gave the green alga Scenedesmus radioactive ¹⁴CO₂ for different lengths of time, separated the cell extracts by paper chromatography and found the labelled compounds by autoradiography. After 10 seconds most of the label was in 3-phosphoglyceric acid, and ¹⁴C reached glucose within 30 seconds.',
      ] },
    },
    equations: [
      { expr: '6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂', name: 'Net equation of oxygenic photosynthesis',
        variables: [{ symbol: 'CO₂', meaning: 'carbon dioxide' }, { symbol: 'H₂O', meaning: 'water' }, { symbol: 'C₆H₁₂O₆', meaning: 'glucose, a sugar' }, { symbol: 'O₂', meaning: 'oxygen' }],
        validity: 'Net stoichiometry; O₂ is released when water molecules are split in the light reactions.' },
      { expr: '6 CO₂ + 12 H₂O → C₆H₁₂O₆ + 6 H₂O + 6 O₂', name: 'Overall equation with water on both sides',
        variables: [{ symbol: 'CO₂', meaning: 'carbon dioxide' }, { symbol: 'H₂O', meaning: 'water' }, { symbol: 'C₆H₁₂O₆', meaning: 'glucose' }, { symbol: 'O₂', meaning: 'oxygen' }],
        validity: 'Same net change as the six-water form; writing 12 H₂O in and 6 H₂O out leaves enough water to supply all six O₂ by water splitting (2 H₂O per O₂).' },
      { expr: '2 H₂O → 4 e⁻ + 4 H⁺ + O₂', name: 'Water splitting at photosystem II',
        variables: [{ symbol: 'H₂O', meaning: 'water' }, { symbol: 'e⁻', meaning: 'electron' }, { symbol: 'H⁺', meaning: 'hydrogen ion (proton)' }, { symbol: 'O₂', meaning: 'oxygen' }],
        validity: 'Needs four photon-driven oxidations of P680 per O₂ released.' },
    ],
    misconceptions: [
      { claim: 'Plants get their mass from the soil.', correction: 'Plants take carbon dioxide from the air and use it to make glucose and other sugars for building plant structures.' },
      { claim: 'The oxygen released comes from carbon dioxide.', correction: 'It comes from splitting water in the light-dependent reactions.' },
    ],
    prerequisites: ['eukaryotic-organelles'],
    related: ['cellular-respiration', 'endosymbiotic-theory', 'trophic-levels-energy-flow', 'nutrient-cycles-ecology'],
    simulations: [],
    views: [V.photosynthesis],
    terms: ['chloroplast', 'calvin-cycle'],
    sources: ['berg-biochemistry-2019', 'nasa-carbon-cycle-2011', 'nigms-glossary', 'kimball-bio-light-reactions', 'kimball-bio-calvin-cycle'],
    keywords: ['chlorophyll', 'thylakoid', 'stroma', 'NADPH'],
  },

  // ═══════════════════════════ CELL REPRODUCTION ═══════════════════════════
  {
    slug: 'cell-cycle',
    title: 'The cell cycle',
    aliases: ['interphase', 'G1 S G2 M', 'cell division cycle'],
    discipline: BIO, taxonomy: T.reproduction,
    summary: 'A dividing cell grows (G1), copies its DNA (S), prepares (G2), then divides (M: mitosis and cytokinesis); non-dividing cells rest in G0.',
    levels: {
      foundational: { body: [
        'Cells make more cells by copying themselves. The cell cycle is the repeating routine: grow, copy the DNA, check everything, then split into two.',
        'Cells lost through normal wear and tear are replaced this way. Some cells, such as nerve cells, do not normally divide.',
      ] },
      intermediate: { body: [
        'Interphase: G1 (growth and preparing the chromosomes for replication), S (DNA synthesis and duplication of the centrosome), G2 (preparation for mitosis). M phase: mitosis, usually followed by cytokinesis.',
        'Some cells never leave G1 and enter a permanent, non-dividing stage called G0.',
      ] },
      advanced: { body: [
        'Progress is gated by checkpoints driven by cyclin–Cdk complexes (see cell-cycle control). Phase durations vary considerably between kinds of cells, and even among genetically identical cells.',
          'Each Cdk is switched on only when it binds the right cyclin, a protein whose level rises and falls through the cycle. The active complex adds phosphate groups to proteins that control the cycle.',
          'Checkpoints stop the cycle when something is wrong. Damaged DNA halts the cell before S phase until it is repaired, and if the damage is too severe to repair, the cell destroys itself by apoptosis.',
      ] },
    },
    misconceptions: [
      { claim: 'Interphase is a resting phase.', correction: 'Interphase is when the cell grows and replicates its DNA; it is very active.' },
    ],
    prerequisites: ['cell-types-prokaryote-eukaryote'],
    related: ['mitosis', 'meiosis', 'cell-cycle-control', 'dna-replication', 'cell-differentiation-stem-cells'],
    simulations: ['cell-cycle', 'mitosis'],
    views: [V.cells],
    terms: ['interphase', 'chromosome', 'sister-chromatids'],
    sources: ['nhgri-gg-cell-cycle', 'kimball-bio-cell-cycle', 'nickle-barrette-ng-dna-content', 'nih-stem-cell-basics', 'weber-2014-cell-cycle-phases'],
    keywords: ['G0', 'G1', 'S phase', 'G2', 'M phase'],
  },
  {
    slug: 'mitosis',
    title: 'Mitosis and cytokinesis',
    aliases: ['nuclear division', 'prophase metaphase anaphase telophase', 'PMAT'],
    discipline: BIO, taxonomy: T.reproduction,
    summary: 'Mitosis separates copied chromosomes into two identical nuclei (prophase → telophase); cytokinesis then splits the cell.',
    levels: {
      foundational: { body: [
        'Mitosis is how one cell divides into two cells with identical DNA. First each chromosome (a bundle of DNA) has been copied, so it is made of two identical sister chromatids held together by proteins. Then a web of fibres pulls the halves apart to opposite ends, and the cell pinches in two.',
        'Dividing cells replace cells lost through wear and tear or injury.',
      ] },
      intermediate: { body: [
        'The stages, in order:',
      ], steps: [
        'Prophase: chromosomes condense; the spindle forms as the centrosomes move to opposite poles.',
        'Prometaphase: kinetochores form at the centromeres and attach to spindle microtubules.',
        'Metaphase: chromosomes line up at the metaphase plate.',
        'Anaphase: cohesin breaks down; sister chromatids separate and move to opposite poles.',
        'Telophase: chromosomes decondense; new nuclear envelopes form.',
        'Cytokinesis: a belt of actin filaments tightens and pinches the cell in two (animal cells), or vesicles fuse into a cell plate where a new wall forms (plant cells).',
      ] },
      advanced: { body: [
        'Correct segregation depends on bi-orientation: the spindle (M) checkpoint holds anaphase until each sister pair is attached to opposite poles. Errors give aneuploid daughter cells. Prokaryotes do not use mitosis; they divide by binary fission.',
      ] },
    },
    analogy: { text: 'Like photocopying a recipe book and then dealing one full copy into each of two new kitchens.', limits: 'Copying happens in S phase before mitosis begins, and mitosis is a physical sorting of chromosomes by spindle fibres made of microtubules, not a reading process.' },
    misconceptions: [
      { claim: 'Chromosomes are duplicated during mitosis.', correction: 'DNA is copied earlier, in S phase; mitosis only separates the copies.' },
      { claim: 'Mitosis makes the cell’s DNA half as much.', correction: 'Each daughter gets the full set; halving the chromosome number is what meiosis does.' },
    ],
    prerequisites: ['cell-cycle'],
    related: ['meiosis', 'cell-cycle-control', 'dna-replication'],
    simulations: ['mitosis', 'cell-cycle'],
    views: [V.cells],
    terms: ['sister-chromatids', 'mitotic-spindle', 'cytokinesis', 'chromosome'],
    sources: ['nhgri-gg-mitosis', 'nhgri-gg-cell-cycle', 'kimball-bp-mitosis', 'umd-bsci223-prokaryotic-vs-eukaryotic',
      'nickle-barrette-ng-dna-content', 'nih-stem-cell-basics', 'kimball-bp-cell-cycle'],
    keywords: ['prophase', 'prometaphase', 'metaphase', 'anaphase', 'telophase', 'kinetochore', 'centromere', 'cleavage furrow', 'cell plate'],
  },
  {
    slug: 'cell-cycle-control',
    title: 'Cell-cycle checkpoints, cyclins and cancer',
    aliases: ['cell cycle checkpoints', 'cyclins and Cdks', 'p53', 'tumour suppressors'],
    discipline: BIO, taxonomy: T.reproduction,
    summary: 'Checkpoints at G1, G2 and M, run by cyclin–Cdk complexes and brakes such as Rb and p53, decide whether a cell may divide.',
    levels: {
      foundational: { body: [
        'Cells do not divide whenever they like. At checkpoints the cell checks things such as whether its DNA is damaged before it continues, like a pilot’s pre-flight checklist.',
        'When the checks fail, for example because genes for the “brakes” are damaged, a cell can keep dividing despite the damage. Mutations in checkpoint genes have been linked to cancer.',
      ] },
      intermediate: { body: [
        'DNA-damage checkpoints act before S phase (G1 checkpoint) and after it (G2 checkpoint): damage before S phase blocks Cdk2, and damage after it blocks Cdk1, stopping the cycle until repair. If the damage cannot be repaired, the cell destroys itself by apoptosis. Spindle checkpoints hold the cell in metaphase until every kinetochore is attached to spindle fibres.',
        'Cyclins, whose levels rise and fall through the cycle, bind and activate cyclin-dependent kinases (Cdks), which add phosphate groups to proteins that drive the cycle. Brakes include Rb, which while unphosphorylated binds the transcription factors E2F and keeps the cell out of S phase; p53, which halts the cycle when DNA is damaged; and p16INK4a, which inhibits Cdk4.',
      ] },
      advanced: { body: [
        'Mitosis is set going when M-phase promoting factor (mitotic B cyclins with Cdk1) enters the nucleus. It then activates the anaphase-promoting complex (APC/C), which destroys securin so that separase can cut the cohesin holding sister chromatids together, and also destroys the B cyclins.',
        'Tumour suppressor genes such as RB and p53 behave as recessives: a cell loses the brake only when both copies fail. More than half of all human cancers carry p53 mutations and have no working p53 protein.',
      ] },
    },
    openQuestions: [],
    prerequisites: ['cell-cycle'],
    related: ['mitosis', 'dna-replication', 'cell-differentiation-stem-cells'],
    simulations: ['cell-cycle'],
    views: [],
    terms: ['cell-cycle-checkpoint', 'cyclin'],
    sources: ['kimball-bio-cell-cycle', 'kimball-bio-tumor-suppressors'],
    keywords: ['Rb', 'p53', 'p16', 'apoptosis', 'Cdk', 'cancer'],
  },
  {
    slug: 'meiosis',
    title: 'Meiosis',
    aliases: ['reduction division', 'meiosis I and II', 'gamete formation'],
    discipline: BIO, taxonomy: T.reproduction,
    summary: 'Meiosis makes four genetically different haploid cells from one diploid cell, via crossing over and independent assortment.',
    levels: {
      foundational: { body: [
        'Meiosis is the special cell division that makes sex cells (eggs and sperm). Your body cells have two sets of chromosomes, one from each parent; meiosis halves this to one set, so that when egg and sperm join the baby has two sets again.',
        'It also shuffles the genes, which is why brothers and sisters are not identical (unless they are identical twins).',
      ] },
      intermediate: { body: [
        'After one round of DNA replication there are two divisions:',
      ], steps: [
        'Prophase I: homologous chromosomes pair (synapsis, held by the synaptonemal complex); non-sister chromatids exchange segments (crossing over), visible as chiasmata.',
        'Metaphase I: homologous pairs line up; each pair’s orientation is random and independent of the others (independent assortment).',
        'Anaphase I / telophase I: homologues separate — the chromosome-set number is halved (reductional division).',
        'Meiosis II: like mitosis, sister chromatids separate, with no further DNA replication. Result: four haploid cells.',
      ] },
      advanced: { body: [
        'Independent assortment alone gives 2ⁿ chromosome combinations for n homologous pairs; for humans (n = 23) that is 2²³, over eight million, before counting crossing over and random fertilisation. Each homologous pair needs at least one chiasma to segregate correctly; errors (nondisjunction) produce aneuploid gametes.',
      ] },
    },
    equations: [
      { expr: 'N = 2ⁿ', name: 'Combinations from independent assortment',
        variables: [{ symbol: 'N', meaning: 'number of distinct chromosome combinations in gametes' }, { symbol: 'n', meaning: 'number of homologous chromosome pairs (haploid number)' }],
        validity: 'Ignores crossing over, which makes every chromosome a mix of maternal and paternal parts.' },
    ],
    misconceptions: [
      { claim: 'Meiosis is just mitosis twice.', correction: 'Meiosis I separates homologous chromosomes (not sister chromatids) and includes pairing and crossing over; DNA is replicated only once.' },
      { claim: 'Crossing over happens between sister chromatids.', correction: 'It occurs between non-sister chromatids of homologous chromosomes, which may carry different alleles.' },
    ],
    prerequisites: ['mitosis'],
    related: ['mendelian-inheritance', 'genetic-linkage', 'sources-of-genetic-variation'],
    simulations: ['meiosis'],
    views: [],
    terms: ['homologous-chromosomes', 'crossing-over', 'haploid-diploid', 'gamete'],
    sources: ['nhgri-gg-meiosis', 'nhgri-gg-crossing-over', 'kimball-bp-meiosis'],
    keywords: ['synapsis', 'chiasma', 'tetrad', 'nondisjunction', 'independent assortment'],
  },
  {
    slug: 'cell-differentiation-stem-cells',
    title: 'Cell differentiation and stem cells',
    aliases: ['differentiation', 'stem cells', 'pluripotency', 'iPS cells'],
    discipline: BIO, taxonomy: T.reproduction,
    summary: 'Stem cells self-renew and give rise to specialised cells; differentiation is the step-by-step specialisation guided by signals.',
    levels: {
      foundational: { body: [
        'In differentiation, a cell usually goes through several stages, becoming more specialized at each step.',
        'Stem cells are unspecialised cells that can both copy themselves and produce specialised cells, like the cells in bone marrow that keep making new blood cells.',
      ] },
      intermediate: { body: [
        'Two defining properties: self-renewal (a division can give two stem cells, one stem and one specialised cell, or two specialised cells) and differentiation. Potency is the range of cell types a stem cell can form.',
        'Embryonic stem cells (from the inner cell mass of early embryos) are pluripotent: they can form all adult cell types. Adult (tissue) stem cells generally form the cell types of their own tissue. Induced pluripotent stem cells (iPSCs) are adult cells reprogrammed to pluripotency by forcing expression of pluripotency genes. Differentiation is triggered by signals from neighbouring cells, direct contact and molecules in the environment.',
      ] },
      advanced: { body: [
        'Potency is graded. In mammals only the fertilised egg and roughly the first four cells produced by cleavage are totipotent: they can form any adult cell type and also the extraembryonic membranes such as the placenta. Because they do not renew themselves, “totipotent stem cell” is a misnomer. Pluripotent stem cells can form any cell of the body but probably not the placenta, which comes from the trophoblast; multipotent stem cells, such as those in bone marrow that make only blood cells, form a few types.',
        'Reprogramming: in 2007 extra copies of four genes (c-Myc, Sox2, Oct3/4 and Klf4) turned adult mouse fibroblasts into cells resembling embryonic stem cells. The same year human cells were reprogrammed with those four genes by the Yamanaka lab, and with SOX2, OCT4, NANOG and LIN28 by the Thomson lab. The copy is imperfect: human iPSCs carry mutations and epigenetic differences, such as in DNA methylation, that embryonic stem cells lack, and some of those mutations are also found in cancer cells.',
        'Pluripotency is tested by what the cells can build. Mouse and rat embryonic stem cells injected into a blastocyst form chimeric adults and can enter the germ line, and injected into immunodeficient (SCID) mice they form teratomas, tumours containing tissues from all three germ layers.',
      ] },
    },
    misconceptions: [
      { claim: 'Differentiated cells have lost the genes they do not use.', correction: 'Differentiated cells such as skin cells can be reprogrammed into a pluripotent state by forced expression of master-regulator genes, which remodels the expression of a whole network of genes.' },
    ],
    openQuestions: [
      'Stem-cell therapy is not yet a reality; for example, rejection of transplanted cells by the host\'s immune system still has to be solved.',
      'What decides whether a stem-cell division gives two stem cells or one stem cell and one daughter that differentiates is not yet known.',
    ],
    prerequisites: ['cell-cycle', 'gene-expression-central-dogma'],
    related: ['mitosis', 'cell-cycle-control'],
    simulations: [],
    views: [V.body],
    terms: ['stem-cell'],
    sources: ['nih-stem-cell-basics', 'kimball-bio-stem-cells'],
  },

  // ═══════════════════════════ DNA, GENES ═══════════════════════════
  {
    slug: 'dna-structure',
    title: 'DNA structure: the double helix',
    aliases: ['double helix', 'DNA', 'base pairing', 'deoxyribonucleic acid'],
    discipline: BIO, taxonomy: T.dna,
    summary: 'DNA is two linked strands that wind around each other into a double helix, connected by chemical bonds between bases: A with T, and C with G.',
    levels: {
      foundational: { body: [
        'DNA is the molecule that stores genetic instructions. It looks like a twisted ladder. The rails are sugar and phosphate; each rung is a pair of “letters” called bases: A, T, G and C.',
        'A always pairs with T, and G with C. So if you know one side of the ladder, you can work out the other — the key to copying it.',
      ] },
      intermediate: { body: [
        'Each nucleotide has a base, a deoxyribose sugar and a phosphate.',
          'The sugar and phosphate groups alternate to form each strand\'s backbone, with one base attached to each sugar. The two strands are connected by chemical bonds between the bases: A with T, and C with G.',
      ] },
      advanced: { body: [
        'Because the strands are complementary, each can serve as a template for the other — the basis of replication. The double-helical structure of DNA was discovered in the 1950s.',
      ] },
    },
    misconceptions: [
      { claim: 'The two strands of DNA are identical copies.', correction: 'They are complementary, not identical: each base on one strand is matched by its partner (A–T, G–C) on the other.' },
    ],
    prerequisites: [],
    related: ['dna-replication', 'gene-expression-central-dogma'],
    simulations: ['dna-replication'],
    views: [V.nucleic],
    terms: ['nucleotide', 'base-pairing'],
    sources: ['nhgri-gg-double-helix', 'nhgri-glossary'],
    keywords: ['adenine', 'thymine', 'guanine', 'cytosine', 'antiparallel'],
  },
  {
    slug: 'dna-replication',
    title: 'DNA replication',
    aliases: ['DNA copying', 'semiconservative replication', 'replication fork', 'Okazaki fragments'],
    discipline: BIO, taxonomy: T.dna,
    summary: 'DNA is copied semiconservatively: helicase unzips it and polymerase builds new strands 5′→3′, continuously on one strand and in fragments on the other.',
    levels: {
      foundational: { body: [
        'Before a cell divides it copies all its DNA. The double helix is unzipped and each old strand is used as a template (a pattern) to build a new partner strand, following the pairing rule A–T and G–C.',
        'Each new DNA molecule ends up with one old strand and one new strand, like a zip where each half gets a fresh partner.',
      ] },
      intermediate: { body: [
        'Replication is semiconservative: each daughter molecule keeps one parental strand. Density-labelling experiments, growing bacteria on heavy nitrogen and then on normal nitrogen, confirmed this. At the replication fork:',
      ], steps: [
        'Helicase unwinds a portion of the double helix.',
        'Each incoming nucleotide is joined to the free 3′ carbon of the strand being built.',
        'DNA polymerase adds nucleotides 5′→3′: continuously on the leading strand, in short Okazaki fragments on the lagging strand.',
        'DNA ligase stitches the Okazaki fragments together into a continuous lagging strand.',
      ] },
      advanced: { body: [
        'A bacterial chromosome such as that of E. coli (4.7 million base pairs) is copied from a single origin at about 1000 nucleotides per second, in no more than 40 minutes. Eukaryotic chromosomes use thousands of origins at once; from a single origin, copying an average human chromosome would take about a month. Fork speeds are measured by labelling newly made DNA for a set time and measuring the labelled stretches.',
      ] },
    },
    analogy: { text: 'Unzipping a zip and giving each half a new matching half.', limits: 'The two new strands are built in opposite directions and one in pieces; a zip has no such asymmetry.' },
    misconceptions: [
      { claim: 'Both new strands are made the same way.', correction: 'Polymerase works only 5′→3′, so one strand is made continuously and the other in Okazaki fragments.' },
      { claim: 'The copy keeps both old strands together and makes an all-new molecule.', correction: 'Density-labelling experiments showed instead that replication is semiconservative: each daughter has one old and one new strand.' },
    ],
    prerequisites: ['dna-structure', 'enzyme-function'],
    related: ['cell-cycle', 'mitosis', 'gene-expression-central-dogma', 'sources-of-genetic-variation'],
    simulations: ['dna-replication'],
    views: [V.nucleic],
    terms: ['semiconservative-replication', 'dna-polymerase', 'okazaki-fragment', 'replication-fork'],
    sources: ['nhgri-gg-dna-replication', 'nhgri-gg-double-helix', 'kimball-bp-dna-replication', 'mun-carr-meselson-stahl', 'schwab-2011-dna-fiber'],
    keywords: ['helicase', 'primase', 'ligase', 'topoisomerase', 'leading strand', 'lagging strand', 'semiconservative'],
  },
  {
    slug: 'gene-expression-central-dogma',
    title: 'Gene expression: transcription, translation and the genetic code',
    aliases: ['central dogma', 'protein synthesis', 'transcription and translation', 'genetic code'],
    discipline: BIO, taxonomy: T.expression,
    summary: 'Genetic information flows DNA → RNA → protein; mRNA is read in three-letter codons (64 codons: 61 amino acids, 3 stops).',
    levels: {
      foundational: { body: [
        'A gene holds the instructions that tell a cell how to make a specific protein. The cell does not use the DNA directly: it first makes a working copy in RNA (transcription), then a ribosome reads the copy and strings amino acids together into a protein (translation).',
        'The code is read three letters at a time; each three-letter “word” (a codon) means one amino acid or “stop”.',
      ] },
      intermediate: { body: [
        'There are 64 codons: 61 specify amino acids and 3 are stop codons; AUG is the start codon and also codes for methionine. The code is degenerate: most amino acids are encoded by synonymous codons that differ in the third position of the codon.',
        'A few organisms and organelles use variants of the standard genetic code, which NCBI catalogues as separate translation tables.',
      ] },
      advanced: { body: [
        'Transcription: transcription factors bind promoter sites, usually on the 5′ side of a gene, and recruit RNA polymerase, which reads the template strand 3′→5′ and builds RNA 5′→3′ from ribonucleoside triphosphates, putting U opposite A. Eukaryotes use three polymerases: Pol I for the 28S, 18S and 5.8S rRNA precursor, Pol II for protein-coding genes (mRNA) and snRNAs, and Pol III for 5S rRNA and all tRNAs. Pre-mRNA gets a modified-guanine cap at its 5′ end and a poly(A) tail, and spliceosomes cut out introns and join exons. About 92–94 % of human genes give alternatively spliced pre-mRNAs, so one gene can yield several proteins.',
        'Translation: each amino acid is attached to its own tRNA by one of 20 aminoacyl-tRNA synthetases, and the tRNA’s three-base anticodon pairs, antiparallel, with an mRNA codon; non-standard “wobble” pairing at the third position lets one tRNA read more than one synonymous codon. The small ribosomal subunit scans from the 5′ end to AUG, the initiator tRNA (methionine in eukaryotes, fMet in bacteria) sits in the P site, and each new aminoacyl-tRNA enters the A site with an elongation factor and GTP. No tRNA reads a stop codon; release factors recognise it instead. Many ribosomes read one mRNA at once, forming a polysome.',
        '“DNA → RNA → protein” is a simplification: non-coding RNAs such as rRNA, tRNA, microRNAs and long non-coding RNAs are never translated, and are estimated to make up about three-quarters of nuclear transcription. Which genes a tissue is expressing can be read from its mRNA: reverse transcriptase copies the mRNA into intron-free complementary DNA (cDNA), and short sequences from its ends, expressed sequence tags (ESTs), are matched to the genome.',
      ] },
    },
    misconceptions: [
      { claim: 'Each gene codes for a trait directly.', correction: 'Most genes code for specific proteins or segments of proteins, and the RNA and protein products of many genes regulate the expression of other genes.' },
    ],
    prerequisites: ['dna-structure'],
    related: ['dna-replication', 'cell-differentiation-stem-cells', 'evidence-for-evolution'],
    simulations: [],
    views: [V.code, V.proteins],
    terms: ['codon', 'transcription-dna-rna', 'mrna-translation', 'ribosome'],
    sources: ['nhgri-gg-genetic-code', 'ncbi-genetic-codes', 'nhgri-glossary', 'kimball-bio-transcription', 'kimball-bio-translation', 'kimball-bio-ests'],
    keywords: ['mRNA', 'tRNA', 'codon', 'anticodon', 'start codon', 'stop codon', 'AUG'],
  },

  // ═══════════════════════════ GENETICS ═══════════════════════════
  {
    slug: 'mendelian-inheritance',
    title: 'Mendelian inheritance',
    aliases: ['Mendel’s laws', 'law of segregation', 'law of independent assortment', 'Punnett square'],
    discipline: BIO, taxonomy: T.inheritance,
    summary: 'Alleles separate into different gametes (segregation), and one trait can be inherited independently of another (independent assortment).',
    levels: {
      foundational: { body: [
        'You inherit two copies of most genes, one from each parent. Different versions of a gene are called alleles. Sometimes one version (dominant) hides the other (recessive), which only shows if you have two copies.',
      ] },
      intermediate: { body: [
        'Law of segregation: the two copies of a gene separate into different gametes with equal probability, so a cross of two heterozygotes is predicted to give dominant and recessive phenotypes in a 3:1 ratio (¾ vs ¼). Law of independent assortment: in crosses of peas that differed in two traits, the inheritance of one trait was independent of that of the other. Law of dominance: in a heterozygote the dominant allele’s trait shows.',
        'Dominance does not always hold: in many allele pairs both alleles affect the phenotype, so neither is fully dominant.',
      ] },
      advanced: { body: [
        'The structural basis of Mendel’s rules is chromosome behaviour: meiosis halves the chromosome set (2n → n) and fertilisation restores it (n + n → 2n). Crossing two heterozygotes (Rr × Rr) therefore predicts F2 genotypes of 25% RR, 50% Rr and 25% rr. Mendel tested this by growing round F2 seeds on: about one-third (193 of 565) bred true and two-thirds (372 of 565) did not, as the 1 RR : 2 Rr split among round seeds predicts.',
        'A testcross shows the genotype of an individual with the dominant phenotype, because RR and Rr look alike. The individual is crossed with a homozygous recessive (rr). If it is Rr, half the offspring are predicted to show the recessive trait; Mendel’s testcross gave 106 round and 101 wrinkled peas.',
        'Validity limits: the ratios are probabilities. Mendel’s individual plants deviated widely from 3:1, and the observed ratios approach the prediction only as the sample grows. The model has exceptions: in many allele pairs neither allele is fully dominant, and several gene pairs can affect a phenotype together. In many allele pairs neither allele is fully dominant, several gene pairs can affect one phenotype additively, and many loci are linked rather than assorting independently.',
      ] },
    },
    equations: [
      { expr: '(½R + ½r) × (½R + ½r) = ¼ RR + ½ Rr + ¼ rr', name: 'Monohybrid (Rr × Rr) genotype proportions',
        variables: [{ symbol: 'R, r', meaning: 'dominant and recessive alleles, each carried by half of a heterozygote’s gametes' }, { symbol: '¼ RR, ½ Rr, ¼ rr', meaning: 'expected fractions of offspring with each genotype' }],
        validity: 'Expected values for large numbers of offspring; one gene, equal segregation and random fertilisation. With full dominance RR and Rr share a phenotype, giving 3:1.' },
    ],
    misconceptions: [
      { claim: 'Dominant alleles are more common.', correction: 'Dominance describes how alleles show in a heterozygote: one allele may be expressed to the total exclusion of the other.' },
    ],
    prerequisites: ['meiosis'],
    related: ['genetic-linkage', 'hardy-weinberg'],
    simulations: [],
    views: [],
    terms: ['allele', 'genotype-phenotype', 'dominant-recessive'],
    sources: ['nhgri-gg-mendelian-inheritance', 'kimball-mendel-monohybrid'],
    keywords: ['Mendel', 'monohybrid', 'dihybrid', 'heterozygous', 'homozygous', 'Punnett'],
  },
  {
    slug: 'genetic-linkage',
    title: 'Genetic linkage and recombination',
    aliases: ['linked genes', 'recombination frequency', 'linkage'],
    discipline: BIO, taxonomy: T.inheritance,
    summary: 'Genes close together on one chromosome tend to be inherited together; crossing over separates them more often the farther apart they are.',
    levels: {
      foundational: { body: [
        'Genes that sit near each other on the same chromosome are more likely to be inherited together, like neighbouring words on the same page of a torn-out book.',
        'Crossing over during meiosis swaps DNA between paired homologous chromosomes, giving new combinations of alleles in the gametes.',
      ] },
      intermediate: { body: [
        'Mendel\'s rule of independent assortment holds only if the genes are on separate chromosomes or widely separated on the same chromosome, so closely linked genes do not assort independently. The closer two genes are on a chromosome, the less likely crossing over is to separate them, so the fraction of recombinant offspring rises with distance.',
      ] },
      advanced: { body: [
        'Linkage is measured with a test cross: the heterozygote is mated with a strain homozygous recessive at every locus studied, so each offspring’s phenotype shows which alleles were in the gamete it got from the heterozygote. Offspring are sorted into parental classes (the allele combinations the heterozygote inherited) and recombinant classes (new combinations made by crossing over).',
        'The recombination frequency is the percentage of test-cross offspring that are recombinants, and map distance in centimorgans (cM) follows from it; in the corn example, 3.0% recombinants between C and Sh corresponds to 3.0 cM. In a three-point cross in corn, 28 single and 2 double recombinants between the loci C and Sh among 1000 offspring gave (28 + 2)/1000 = 3.0%, or 3.0 cM. In a three-point cross the rarest classes are the double recombinants, and they identify which locus lies in the middle.',
        'Validity limits: a second crossover between two loci restores the parental combination, so the recombinant percentage understates the true distance more as distance grows. In the corn example, counting C and Bz alone gave 4.6%, against 5.0 cM from adding the two shorter intervals. Recombinants can never exceed 50%, the same value as for genes that assort independently, so counting recombinants alone cannot tell widely separated linked genes from unlinked ones.',
      ] },
    },
    equations: [
      { expr: 'RF = (recombinant offspring ÷ total offspring) × 100%;   d read from RF in cM (C–Sh: 3.0% recombinants, 3.0 cM)', name: 'Recombination frequency and map distance',
        variables: [{ symbol: 'RF', meaning: 'recombination frequency between two loci', unit: '%' }, { symbol: 'recombinant offspring', meaning: 'test-cross offspring showing a non-parental allele combination' }, { symbol: 'total offspring', meaning: 'all test-cross offspring scored' }, { symbol: 'd', meaning: 'map distance between the loci', unit: 'cM' }],
        validity: 'Close loci only: undetected double crossovers make RF underestimate longer distances, and RF cannot exceed 50%.' },
    ],
    prerequisites: ['mendelian-inheritance', 'meiosis'],
    related: ['sources-of-genetic-variation'],
    simulations: ['meiosis'],
    views: [],
    terms: ['crossing-over'],
    sources: ['nhgri-gg-mendelian-inheritance', 'nhgri-gg-linkage', 'nhgri-gg-meiosis', 'nhgri-gg-crossing-over', 'kimball-linkage-maps', 'kimball-three-point-cross'],
  },
  {
    slug: 'hardy-weinberg',
    title: 'Hardy–Weinberg equilibrium',
    aliases: ['Hardy-Weinberg principle', 'HWE', 'p² + 2pq + q²', 'population genetics'],
    discipline: BIO, taxonomy: T.popgen,
    summary: 'Under certain conditions, allele and genotype frequencies in a randomly breeding population stay constant: genotype fractions are p², 2pq and q².',
    levels: {
      foundational: { body: [
        'A population’s gene pool is all the genes its members carry. If mating is random and nothing else pushes on it — no mutation, no gene flow from other populations, no genetic drift and no natural selection — the share of each gene version (allele) stays the same generation after generation. This is the Hardy–Weinberg law.',
        'Evolution is change in the gene pool, so a population in Hardy–Weinberg equilibrium is not evolving. Looking at how the law fails shows which forces cause evolution.',
      ] },
      intermediate: { body: [
        'For one gene with alleles A (frequency p) and a (frequency q), p + q = 1, and after one round of random mating the genotype frequencies are AA = p², Aa = 2pq, aa = q².',
        'Example: if 80% of a hamster population’s gametes carry B (black coat) and 20% carry b (gray), random mating gives 64% BB, 32% Bb and 4% bb. Those hamsters again make 80% B and 20% b gametes, so the starting situation repeats exactly.',
        'The law fails in five situations: mutation, gene flow, genetic drift, nonrandom mating and natural selection. Each is a way the gene pool can change.',
      ] },
      advanced: { body: [
        'The algebra also works backwards. When B is fully dominant, BB and Bb look alike, so the allele frequencies come from the recessive phenotype: 4% gray hamsters means q² = 0.04, so q = 0.2 and p = 0.8, and 2pq = 0.32 of the population are hidden heterozygous carriers.',
        'Because heterozygotes keep passing on the recessive allele, a recessive allele is not lost from the population however rare it is. Under Hardy–Weinberg conditions the population keeps a reservoir of variation, including genes with no present selective value, that selection can act on if conditions change.',
      ] },
    },
    equations: [
      { expr: 'p + q = 1', name: 'Allele frequencies (two alleles)',
        variables: [{ symbol: 'p', meaning: 'frequency of allele A' }, { symbol: 'q', meaning: 'frequency of allele a' }] },
      { expr: '(p + q)² = p² + 2pq + q² = 1', name: 'Hardy–Weinberg genotype frequencies',
        variables: [{ symbol: 'p²', meaning: 'frequency of AA homozygotes' }, { symbol: '2pq', meaning: 'frequency of Aa heterozygotes' }, { symbol: 'q²', meaning: 'frequency of aa homozygotes' }],
        validity: 'Random mating with no mutation, gene flow, genetic drift or natural selection; one gene with two alleles.' },
    ],
    misconceptions: [
      { claim: 'A rare recessive allele will gradually disappear from a population.', correction: 'Under Hardy–Weinberg conditions it does not: heterozygous carriers pass it on, so its frequency stays the same each generation.' },
    ],
    prerequisites: ['mendelian-inheritance'],
    related: ['natural-selection', 'genetic-drift', 'sources-of-genetic-variation'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['gene-pool', 'allele-frequency', 'allele'],
    sources: ['kimball-hardy-weinberg'],
    keywords: ['microevolution', 'null model'],
  },
  {
    slug: 'genetic-drift',
    title: 'Genetic drift, bottlenecks and founder effects',
    aliases: ['drift', 'bottleneck effect', 'founder effect', 'random genetic drift'],
    discipline: BIO, taxonomy: T.popgen,
    summary: 'Chance alone changes allele frequencies, strongly in small populations; bottlenecks and founder events are dramatic cases.',
    levels: {
      foundational: { body: [
        'Genetic drift is change in a population’s genes caused purely by luck — who happens to survive and reproduce — not by any advantage.',
        'Picture drawing 10 marbles from a bag that is half red and half blue: you might easily get 7 red. In a small population, such accidents can wipe an allele out entirely.',
      ] },
      intermediate: { body: [
        'Drift is stronger in smaller populations. In a bottleneck, the population is sharply reduced, so the few survivors carry only some of the alleles, in changed proportions. In a founder effect, a small group starting a new population carries only part of the original variation. Drift can also make an initially rare allele much more frequent.',
      ] },
      advanced: { body: [
        'Drift occurs in all finite populations and is most noticeable in the smallest; ultimately an allele may come to make up 100 % of the gene pool or, just as likely, disappear from it.',
        'In an idealised population of N diploid individuals, the next generation\'s 2N gene copies are a random binomial sample of the last. Heterozygotes are lost over time, and an allele eventually becomes fixed with probability equal to its current frequency. Real populations are summarised by an effective size Nₑ, the size of an ideal population with the same drift; an uneven sex ratio makes it smaller than the actual size.',
      ] },
    },
    misconceptions: [
      { claim: 'Evolution always makes organisms better adapted.', correction: 'Drift changes allele frequencies at random, with no guarantee that the population becomes more fit.' },
    ],
    prerequisites: ['hardy-weinberg'],
    related: ['natural-selection', 'sources-of-genetic-variation', 'speciation'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['bottleneck-effect', 'founder-effect', 'allele-frequency'],
    sources: ['nhgri-gg-genetic-drift', 'kimball-hardy-weinberg', 'mun-carr-bottleneck', 'uconn-eeb348-genetic-drift'],
    keywords: ['effective population size', 'fixation', 'Wright–Fisher'],
  },
  {
    slug: 'sources-of-genetic-variation',
    title: 'Mutation, gene flow and nonrandom mating',
    aliases: ['gene flow', 'mutation', 'migration (genetics)', 'assortative mating', 'genetic variation'],
    discipline: BIO, taxonomy: T.popgen,
    summary: 'Mutation creates new alleles, gene flow can introduce new genes or alter existing gene frequencies, and nonrandom mating can alter gene frequencies.',
    levels: {
      foundational: { body: [
        'Evolution needs variety to work on. Mutations — changes in DNA — create brand-new versions of genes. Gene flow, when members of one population breed with immigrants from an adjacent population, can introduce new genes or alter existing gene frequencies.',
        'Who mates with whom also matters: if individuals (usually females) are choosy in selecting mates, gene frequencies may become altered.',
      ] },
      intermediate: { body: [
        'Mutations are the raw materials of evolution: they are the only way new alleles are created, though most mutations we observe are harmful or, at best, neutral. Gene flow can introduce new genes or alter existing gene frequencies, and it increases the variability of the gene pool. Nonrandom mating, such as choosy mate selection or assortative mating (preferring similar phenotypes), breaks a cornerstone of Hardy–Weinberg equilibrium and can alter gene frequencies.',
      ] },
      advanced: { body: [
        'Mutation is the only way new alleles and new regulatory regions are created. Most copying errors are repaired, so a mutation is in effect a failure of DNA repair. Single-base substitutions can be missense (one amino acid changed), nonsense (a STOP codon created) or silent (no change in the product); small insertions or deletions can shift the reading frame, and translocations move chromosome pieces. Most mutations that are observed are harmful or, at best, neutral. Only germline mutations reach the next generation; a somatic mutation disappears with the individual.',
        'Mutation rates are measured by sequencing. Comparing the complete genome sequences of two children and their parents gave about 70 new mutations in each child. Sequencing 198 laboratory lines of the nematode C. elegans gave 2.1 × 10⁻⁸ mutations per base pair per generation. Because such rates are low, recurrent mutation of one allele into another probably plays only a minor role in evolution by itself; its importance lies in supplying the new alleles.',
        'Gene flow, by immigrants from an adjacent population, can introduce new alleles or shift existing frequencies, and it increases the variability of the gene pool; comparison of human and Neanderthal genomes suggests that 1–3% of our genes were acquired this way. Nonrandom mating acts on genotypes: inbreeding predisposes to homozygosity, which exposes recessive alleles to selection.',
      ] },
    },
    misconceptions: [
      { claim: 'Organisms mutate in order to adapt to their environment.', correction: 'Mutations are the raw materials of evolution, providing the raw material on which natural selection can act.' },
    ],
    prerequisites: ['hardy-weinberg'],
    related: ['genetic-drift', 'natural-selection', 'meiosis', 'dna-replication'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['allele', 'gene-pool'],
    sources: ['nhgri-gg-genetic-drift', 'nhgri-gg-mutation', 'nhgri-gg-evolution', 'kimball-mutation-evolution', 'kimball-mutation-causes', 'kimball-hardy-weinberg'],
  },

  // ═══════════════════════════ EVOLUTION ═══════════════════════════
  {
    slug: 'natural-selection',
    title: 'Evolution by natural selection',
    aliases: ['Darwinian evolution', 'survival of the fittest', 'descent with modification', 'adaptation'],
    discipline: BIO, taxonomy: T.selection,
    summary: 'Heritable variation plus overproduction and differential survival make advantageous traits more common over generations.',
    levels: {
      foundational: { body: [
        'In every generation more young are born than can survive. They vary, and some of that variation is inherited. Individuals with traits that help them survive and reproduce leave more offspring, so those traits become more common over many generations.',
        'Bacteria becoming resistant to antibiotics is a fast, everyday example: treatment can select for resistance among the bacteria that remain.',
      ] },
      intermediate: { body: [
        'Natural selection, the mechanism proposed by Darwin, rests on: overproduction, so individuals struggle for limited resources; variation among individuals; inheritance of some of that variation; and better survival and reproduction of the best adapted. Darwin held that all living things are the descendants, with modifications, of earlier species.',
        'Populations evolve, not individuals. Selection acts on phenotypes but changes allele frequencies, and it can only work on variation already present.',
      ] },
      advanced: { body: [
        'Selection against a recessive phenotype with fitness w = 1 − s changes the dominant allele’s frequency in one generation by Δp = s·p₀q₀² / (1 − s·q₀²). A rare recessive advantageous allele spreads slowly at first because it is mostly hidden in heterozygotes. Selection is measured by comparing individuals that survived with those that died, and by tracking traits across generations.',
      ] },
    },
    equations: [
      { expr: 'Δp = s·p₀·q₀² / (1 − s·q₀²)', name: 'Selection against a recessive phenotype',
        variables: [{ symbol: 'Δp', meaning: 'change in frequency of the dominant allele after one generation' }, { symbol: 's', meaning: 'selection coefficient, s = 1 − w, where w is the fitness of the recessive phenotype' }, { symbol: 'p₀, q₀', meaning: 'initial frequencies of the dominant and recessive alleles' }],
        validity: 'One generation; otherwise Hardy-Weinberg conditions (no mutation, gene flow, drift or nonrandom mating).' },
    ],
    analogy: { text: 'Like a sieve that, generation after generation, lets through more of the variants that fit the current environment.', limits: 'A sieve is passive and fixed; environments change, mates and predators shape the “holes”, and fitness is reproductive success, not just survival.' },
    misconceptions: [
      { claim: 'Individuals evolve during their lifetimes.', correction: 'Evolution is a change in the genotypes of a population across generations, not a change within one individual.' },
      { claim: 'Organisms evolve on purpose, to meet a need.', correction: 'Selection can only sort variation that already exists; new alleles arise only by mutation.' },
      { claim: 'Evolution is “just a theory”.', correction: 'In science a theory is a powerful explanation for a broad set of observations, strongly supported by many different lines of evidence.' },
    ],
    prerequisites: ['hardy-weinberg'],
    related: ['genetic-drift', 'sources-of-genetic-variation', 'evidence-for-evolution', 'speciation', 'species-interactions'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['relative-fitness', 'allele-frequency'],
    sources: ['nhgri-gg-evolution', 'kimball-evolution-adaptation', 'kimball-hardy-weinberg', 'kimball-bp-antibiotics', 'teshima-przeworski-2006-dominance', 'undsci-science-multiple-levels'],
    keywords: ['Darwin', 'Wallace', 'fitness', 'antibiotic resistance', 'adaptation'],
  },
  {
    slug: 'evidence-for-evolution',
    title: 'Evidence for evolution',
    aliases: ['proof of evolution', 'homologous structures', 'fossil record', 'common ancestry'],
    discipline: BIO, taxonomy: T.evidence,
    summary: 'Fossils, shared embryonic stages, the geography of species and shared genes all point to common descent.',
    levels: {
      foundational: { body: [
        'Many independent kinds of evidence show that living things share ancestors. Fossils record how life has changed through time. A human arm and a whale flipper are built from the same kinds of bones. Islands have species found nowhere else. And different species share many of the same genes.',
      ] },
      intermediate: { body: [
        'Fossils show how organisms have changed through time. Related groups share early embryonic features: vertebrate embryos all pass through a stage with a notochord, a tail and paired gill grooves, and closer relatives share such stages longer. Biogeography matches descent and dispersal: a single finch species reaching the Galápagos gave rise to the many species found only there. Molecular evidence: many genes are shared or related among species.',
      ] },
      advanced: { body: [
        'Fossil ages come from radiometric dating, usually of volcanic ash near the fossils. A radioactive isotope decays to its product at a fixed rate, described by its half-life: the time for one-half of the original atoms to decay. Each isotope system suits different materials and time spans. Uranium-238 → lead-206 (half-life 4.5 billion years) dates zircon crystals; potassium-40 → argon-40 (1.25 billion years) dates volcanic rock, including lava flows and ash; carbon-14 → nitrogen-14 (5,730 years) dates previously living material, but only over about 100 to 50,000 years.',
        'Validity limits: fossils are often found in rock types that cannot be dated directly, and fossilisation replaces the original organic matter with minerals, so most fossils are dated by bracketing. Volcanic ash beds are dated (for example by the argon-40/argon-39 method), and a fossil found above a dated bed is younger and one below it is older. At Hagerman Fossil Beds National Monument, a fossil dog jaw lies below an ash bed dated to 3.84 million years and above a bed put at at least 3.9 million years, so its age is a range, not a single date.',
        'Evolution can also be measured directly in living populations. On Daphne Major in the Galápagos, a 1976–77 drought cut a population of the finch Geospiza fortis from 1400 to 200; survivors had larger beaks, and their offspring’s average beak depth was 4–5% greater than before. Near Manchester, a black form of the peppered moth first found in 1849 made up 90% of the local population within a century.',
      ] },
    },
    prerequisites: ['natural-selection'],
    related: ['speciation', 'gene-expression-central-dogma'],
    simulations: [],
    views: [{ label: 'Climate through geological time', route: '#/meteorology/deeptime' }],
    terms: ['homologous-structure'],
    sources: ['nhgri-gg-evolution', 'ncbi-genetic-codes', 'nps-radiometric-age-dating', 'nps-old-dog-in-the-sand-2022',
      'kimball-evolution-adaptation', 'usgs-gip-fossil-succession', 'kimball-speciation', 'kimball-bp-recapitulation',
      'nhgri-comparative-genomics', 'tepapa-whale-movement'],
    keywords: ['fossils', 'biogeography', 'embryology', 'vestigial'],
  },
  {
    slug: 'speciation',
    title: 'Speciation',
    aliases: ['formation of new species', 'allopatric speciation', 'sympatric speciation', 'adaptive radiation'],
    discipline: BIO, taxonomy: T.diversity,
    summary: 'New species often form when subpopulations are geographically isolated (allopatric); some evidence suggests they can form without separation (sympatric).',
    levels: {
      foundational: { body: [
        'A species is, roughly, a group of populations whose members do or could interbreed, and that do not interbreed with other such groups when they have the chance. A horse and a donkey can mate, but their offspring, the mule, is sterile.',
        'New species often form when part of a population is geographically isolated, as Darwin\'s finches are on different islands. Each part changes in its own way. If they later meet again and no longer interbreed, they have become separate species.',
      ] },
      intermediate: { body: [
        'Allopatric speciation: geographic isolation of subpopulations lets natural selection, genetic drift and founder effects build distinct gene pools. Darwin’s finches are the classic case: one ancestral species reaching the Galápagos gave rise to at least 13 species. Sympatric speciation happens without geographic separation; some biologists doubt it occurs, but three-spined sticklebacks in British Columbian lakes are best explained by it.',
        'Isolating mechanisms may be prezygotic, acting before fertilization (mate choice, different habitats, different flowering times, differences in the sex organs, sperm failing to reach or fuse with the egg), or postzygotic, acting after it (hybrids less viable or less fertile, as with the mule). Adaptive radiation is the formation of many diverse species from a single ancestral one.',
      ] },
      advanced: { body: [
        'In flowering plants, hybridization followed by a doubling of the chromosome number (polyploidy) has often produced new species: the polyploids are fertile with each other but cannot breed with either parent. Hybrids can also become new species without polyploidy, as in three sunflower species descended from ancient crosses of Helianthus annuus and H. petiolaris.',
        'When separated species meet again, natural selection can make their isolating mechanisms stricter, because individuals that avoid producing less-fit hybrids are favoured. This is called reinforcement.',
        'Speciation can also happen along a cline, a gradual change across a large range. If the range bends round so that its two ends meet and cannot interbreed, they form a ring species (parapatric speciation), as proposed for the Ensatina salamanders of California.',
      ] },
    },
    misconceptions: [
      { claim: 'Animals that look alike are the same species.', correction: 'What matters is whether they interbreed. The medium and large tree finches would be counted as subspecies of one species, but on Floreana Island they live together and keep separate, so they are two species.' },
    ],
    openQuestions: ['Some biologists think that forming new species always requires geographic isolation, and some doubt that sympatric speciation ever occurs; indirect evidence such as the stickleback lakes suggests it can.'],
    prerequisites: ['natural-selection', 'genetic-drift'],
    related: ['evidence-for-evolution', 'sources-of-genetic-variation'],
    simulations: [],
    views: [],
    terms: ['biological-species-concept', 'reproductive-isolation'],
    sources: ['kimball-speciation'],
    keywords: ['polyploidy', 'hybrid', 'reproductive isolation'],
  },

  // ═══════════════════════════ ECOLOGY ═══════════════════════════
  {
    slug: 'exponential-population-growth',
    title: 'Exponential population growth',
    aliases: ['J-shaped growth', 'unlimited growth', 'intrinsic rate of increase'],
    discipline: BIO, taxonomy: T.populations,
    summary: 'A population whose growth rate is proportional to its size, dN/dt = rN with r positive, grows exponentially.',
    levels: {
      foundational: { body: [
        'A population grows like money earning compound interest: new individuals soon have offspring of their own, so the bigger the population, the faster it grows. Plotted over time this gives a steeply rising exponential curve.',
        'It cannot last. Sooner or later resources such as food run short. Paramecia or yeast in a culture grow exponentially at first, then level off.',
      ] },
      intermediate: { body: [
        'The growth rate is proportional to population size: dN/dt = rN. Here r is the rate of natural increase, the per-capita birth rate minus the per-capita death rate (r = b − d). As long as r is positive, the population grows exponentially.',
        'For people, r is often given per year. Example: with 18 births and 6 deaths per 1000 people per year, Sri Lanka in 2012 had r = 12/1000 = 1.2% per year.',
      ] },
      advanced: { body: [
        'Solving gives N(t) = N₀·e^(rt). Setting N = 2N₀ gives the doubling time t = ln 2 / r ≈ 0.69 / r. For Sri Lanka, 0.69 / 0.012 ≈ 57.5 years. That forecast assumes r stays the same, which it almost certainly will not.',
      ] },
    },
    equations: [
      { expr: 'dN/dt = rN,  r = b − d   ⇒   N(t) = N₀·e^(rt)', name: 'Exponential (Malthusian) growth',
        variables: [{ symbol: 'N', meaning: 'population size', unit: 'individuals' }, { symbol: 'N₀', meaning: 'initial population size', unit: 'individuals' }, { symbol: 'r', meaning: 'rate of natural increase (per-capita birth rate b minus death rate d)', unit: 'time⁻¹' }, { symbol: 't', meaning: 'time' }],
        validity: 'Constant per-capita birth and death rates; unrealistic over long times, because growth is eventually checked by running out of resources.' },
      { expr: 't_double = ln 2 / r ≈ 0.69 / r', name: 'Doubling time',
        variables: [{ symbol: 't_double', meaning: 'time for the population to double' }, { symbol: 'r', meaning: 'rate of natural increase', unit: 'time⁻¹' }],
        validity: 'Only while r stays constant.' },
    ],
    misconceptions: [
      { claim: 'Exponential means simply “very fast”.', correction: 'Exponential means growth in proportion to current size, like compound interest. As long as r is positive the population follows an exponential growth curve, because at the end of each period the base against which the rate is applied has grown.' },
    ],
    prerequisites: [],
    related: ['logistic-growth', 'predator-prey'],
    simulations: ['population-dynamics'],
    views: [],
    terms: ['intrinsic-growth-rate'],
    sources: ['kimball-human-population', 'chasnov-malthusian-growth', 'chasnov-logistic-equation', 'kimball-population-growth'],
    keywords: ['doubling time', 'J curve'],
  },
  {
    slug: 'logistic-growth',
    title: 'Logistic growth and carrying capacity',
    aliases: ['carrying capacity', 'S-shaped growth', 'logistic model', 'density dependence'],
    discipline: BIO, taxonomy: T.populations,
    summary: 'As a population nears the environment’s carrying capacity K its growth slows, giving an S-shaped curve that levels off.',
    levels: {
      foundational: { body: [
        'Real populations cannot grow forever: eventually growth is checked by the over-consumption of resources. Growth is fast at first, then slows, and the population levels off at the most the environment can support — the carrying capacity.',
        'Yeast growing in a culture follows this S-shaped curve. It levels off as the food runs out and the alcohol the yeast make builds up.',
      ] },
      intermediate: { body: [
        'The logistic model multiplies exponential growth by a “growth realization factor”, (K − N)/K: dN/dt = rN(K − N)/K. When N is far below K the factor is close to 1 and growth is nearly exponential; as N approaches K it falls to zero and growth stops. Growth is fastest at N = K/2, which fisheries managers call the maximum sustainable yield.',
        'Real populations are unlikely to follow the curve exactly. Reindeer on St Paul Island in the Bering Sea, for example, went through a severe boom-and-bust cycle. Population growth is held back by density-dependent checks (competition, predation, parasitism, emigration) and by density-independent ones such as droughts, floods and fires.',
      ] },
      advanced: { body: [
        'Solution: N(t) = N₀ / (N₀/K + (1 − N₀/K)·e^(−rt)). It starts at N₀, tends to K as t grows, and becomes ordinary exponential growth if K is very large. The fixed point N = 0 is unstable and N = K is stable.',
        'K depends on the environment, not just the species. Adding fresh medium to a yeast culture restarts exponential growth until a new, higher plateau is reached. For the same reason, cutting off rats’ food lowers K and makes their population fall, and losing habitat lowers K for an endangered species.',
      ] },
    },
    equations: [
      { expr: 'dN/dt = rN(K − N)/K', name: 'Logistic growth',
        variables: [{ symbol: 'N', meaning: 'population size', unit: 'individuals' }, { symbol: 'r', meaning: 'rate of natural increase (growth rate when N is small)', unit: 'time⁻¹' }, { symbol: 'K', meaning: 'carrying capacity', unit: 'individuals' }, { symbol: 't', meaning: 'time' }],
        validity: 'Simplest model with a carrying capacity: per-capita growth falls in a straight line from r at N = 0 to zero at N = K; r and K constant. Real populations are unlikely to follow it exactly.' },
    ],
    misconceptions: [
      { claim: 'Populations sit exactly at carrying capacity.', correction: 'Real populations rarely follow the logistic curve exactly; some boom and crash. K itself changes when the environment changes, for example when food is added or habitat is lost.' },
    ],
    prerequisites: ['exponential-population-growth'],
    related: ['predator-prey', 'species-interactions'],
    simulations: ['population-dynamics'],
    views: [],
    terms: ['carrying-capacity', 'intrinsic-growth-rate'],
    sources: ['kimball-population-growth', 'chasnov-logistic-equation'],
    keywords: ['S curve', 'sigmoid', 'density-dependent', 'K'],
  },
  {
    slug: 'predator-prey',
    title: 'Predator–prey cycles (Lotka–Volterra)',
    aliases: ['Lotka-Volterra', 'predator prey model', 'population cycles', 'lynx and hare'],
    discipline: BIO, taxonomy: T.populations,
    summary: 'Predator and prey numbers can rise and fall in linked cycles, with the predator peak lagging the prey peak.',
    levels: {
      foundational: { body: [
        'When prey are plentiful, predators catch more of them and raise more young. More predators then eat more prey, so the prey decline; with less to eat, the predators decline too, and the prey can recover. The cycle starts again.',
        'The classic example is the snowshoe hare and the lynx. Pelt records from Hudson Bay Company trading posts in Canada show both rising and falling in roughly 10-year cycles, with lynx numbers closely following hare numbers.',
      ] },
      intermediate: { body: [
        'Predator numbers follow prey numbers with a delay, so the two curves are out of step. In Greenland, lemmings cycle every 4 years and their main predator, the stoat, follows with a 1-year lag.',
        'Predation is not always the cause of a cycle. When all predators were removed from test areas in Finland, the 3-year vole cycles stopped, so predation was driving them. For the snowshoe hare the causes are still debated, and lynx predation was probably only one factor.',
      ] },
      advanced: { body: [
        'Lotka and Volterra independently proposed this model in the 1920s. Prey grow exponentially when there are no predators. Predators decline exponentially when there is no prey. Contact between the two removes prey and, through a conversion factor, adds new predators.',
        'Besides (0, 0), the only fixed point is U* = β/(eγ), V* = α/γ. Small disturbances around it neither grow nor fade but oscillate, with period 2π/√(αβ). The long-term solution depends on the starting numbers, which is usually considered a flaw of the model. In the solutions, predator peaks lag prey peaks.',
      ] },
    },
    equations: [
      { expr: 'dU/dt = αU − γUV,   dV/dt = eγUV − βV', name: 'Lotka–Volterra predator–prey equations',
        variables: [{ symbol: 'U', meaning: 'prey population' }, { symbol: 'V', meaning: 'predator population' }, { symbol: 'α', meaning: 'prey per-capita birth rate without predators', unit: 'time⁻¹' }, { symbol: 'γ', meaning: 'fraction of prey caught per predator per unit time', unit: 'time⁻¹' }, { symbol: 'e', meaning: 'conversion factor from eaten prey to newborn predators' }, { symbol: 'β', meaning: 'predator per-capita death rate without prey', unit: 'time⁻¹' }],
        validity: 'Simplification: prey have unlimited food, predators starve without prey, and contact between the two is the only coupling. Long-term behaviour depends on the starting numbers.' },
    ],
    misconceptions: [
      { claim: 'Predators simply wipe out their prey.', correction: 'Sometimes they do: in flour-beetle cultures, Tribolium ate Oryzaephilus eggs and pupae until Oryzaephilus died out. But when pieces of glass tubing gave the prey a refuge, the two species coexisted indefinitely. Hare and lynx have cycled together for decades.' },
    ],
    openQuestions: ['What drives the snowshoe hare’s boom-and-bust cycle is still debated; lynx predation was probably only one factor.'],
    prerequisites: ['logistic-growth'],
    related: ['species-interactions', 'trophic-levels-energy-flow'],
    simulations: ['population-dynamics'],
    views: [],
    terms: [],
    sources: ['chasnov-lotka-volterra', 'kimball-population-growth'],
    keywords: ['lynx', 'snowshoe hare', 'oscillation', 'Lotka', 'Volterra'],
  },
  {
    slug: 'species-interactions',
    title: 'Species interactions: competition, symbiosis and keystone species',
    aliases: ['community ecology', 'competition', 'symbiosis', 'mutualism', 'parasitism', 'keystone species'],
    discipline: BIO, taxonomy: T.populations,
    summary: 'Species compete, prey on one another or live in close association (symbiosis); a keystone species greatly affects its environment\'s structure and complexity.',
    levels: {
      foundational: { body: [
        'Most interactions between species are about food: competing for it, eating others and avoiding being eaten. Some species live closely together for a long time: plant roots and fungi help each other, and a tapeworm lives inside a host and harms it.',
        'A keystone species dramatically affects the structure and complexity of its environment. Sea otters eat sea urchins; with fewer urchins grazing the kelp, the coastal ecosystem is more diverse.',
      ] },
      intermediate: { body: [
        'When two species\' niches overlap, they may be forced into competition for the resources of that niche. In G. F. Gause’s experiments, two Paramecium species each thrived alone, but grown together P. caudatum declined to extinction. In more varied natural habitats the weaker competitor is usually not driven out, and competition can drive character displacement: the two species evolve apart in the trait they use to share a resource.',
        'Symbiosis is a long, close association in which at least one partner benefits: mutualism (both benefit, e.g. mycorrhizal fungi helping plant roots absorb nitrogen and phosphorus), commensalism (one benefits, the other is unaffected, e.g. a remora picking up a shark’s scraps) and parasitism (the parasite feeds on the host and harms it).',
      ] },
      advanced: { body: [
        'A simple competition model couples two logistic equations: dN₁/dt = r₁N₁(1 − (N₁ + α₁₂N₂)/K₁), and likewise for N₂. If both species fill the same niche and use resources at the same rate, they cannot coexist and the one with the larger carrying capacity wins. Stable coexistence is possible only if α₁₂K₂ < K₁ and α₂₁K₁ < K₂.',
        'Character displacement has been watched happening. On Daphne Major in the Galápagos, the large ground finch competed with the larger-beaked medium ground finches for big seeds during the 2003–2004 drought. The medium ground finches born in 2005 had beaks on average over 5% smaller than their parents’ generation.',
        'Hosts and parasites evolve together. After myxoma virus was released against rabbits in Australia in 1950, the rabbits became more resistant and the virus became less virulent. Relationships can also shift over time: amoebas infected with bacteria in K. W. Jeon’s lab became dependent on them within five years, turning parasitism into mutualism.',
      ] },
    },
    analogy: { text: 'A keystone at the top of an arch: small, but it holds the structure in shape.', limits: 'When sea otters are present, they eat sea urchins, which lowers grazing pressure on kelp and gives a more diverse nearshore ecosystem.' },
    prerequisites: ['logistic-growth'],
    related: ['predator-prey', 'trophic-levels-energy-flow', 'natural-selection'],
    simulations: ['population-dynamics'],
    views: [],
    terms: ['keystone-species', 'symbiosis', 'competitive-exclusion'],
    sources: ['kimball-symbiosis', 'kimball-population-growth', 'chasnov-species-competition', 'nps-sean-sea-otters'],
    keywords: ['niche', 'resource partitioning', 'commensalism'],
  },
  {
    slug: 'trophic-levels-energy-flow',
    title: 'Food webs, trophic levels and energy flow',
    aliases: ['food chain', 'food web', 'energy pyramid', 'ecological efficiency', 'primary productivity'],
    discipline: BIO, taxonomy: T.ecosystems,
    summary: 'Energy enters food chains through producers (mainly photosynthesis); at each link much of it is dissipated to the environment, ultimately as heat.',
    levels: {
      foundational: { body: [
        'Energy flows through living things along food chains: grass is eaten by a grasshopper, the grasshopper by a toad, the toad by a snake and the snake by a hawk. Each feeding step is a trophic level.',
        'At every step a large part of the energy is lost, ultimately as heat, so there is far less energy for the animals higher up. Predators are usually bigger than their prey and have less total biomass, so there are far fewer of them.',
      ] },
      intermediate: { body: [
        'All food comes from producers (autotrophs), mainly plants doing photosynthesis. Some bacteria, called chemoautotrophs, instead make food from carbon dioxide using energy from oxidizing inorganic substances such as hydrogen sulfide. Herbivores are primary consumers; carnivores are secondary, tertiary or higher consumers. Most food chains interconnect into food webs.',
        'Gross productivity is the energy trapped in organic matter at a trophic level over a set time. Net productivity is what remains after that level’s own respiration. A cattail marsh traps only 2.2% of the visible sunlight falling on it, and at least half of that is used in the plants’ own respiration.',
        'Conversion efficiency compares net production at one trophic level with the next; at Silver Springs, 1478/8833 = 17% from producers to primary consumers. In H. T. Odum’s study of Silver Springs, Florida, it was 17% from producers to primary consumers and 4.5% from primary to secondary consumers.',
      ] },
      advanced: { body: [
        'Across ecosystems, about 10% is a typical average conversion efficiency from producers to herbivores, and herbivores to carnivores averages about 1%. At Silver Springs the gap between gross and net production was larger for animals than for producers, reflecting the animals’ greater activity. The steady loss at each level gives the pyramids of energy, biomass and numbers.',
        'Net productivity can be measured by harvesting and weighing the plant material grown on 1 m² over a set time; a gram of plant material yields about 4.25 kcal when burned. Values vary widely: about 500 kcal/m²/year for desert, about 15,000 for tropical rain forest, and 25,000 for sugar cane in Hawaii.',
        'In a mature ecosystem little or no energy is stored from year to year. At Silver Springs, all of the producers’ gross production was eventually lost to respiration, decay and export downstream. Some ecosystems do store energy, such as a growing young forest, or a bog where slow decay lets peat build up.',
      ] },
    },
    misconceptions: [
      { claim: 'Energy is recycled in an ecosystem.', correction: 'Energy passes along a food chain and is dissipated back to the environment at each link, ultimately as heat. At every link of a food chain a large part is dissipated, ultimately as heat, and all the light energy trapped by photosynthesis is eventually released as heat.' },
      { claim: 'Exactly 10 % of energy passes to each level.', correction: 'About 10% is only an average for producers to herbivores. At Silver Springs it was 17%, the next step was 4.5%, and herbivores to carnivores averages about 1%.' },
    ],
    prerequisites: ['photosynthesis'],
    related: ['nutrient-cycles-ecology', 'predator-prey', 'species-interactions', 'cellular-respiration'],
    simulations: [],
    views: [V.oceans],
    terms: ['trophic-level', 'net-primary-productivity'],
    sources: ['kimball-food-chains', 'kimball-ecosystem-productivity', 'kimball-symbiosis'],
    keywords: ['producer', 'consumer', 'decomposer', 'autotroph', 'heterotroph', 'GPP', 'NPP'],
  },
  {
    slug: 'nutrient-cycles-ecology',
    title: 'Nutrient cycles: carbon and nitrogen in ecosystems',
    aliases: ['biogeochemical cycles', 'nitrogen cycle', 'carbon cycle (biology)', 'nutrient cycling'],
    discipline: BIO, taxonomy: T.ecosystems,
    summary: 'Matter is recycled: photosynthesis and respiration move carbon; bacteria fix, convert and release nitrogen.',
    levels: {
      foundational: { body: [
        'Carbon flows between reservoirs in an exchange called the carbon cycle, which has slow and fast components. Plants and phytoplankton take carbon dioxide from the atmosphere into their cells, and animals, including people, eat the plants or plankton.',
        'Nitrogen, needed for proteins and nucleic acids, is abundant in air but most organisms cannot use it in that form; certain bacteria and archaea fix it, some living in symbiosis with legumes.',
      ] },
      intermediate: { body: [
        'Carbon: autotrophs take up CO₂ by photosynthesis; respiration by all organisms (and decay) returns it. Slow geological cycling stores carbon in rocks such as limestone and in fossil fuels; volcanoes and fossil-fuel burning release it.',
      ], steps: [
        'Nitrogen fixation: N₂ is turned into usable forms by certain bacteria and archaea, some living free in the soil and some in symbiosis with plants such as legumes.',
        'Decay: microorganisms of decay break down the molecules in excretions and dead organisms into ammonia.',
        'Nitrification: bacteria oxidise ammonia to nitrite (NO₂⁻), and others oxidise nitrite to nitrate (NO₃⁻).',
        'Denitrification: bacteria convert nitrate back to N₂ gas.',
      ] },
      advanced: { body: [
        'Nitrogen: breaking the N₂ molecule takes a great deal of energy. Biological fixation needs a complex set of enzymes and a huge expenditure of ATP, and only certain bacteria and archaea can do it. Lightning and industrial fixation (nitrogen and hydrogen combined at high pressure, about 600 °C, with a catalyst) also fix nitrogen; atmospheric fixation probably supplies some 5–8% of the total, and agriculture may now be responsible for one-half of the nitrogen fixed on Earth. In nitrification, Nitrosomonas oxidises ammonia to nitrite and Nitrobacter oxidises nitrite to nitrate. The four-step list is a simplification: some Nitrospira bacteria (reported in 2015) carry out both nitrification steps, some archaea also oxidise ammonia, and in anaerobic sediments anammox bacteria turn ammonium and nitrite directly into N₂ (NH₄⁺ + NO₂⁻ → N₂ + 2H₂O), perhaps as much as half of the ocean’s denitrification. Denitrification can also release nitrous oxide, a greenhouse gas about 300 times as potent as CO₂.',
        'Carbon moves on two timescales. In the slow cycle, carbon takes 100–200 million years to move between rocks, soil, ocean and atmosphere, and 10¹³–10¹⁴ grams move through it each year; 10¹⁵–10¹⁷ grams a year move through the fast, biological cycle, whose timescale is a lifespan. Human emissions are on the order of 10¹⁵ grams of carbon a year.',
        'How it is measured: atmospheric CO₂ measured at Mauna Loa, Hawaii, has risen steadily since 1957, and on top of the rise it oscillates each year: concentrations rise in the Northern Hemisphere winter and fall when plants regrow in spring, with about 2 parts per million drawn out of the atmosphere at the August peak. Satellite instruments (MODIS) measure how much carbon plants and phytoplankton turn into new matter as they grow.',
      ] },
    },
    prerequisites: ['photosynthesis', 'cellular-respiration'],
    related: ['trophic-levels-energy-flow'],
    simulations: [],
    views: [V.photosynthesis, V.microbes],
    terms: ['nitrogen-fixation'],
    sources: ['nasa-carbon-cycle-2011', 'kimball-nitrogen-cycle'],
    keywords: ['nitrification', 'denitrification', 'decomposition'],
  },

  // ═══════════════════════════ ORGANISMS ═══════════════════════════
  {
    slug: 'homeostasis',
    title: 'Homeostasis and feedback',
    aliases: ['negative feedback', 'positive feedback', 'set point', 'thermoregulation'],
    discipline: BIO, taxonomy: T.systems,
    summary: 'Bodies keep internal conditions near set points by negative feedback (sensor → control centre → effector); positive feedback amplifies.',
    levels: {
      foundational: { body: [
        'Homeostasis is the body’s ability to keep conditions inside relatively stable, such as temperature and blood sugar, even when the outside world changes.',
        'It works like a home thermostat: when you get too hot, you sweat and the blood vessels in your skin widen to lose heat; when you are too cold, those vessels narrow and your muscles shiver to make heat.',
      ] },
      intermediate: { body: [
        'A receptor (sensor) detects a change in a variable and signals a control centre, often in the brain, which compares it with the set point and directs an effector to correct it. For body temperature the control centre is the hypothalamus, and the effectors include skeletal muscle, sweat glands and skin blood vessels.',
        'Negative feedback reverses a change, bringing the variable back toward its set point. Hormones work this way too: insulin lowers blood glucose when it has risen and glucagon raises it when it has fallen; low blood calcium stimulates parathyroid hormone and high calcium suppresses it.',
      ] },
      advanced: { body: [
        'Positive feedback pushes a variable further from its set point. It is often a sign that negative feedback has failed, as when severe blood loss weakens the heart, but it is useful in childbirth: oxytocin strengthens uterine contractions, stretching of the cervix triggers more oxytocin, and the loop continues until birth.',
        'Set points can move. In an infection the set point for body temperature can rise for a while, which is a fever.',
      ] },
    },
    analogy: { text: 'A home thermostat switching heating on and off to hold a set temperature.', limits: 'Bodies use a variety of organs and organ systems to keep variables near their set points, and set points themselves can change.' },
    misconceptions: [
      { claim: 'Homeostasis means conditions never change.', correction: 'Walter Cannon stressed that homeostasis “means a condition that may vary, but which is relatively constant”: values are kept within a normal range, not fixed.' },
    ],
    history: [
      { text: 'Claude Bernard described the body’s automatic regulation of its internal conditions in 1854, and Walter Cannon named it homeostasis in 1926.', source: 'byui-homeostasis-explained' },
    ],
    prerequisites: [],
    related: ['enzyme-function', 'synaptic-transmission'],
    simulations: [],
    views: [V.systems, V.body],
    terms: ['homeostatic-set-point', 'negative-feedback-physiology'],
    sources: ['byui-homeostasis-explained', 'byui-homeostasis-feedback', 'kimball-bio-human-hormones', 'seer-body-functions'],
    keywords: ['insulin', 'glucagon', 'thermostat', 'hypothalamus', 'fever', 'endotherm', 'ectotherm'],
  },
  {
    slug: 'resting-membrane-potential',
    title: 'Resting membrane potential',
    aliases: ['membrane potential', 'resting potential', 'Nernst potential', 'Goldman equation'],
    discipline: BIO, taxonomy: T.nerves,
    summary: 'Unequal ion concentrations and selective leakiness leave the inside of a resting neuron negative relative to the outside.',
    levels: {
      foundational: { body: [
        'Every cell is a tiny battery. Pumps in the membrane keep more potassium inside and more sodium outside. Potassium leaks out more easily than sodium leaks in, leaving the inside slightly negative.',
        'In a resting nerve cell the inside sits a few tens of millivolts (thousandths of a volt) below the outside — the stored charge that nerve signals use.',
      ] },
      intermediate: { body: [
        'The Na⁺/K⁺ pump builds the gradients (more K⁺ inside, more Na⁺ outside). At rest, K⁺ leak channels outnumber Na⁺ leak channels, so the membrane is most permeable to K⁺ and the potential sits close to (but less negative than) the K⁺ equilibrium potential. The exact value varies with cell type and species.',
      ] },
      advanced: { body: [
        'For one ion, the Nernst equation gives the voltage that exactly balances its concentration gradient. With several permeant ions, the Goldman–Hodgkin–Katz equation weights each by its permeability; during the nerve impulse the membrane\'s sodium permeability rises sharply. Membrane potential is measured with an intracellular microelectrode relative to the bath.',
      ] },
    },
    equations: [
      { expr: 'E_X = (R·T / (z·F)) · ln([X]out / [X]in)', name: 'Nernst equation',
        variables: [{ symbol: 'E_X', meaning: 'equilibrium potential of ion X (inside relative to outside)', unit: 'V' }, { symbol: 'R', meaning: 'molar gas constant', unit: 'J mol⁻¹ K⁻¹' }, { symbol: 'T', meaning: 'absolute temperature', unit: 'K' }, { symbol: 'z', meaning: 'charge number of the ion' }, { symbol: 'F', meaning: 'Faraday constant', unit: 'C mol⁻¹' }, { symbol: '[X]out, [X]in', meaning: 'concentrations outside and inside', unit: 'mol m⁻³' }],
        validity: 'One ion at equilibrium.' },
      { expr: 'V = (R·T/F) · ln((P_K[K⁺]out + P_Na[Na⁺]out + P_Cl[Cl⁻]in) / (P_K[K⁺]in + P_Na[Na⁺]in + P_Cl[Cl⁻]out))', name: 'Goldman–Hodgkin–Katz voltage equation',
        variables: [{ symbol: 'V', meaning: 'membrane potential (inside relative to outside)', unit: 'V' }, { symbol: 'P_K, P_Na, P_Cl', meaning: 'membrane permeabilities to each ion', unit: 'm s⁻¹' }, { symbol: '[ion]in/out', meaning: 'concentrations inside and outside', unit: 'mol m⁻³' }, { symbol: 'R, T, F', meaning: 'gas constant, absolute temperature, Faraday constant' }],
        validity: 'Steady state (not equilibrium), constant field across the membrane, monovalent ions; ignores pump current.' },
    ],
    misconceptions: [
      { claim: 'The resting potential is mainly made by the pump moving more charge out.', correction: 'The pump’s direct charge effect is small; the potential arises mostly from K⁺ leaking down the gradients the pump maintains.' },
    ],
    prerequisites: ['active-transport'],
    related: ['action-potential', 'cell-membrane-structure'],
    simulations: [],
    views: [V.potential],
    terms: ['resting-potential', 'sodium-potassium-pump'],
    sources: ['hodgkin-katz-1949', 'kimball-neurons', 'heitler-resting-potential', 'neurotext-equilibrium-potential',
      'neurotext-goldman-equation', 'uoregon-neurobio-membrane-at-rest'],
    keywords: ['mV', 'potassium leak', 'equilibrium potential', 'GHK'],
  },
  {
    slug: 'action-potential',
    title: 'The action potential (nerve impulse)',
    aliases: ['nerve impulse', 'spike', 'depolarisation', 'saltatory conduction', 'Hodgkin–Huxley'],
    discipline: BIO, taxonomy: T.nerves,
    summary: 'Reaching threshold opens voltage-gated sodium channels; the inside briefly turns positive, then potassium outflow resets it.',
    levels: {
      foundational: { body: [
        'A nerve signal is a brief flip in a neuron’s voltage that races along its long fibre (the axon). Once the voltage is pushed past a trigger level (threshold), sodium gates fly open, sodium rushes in and the inside turns positive; then potassium gates open and restore it.',
        'It is all-or-nothing, like a mousetrap: once it is triggered, it fires fully. A stronger stimulus gives more frequent spikes, not bigger ones.',
      ] },
      intermediate: { body: [
        'The sequence:',
      ], steps: [
        'Depolarisation to threshold opens voltage-gated Na⁺ channels.',
        'Na⁺ influx drives the membrane potential positive (the overshoot).',
        'Repolarisation: Na⁺ channels inactivate and voltage-gated K⁺ channels open; K⁺ leaves.',
        'Hyperpolarisation: K⁺ outflow briefly overshoots the resting level.',
        'Refractory period: Na⁺ channels cannot reopen yet, so the impulse travels one way.',
      ] },
      advanced: { body: [
        'Hodgkin and Huxley (1952) described the squid giant axon membrane as a capacitor in parallel with voltage- and time-dependent Na⁺ and K⁺ conductances and a leak, and modelled the spike. In myelinated axons the spike regenerates only at nodes of Ranvier (gaps between myelin segments), jumping between them (saltatory conduction), which is faster and uses less energy.',
      ] },
    },
    equations: [
      { expr: 'C_m·dV/dt = −[g_Na·m³h·(V − E_Na) + g_K·n⁴·(V − E_K) + g_L·(V − E_L)] + I_ext', name: 'Hodgkin–Huxley membrane equation',
        variables: [{ symbol: 'C_m', meaning: 'membrane capacitance per area', unit: 'F m⁻²' }, { symbol: 'V', meaning: 'membrane potential', unit: 'V' }, { symbol: 'g_Na, g_K, g_L', meaning: 'maximum sodium, potassium and leak conductances per area', unit: 'S m⁻²' }, { symbol: 'm, h, n', meaning: 'gating variables (0–1) with their own voltage-dependent kinetics' }, { symbol: 'E_Na, E_K, E_L', meaning: 'reversal potentials', unit: 'V' }, { symbol: 'I_ext', meaning: 'applied current per area', unit: 'A m⁻²' }, { symbol: 't', meaning: 'time', unit: 's' }],
        validity: 'Fitted to the squid giant axon at a given temperature; the rate constants are temperature dependent. Written here in the modern sign convention.' },
    ],
    analogy: { text: 'A row of dominoes: each section of membrane, once tipped past threshold, tips the next.', limits: 'Unlike dominoes, the membrane resets itself within milliseconds and the refractory period, not gravity, sets the direction.' },
    misconceptions: [
      { claim: 'Stronger stimuli make bigger action potentials.', correction: 'Spikes are all-or-nothing; intensity is coded mainly by firing frequency.' },
      { claim: 'Nerve signals are electrons flowing along the nerve like current in a wire.', correction: 'The impulse is a wave of ion flows across the membrane, regenerated along the axon.' },
    ],
    prerequisites: ['resting-membrane-potential'],
    related: ['synaptic-transmission', 'active-transport'],
    simulations: [],
    views: [V.nerves, V.conduction, V.potential],
    terms: ['threshold-potential', 'myelin', 'resting-potential'],
    sources: ['seer-nerve-tissue', 'hodgkin-huxley-1952', 'hodgkin-katz-1949', 'kimball-neurons', 'heitler-resting-potential',
      'hyperphysics-action-potentials', 'neurotext-na-k-conductances', 'neurotext-ap-conduction',
      'neurotext-voltage-gated-channels', 'neurotext-ap-small-cell'],
    keywords: ['depolarization', 'repolarization', 'refractory period', 'node of Ranvier', 'myelin', 'voltage-gated'],
  },
  {
    slug: 'synaptic-transmission',
    title: 'Synaptic transmission and neurotransmitters',
    aliases: ['synapse', 'neurotransmitter release', 'chemical synapse'],
    discipline: BIO, taxonomy: T.nerves,
    summary: 'At a chemical synapse, an arriving impulse lets Ca²⁺ in, vesicles release neurotransmitter, and it opens channels on the next cell.',
    levels: {
      foundational: { body: [
        'Neurons pass signals across a small gap, the synapse, between the axon of one cell and a neighboring cell\'s dendrites. Where one meets the next is a synapse, with a tiny gap. The electrical signal is turned into a chemical one: the first neuron releases a chemical messenger (a neurotransmitter), which drifts across and triggers the next cell.',
        'The human body contains billions of interconnected nerve cells that carry information to, within, and from the brain.',
      ] },
      intermediate: { body: [
        'The steps at a chemical synapse:',
      ], steps: [
        'An action potential travels down the axon to the axon terminal (synaptic knob).',
        'Arrival of the action potential at the synaptic knob opens Ca²⁺ channels in the plasma membrane, and calcium enters.',
        'Calcium triggers synaptic vesicles to fuse with the membrane, releasing neurotransmitter into the cleft.',
        'Neurotransmitter binds receptors on the postsynaptic membrane, opening ion channels.',
        'The neurotransmitter is removed from the cleft: most are taken back into the presynaptic knob by active transport, and acetylcholine is broken down by the enzyme acetylcholinesterase.',
      ] },
      advanced: { body: [
        'At a chemical synapse the cleft is about 20 nm wide. Fast responses use ligand-gated channels: acetylcholine opens sodium channels, and the Na⁺ influx depolarises the cell (an excitatory postsynaptic potential, EPSP); GABA binding to the GABA_A receptor, itself a chloride channel, lets Cl⁻ in and inhibits, in about 1 ms. Slow responses go through G proteins: GABA at GABA_B receptors activates a G protein that opens nearby K⁺ channels, taking as long as about 1 s. Acetylcholine is removed by the enzyme acetylcholinesterase; other transmitters are taken back into the presynaptic terminal by active transport.',
        'The postsynaptic neuron integrates its inputs. EPSPs arriving in quick succession, or from separate synapses, add together, while inhibitory potentials (IPSPs, which can drive the membrane to about −80 mV) oppose them. The axon initial segment, which has a lower threshold than the rest of the cell, sums them all, and an action potential starts only if the net depolarisation reaches threshold (about −50 mV in mammalian neurons). The step list above is a simplification: electrical synapses instead join cells through gap junctions (a gap of about 2 nm) and transmit up to ten times faster than chemical ones.',
        'How it is measured: classic recordings use an electrode inside the cell, with voltage changes traced on an oscilloscope. In patch clamp, a glass or quartz micropipette forms a gigaohm seal with the membrane. Current clamp then measures the membrane potential, and voltage clamp lets the experimenter control it. A cell-attached patch can record single-channel currents and synaptic potentials on millisecond timescales. Each configuration has limits: whole-cell recording can wash out intracellular second messengers, and an excised patch loses the intracellular signalling that acts on its channels.',
      ] },
    },
    examples: ['Acetylcholine (released at neuromuscular junctions), dopamine, serotonin, the amino acids glutamate and GABA, and peptides such as the enkephalins.'],
    misconceptions: [
      { claim: 'Each neurotransmitter is either “excitatory” or “inhibitory” by nature.', correction: 'The effect depends on the channels the receptors open: acetylcholine opens sodium channels (excitatory), while GABA\'s receptors let chloride in or open potassium channels (inhibitory).' },
    ],
    prerequisites: ['action-potential'],
    related: ['homeostasis'],
    simulations: [],
    views: [V.nerves],
    terms: ['synapse', 'neurotransmitter'],
    sources: ['nigms-biobeat-nerve-2022', 'azevedo-2009', 'kimball-synapses', 'kimball-neurons', 'ju-patch-clamp'],
    keywords: ['vesicle', 'acetylcholine', 'dopamine', 'serotonin', 'GABA', 'glutamate', 'receptor'],
  },
];
