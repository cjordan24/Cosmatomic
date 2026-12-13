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
    summary: 'All life is made of cells. Prokaryotes (bacteria, archaea) lack a nucleus; eukaryotes keep DNA in a nucleus and have membrane-bound organelles.',
    levels: {
      foundational: { body: [
        'A cell is the smallest unit that is alive: a tiny bag of watery fluid (cytoplasm) wrapped in a thin skin (the plasma membrane), carrying DNA instructions and ribosomes, the machines that build proteins.',
        'There are two basic designs. Prokaryotes, such as the bacteria in yogurt, have no nucleus (no inner compartment for their DNA). Eukaryotes, including every plant, animal and fungus, keep their DNA in a nucleus and have many other inner compartments.',
      ] },
      intermediate: { body: [
        'All cells share four parts: plasma membrane, cytoplasm, DNA and ribosomes. Prokaryotes (domains Bacteria and Archaea) keep their DNA in a nucleoid region, not a membrane-bound nucleus, and many have a cell wall, a capsule, flagella or pili.',
        'Eukaryotic cells have a nucleus, membrane-bound organelles and linear chromosomes. They are usually much larger.',
      ] },
      advanced: { body: [
        'Size differences matter because exchange happens across the surface while demand scales with volume (see surface-area-to-volume). Internal membranes let eukaryotes compartmentalise reactions and transport materials internally rather than relying on diffusion alone.',
        'The two-category split is a simplification of the three-domain view: Archaea and Bacteria are both prokaryotic but differ deeply in membrane lipids and molecular machinery.',
      ] },
    },
    analogy: { text: 'A prokaryote is a one-room workshop with the blueprints on the bench; a eukaryote is a factory with a locked archive (nucleus) and separate departments (organelles).', limits: 'Cells are not designed and have no managers; “rooms” are dynamic membranes, and many prokaryotes are highly organised internally without membranes.' },
    examples: ['Escherichia coli (a prokaryote) beside a human cheek cell (a eukaryote).'],
    misconceptions: [
      { claim: 'Bacteria are just small, simple versions of our cells.', correction: 'Prokaryotes are a different architecture with their own sophisticated machinery, not a miniature eukaryote.' },
    ],
    prerequisites: [],
    related: ['eukaryotic-organelles', 'cell-size-surface-volume', 'endosymbiotic-theory', 'cell-membrane-structure'],
    simulations: [],
    views: [V.cells, V.zoom, V.microbes],
    terms: ['prokaryote', 'eukaryote', 'ribosome'],
    sources: ['nhgri-glossary', 'seer-cell-structure'],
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
        'An organelle (“little organ”) is a compartment inside a cell that does one job, the way a kitchen, office and post room each do one job in a building.',
        'The nucleus stores the DNA instructions. Ribosomes build proteins. Mitochondria release energy from food. The endoplasmic reticulum (ER) and Golgi apparatus build, package and ship products. Lysosomes break down waste. Plant cells also have chloroplasts for photosynthesis, a cell wall and a large central vacuole.',
      ] },
      intermediate: { body: [
        'The nucleus holds chromosomes and its nucleolus assembles ribosomal subunits. Rough ER (studded with ribosomes) makes proteins destined for membranes or export; the Golgi modifies and sorts them into vesicles. Smooth ER makes lipids. Peroxisomes break down fatty acids and neutralise hydrogen peroxide. Lysosomes digest macromolecules and worn-out organelles.',
        'Mitochondria have a folded inner membrane (cristae) where aerobic respiration makes most ATP. Plant cells add chloroplasts, a cellulose wall and a central vacuole, and generally lack centrosomes and lysosomes.',
      ] },
    },
    analogy: { text: 'Organelles are departments of a factory: archive (nucleus), assembly lines (ribosomes, ER), shipping (Golgi), power plant (mitochondria), recycling (lysosomes).', limits: 'Organelles constantly exchange membrane and material, change number and shape, and are not fixed rooms; there is no central manager.' },
    misconceptions: [
      { claim: 'Plant cells do not have mitochondria because they have chloroplasts.', correction: 'Plant cells have both: chloroplasts make sugar, mitochondria break it down to make ATP.' },
    ],
    prerequisites: ['cell-types-prokaryote-eukaryote'],
    related: ['endosymbiotic-theory', 'cellular-respiration', 'photosynthesis', 'gene-expression-central-dogma'],
    simulations: [],
    views: [V.cells],
    terms: ['organelle', 'cell-nucleus', 'mitochondrion', 'chloroplast', 'ribosome'],
    sources: ['seer-cell-structure', 'nigms-biobeat-organelles-2021', 'nhgri-glossary', 'nigms-glossary'],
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
        'Everything a cell eats or throws away must cross its surface (the membrane). If a cell doubles in width, its surface grows four times but its volume, the part that needs feeding, grows eight times.',
        'Crushed ice melts faster than one big block for the same reason: more surface for its size. Cells stay small, or become flat or folded, to keep enough surface.',
      ] },
      intermediate: { body: [
        'Surface area scales with the square of a length and volume with its cube, so the ratio A/V falls as size increases. A 1 mm³ cube has A/V = 6:1; an 8 mm³ cube has 3:1. Large cells respond by dividing, flattening, folding their membranes or developing internal transport.',
      ] },
      advanced: { body: [
        'For a sphere of radius r the ratio is A/V = 3/r. Diffusion time also grows roughly with the square of distance, compounding the penalty for size (see the transport view). The sphere is an idealisation; real cells are irregular and use active transport and cytoplasmic streaming.',
      ] },
    },
    equations: [
      { expr: 'A = 4πr²,  V = 4πr³/3,  A/V = 3/r', name: 'Sphere surface area, volume and ratio',
        variables: [{ symbol: 'A', meaning: 'surface area', unit: 'm²' }, { symbol: 'V', meaning: 'volume', unit: 'm³' }, { symbol: 'r', meaning: 'radius', unit: 'm' }],
        validity: 'Exact for a sphere; real cells only approximate this shape.' },
    ],
    analogy: { text: 'A town supplied only by roads at its boundary: double its width and the population to feed grows much faster than the border.', limits: 'Cells also use internal membranes and active transport, so the limit is soft, not a fixed maximum size.' },
    prerequisites: ['cell-types-prokaryote-eukaryote'],
    related: ['membrane-diffusion-osmosis', 'cell-cycle'],
    simulations: ['diffusion-osmosis'],
    views: [V.cellScaling, V.diffusion],
    terms: ['surface-area-to-volume-ratio'],
    sources: [],
  },
  {
    slug: 'endosymbiotic-theory',
    title: 'Endosymbiotic origin of mitochondria and chloroplasts',
    aliases: ['endosymbiosis', 'endosymbiotic theory'],
    discipline: BIO, taxonomy: T.structure,
    summary: 'Mitochondria and chloroplasts are thought to descend from bacteria that were engulfed by ancestral cells and kept alive inside them.',
    levels: {
      foundational: { body: [
        'Mitochondria and chloroplasts look like bacteria living inside our cells and plant cells. The leading explanation, endosymbiosis (one organism living inside another), says that long ago a host cell swallowed bacteria without digesting them, and over a very long time they became permanent partners.',
      ] },
      intermediate: { body: [
        'Evidence: both organelles have their own DNA and ribosomes and are similar in size to bacteria. Mitochondria are traced to aerobic bacteria and chloroplasts to photosynthetic cyanobacteria.',
      ] },
    },
    openQuestions: ['The order of events in early eukaryote origin (which host, and whether mitochondria came before or after other eukaryotic features) is an active research question.'],
    prerequisites: ['eukaryotic-organelles'],
    related: ['cell-types-prokaryote-eukaryote', 'cellular-respiration', 'photosynthesis'],
    simulations: [],
    views: [V.cells],
    terms: ['endosymbiosis', 'mitochondrion', 'chloroplast'],
    sources: [],
  },

  // ═══════════════════════════ MEMBRANES AND TRANSPORT ═══════════════════════════
  {
    slug: 'cell-membrane-structure',
    title: 'Cell membrane structure (fluid mosaic model)',
    aliases: ['plasma membrane', 'cell membrane', 'fluid mosaic model', 'lipid bilayer'],
    discipline: BIO, taxonomy: T.membranes,
    summary: 'The cell membrane is a double layer of phospholipids with proteins, cholesterol and sugars embedded in it — a fluid mosaic.',
    levels: {
      foundational: { body: [
        'Every cell is wrapped in a membrane, a skin only two molecules thick. Each molecule, a phospholipid, has a head that likes water and two tails that avoid it, so in water they line up tail-to-tail, like soap forming a bubble.',
        'Proteins float in this oily sheet acting as gates, pumps and name tags. The membrane is fluid: its parts drift around, like a crowd on a dance floor.',
      ] },
      intermediate: { body: [
        'The fluid mosaic model describes the membrane as phospholipids, cholesterol, proteins and carbohydrates behaving as a fluid. Phospholipids are amphiphilic: hydrophilic heads face the water inside and outside the cell, hydrophobic tails face each other.',
        'Integral proteins span or sit within the bilayer; peripheral proteins attach to its surfaces. Cholesterol buffers fluidity across temperatures. Glycoproteins and glycolipids form an outer sugar coat (glycocalyx) used in cell recognition.',
      ] },
    },
    misconceptions: [
      { claim: 'The membrane is a rigid wall.', correction: 'It is a fluid layer; plants and bacteria have a separate rigid cell wall outside it.' },
    ],
    prerequisites: ['cell-types-prokaryote-eukaryote'],
    related: ['membrane-diffusion-osmosis', 'active-transport', 'resting-membrane-potential'],
    simulations: [],
    views: [V.bilayer, V.membranes],
    terms: ['phospholipid-bilayer', 'fluid-mosaic-model'],
    sources: ['nhgri-gg-cell-membrane', 'nigms-biobeat-membranes-2021'],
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
        'Osmosis is diffusion of water across a membrane toward the side with more dissolved stuff. That is why a red blood cell in pure water swells and can burst, and why a plant wilts in salty soil.',
      ] },
      intermediate: { body: [
        'Membranes are selectively permeable. Small nonpolar molecules (O₂, CO₂) cross the lipid core; ions and polar molecules need facilitated diffusion through channels (highly specific, often gated; aquaporins for water) or carriers (which change shape and can saturate).',
        'Tonicity describes the effect on a cell: in hypotonic solution water enters (animal cells may lyse; plant cells become turgid), in hypertonic solution water leaves (animal cells crenate; plant cells plasmolyse), and isotonic solutions cause no net flow. At equilibrium molecules keep moving but net flow stops.',
      ] },
      advanced: { body: [
        'Fick’s first law gives the flux down a gradient; the van ’t Hoff relation gives the osmotic pressure of a dilute solution. Both are idealisations: real membranes have finite permeability and real solutions deviate from ideality at high concentration.',
      ] },
    },
    equations: [
      { expr: 'J = −D · dc/dx', name: 'Fick’s first law',
        variables: [{ symbol: 'J', meaning: 'diffusive flux', unit: 'mol m⁻² s⁻¹' }, { symbol: 'D', meaning: 'diffusion coefficient', unit: 'm² s⁻¹' }, { symbol: 'c', meaning: 'concentration', unit: 'mol m⁻³' }, { symbol: 'x', meaning: 'position', unit: 'm' }],
        validity: 'Dilute solutions, no bulk flow; for a membrane, replace D·dc/dx by permeability × concentration difference.' },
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
    sources: ['seer-cell-structure', 'fick-1855', 'van-t-hoff-1887'],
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
        'Sometimes a cell needs to collect something that is already more crowded inside than outside, like pumping water uphill. That costs energy, so cells use pump proteins powered by ATP, the cell’s energy currency.',
        'The most important pump swaps sodium and potassium: it pushes sodium out and pulls potassium in. Nerves rely on the gradients it builds.',
      ] },
      intermediate: { body: [
        'Active transport moves substances against their electrochemical gradient (concentration difference plus charge difference). Primary active transport uses ATP directly: the Na⁺/K⁺-ATPase moves Na⁺ out and K⁺ in, more positive charge out than in, which helps keep the inside negative.',
        'Secondary active transport (cotransport) uses the Na⁺ gradient instead of ATP: Na⁺ flowing back in drags glucose or amino acids against their gradients. Carriers are uniporters (one substance), symporters (two, same direction) or antiporters (two, opposite directions).',
      ] },
    },
    analogy: { text: 'The Na⁺/K⁺ pump charges a battery; cotransporters then run off that battery.', limits: 'The gradient is a stored electrochemical potential across a membrane, not a closed electrical circuit; energy accounting differs in detail.' },
    misconceptions: [
      { claim: 'Secondary active transport does not use energy.', correction: 'It uses energy indirectly — the gradient it spends was built by ATP-powered pumps.' },
    ],
    prerequisites: ['membrane-diffusion-osmosis'],
    related: ['resting-membrane-potential', 'oxidative-phosphorylation'],
    simulations: [],
    views: [V.potential, V.membranes],
    terms: ['sodium-potassium-pump', 'cotransport'],
    sources: [],
    keywords: ['ATPase', 'symporter', 'antiporter', 'uniporter', 'electrochemical gradient'],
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
        'An enzyme is a protein that speeds up a chemical reaction without being used up. The molecule it acts on (its substrate) fits into a pocket called the active site.',
        'Biological washing powder uses enzymes to break down food stains at low temperatures. Too much heat or the wrong acidity bends the enzyme out of shape so it stops working.',
      ] },
      intermediate: { body: [
        'Enzymes lower the activation energy needed to reach the transition state; they do not change the overall free-energy change, so they cannot make an unfavourable reaction favourable. In the induced-fit model, enzyme and substrate both change shape slightly on binding.',
        'Rates rise with temperature until the enzyme denatures; pH changes disrupt active-site residues. Competitive inhibitors occupy the active site (overcome by more substrate); noncompetitive inhibitors bind elsewhere and lower maximal activity. Allosteric regulators and feedback inhibition tune pathways; many enzymes need cofactors (metal ions) or coenzymes (often vitamin-derived).',
      ] },
      advanced: { body: [
        'The Michaelis–Menten equation describes initial rate versus substrate concentration for a single-substrate enzyme. It is measured by recording product formation at several substrate concentrations and fitting Vmax and Km. It assumes the enzyme–substrate complex is at steady state and substrate is in large excess over enzyme.',
      ] },
    },
    equations: [
      { expr: 'v = Vmax·[S] / (Km + [S])', name: 'Michaelis–Menten equation',
        variables: [{ symbol: 'v', meaning: 'initial reaction rate', unit: 'mol L⁻¹ s⁻¹' }, { symbol: 'Vmax', meaning: 'maximum rate at saturating substrate', unit: 'mol L⁻¹ s⁻¹' }, { symbol: '[S]', meaning: 'substrate concentration', unit: 'mol L⁻¹' }, { symbol: 'Km', meaning: 'Michaelis constant: [S] at which v = Vmax/2', unit: 'mol L⁻¹' }],
        validity: 'Initial rates, steady-state complex, [S] ≫ [enzyme], no cooperativity or product inhibition.' },
    ],
    analogy: { text: 'Lock and key: only the right substrate fits the active site.', limits: 'Enzymes flex (induced fit), some accept several substrates, and the “key” is changed by the reaction.' },
    misconceptions: [
      { claim: 'Enzymes are used up in the reaction.', correction: 'Enzymes are catalysts and are released unchanged after each reaction.' },
      { claim: 'Enzymes are killed by heat.', correction: 'Enzymes are not alive; heat denatures them by unfolding the protein.' },
    ],
    prerequisites: [],
    related: ['cellular-respiration', 'dna-replication'],
    simulations: [],
    views: [V.enzymes, V.proteins],
    terms: ['active-site', 'activation-energy-enzyme'],
    sources: ['michaelis-menten-1913'],
    keywords: ['catalyst', 'substrate', 'induced fit', 'denature', 'allosteric', 'cofactor', 'coenzyme'],
  },
  {
    slug: 'cellular-respiration',
    title: 'Cellular respiration',
    aliases: ['aerobic respiration', 'respiration (cells)', 'ATP production'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Cells break glucose down with oxygen to CO₂ and water, capturing energy as ATP in three stages: glycolysis, the citric acid cycle and oxidative phosphorylation.',
    levels: {
      foundational: { body: [
        'Cellular respiration is how your cells release energy stored in food. It is not breathing, though breathing supplies the oxygen it uses and removes the carbon dioxide it makes.',
        'Glucose (a sugar) is broken down step by step, and the energy is stored in small molecules called ATP, which cells spend like coins to power muscles, pumps and building work. It is a slow, controlled version of burning sugar.',
      ] },
      intermediate: { body: [
        'Overall: C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + energy. The work happens in stages, in this order:',
      ], steps: [
        'Glycolysis (cytoplasm): glucose → pyruvate, with a small net gain of ATP and NADH; no oxygen used directly.',
        'Pyruvate oxidation and the citric acid cycle (mitochondrial matrix): carbons leave as CO₂; electrons are loaded onto NADH and FADH₂.',
        'Oxidative phosphorylation (inner mitochondrial membrane): the electron transport chain uses those electrons to pump protons, and ATP synthase makes most of the ATP. Oxygen is the final electron acceptor, forming water.',
      ] },
      advanced: { body: [
        'Most of the ATP comes from chemiosmosis; only part of glucose’s energy is captured and the rest is released as heat. The total ATP per glucose is not a fixed number: protons pumped per complex differ between species, NADH made in the cytoplasm enters mitochondria by different shuttle systems with different yields, and intermediates are drawn off for biosynthesis.',
        'Respiration rates are measured as oxygen consumption or CO₂ production (respirometry); the ratio CO₂/O₂ indicates which fuel is being used.',
      ] },
    },
    equations: [
      { expr: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O', name: 'Net equation of aerobic respiration of glucose',
        variables: [{ symbol: 'C₆H₁₂O₆', meaning: 'glucose' }, { symbol: 'O₂', meaning: 'oxygen' }, { symbol: 'CO₂', meaning: 'carbon dioxide' }, { symbol: 'H₂O', meaning: 'water' }],
        validity: 'Net stoichiometry only; hides dozens of enzyme steps and the variable ATP yield.' },
    ],
    analogy: { text: 'Like a hydroelectric dam: electrons fall from food to oxygen, pumping protons up behind a membrane “dam”, and their flow back through ATP synthase turns the turbine.', limits: 'Protons cross a membrane rather than fall under gravity, and the “dam” leaks; the energy stored is electrochemical, not gravitational.' },
    misconceptions: [
      { claim: 'Respiration is the same as breathing.', correction: 'Breathing is gas exchange in the lungs; cellular respiration is the chemistry inside cells that uses the oxygen.' },
      { claim: 'Plants photosynthesise instead of respiring.', correction: 'Plants respire all the time in their mitochondria; photosynthesis is an additional process.' },
      { claim: 'Each glucose always yields one fixed number of ATP.', correction: 'The yield varies with cell type, shuttle and conditions; textbook counts are idealised maxima.' },
    ],
    prerequisites: ['eukaryotic-organelles', 'enzyme-function'],
    related: ['glycolysis', 'citric-acid-cycle', 'oxidative-phosphorylation', 'fermentation', 'photosynthesis', 'nutrient-cycles-ecology'],
    simulations: ['cellular-respiration'],
    views: [V.photosynthesis, V.cells],
    terms: ['nadh', 'mitochondrion', 'atp-synthase'],
    sources: ['berg-biochemistry-2019', 'nasa-carbon-cycle-2011'],
    keywords: ['ATP', 'mitochondria', 'aerobic', 'energy'],
  },
  {
    slug: 'glycolysis',
    title: 'Glycolysis',
    aliases: ['sugar splitting', 'Embden–Meyerhof pathway'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'In the cytoplasm, glucose is split into pyruvate with a small net gain of ATP and NADH, without using oxygen directly.',
    levels: {
      foundational: { body: [
        'Glycolysis means “sugar splitting”. In the fluid (cytoplasm) of the cell, a glucose molecule is broken into two smaller pieces called pyruvate. The cell gains a small amount of usable energy as ATP.',
        'It needs no oxygen, which is why it is found in almost all living things, from yeast to you.',
      ] },
      intermediate: { body: [
        'An energy-investment phase spends ATP; an energy-payoff phase makes more ATP than was spent, plus NADH. ATP here is made by substrate-level phosphorylation (a phosphate is moved directly from an intermediate to ADP).',
        'Glycolysis needs a steady supply of NAD⁺. With oxygen, NADH is reoxidised by the electron transport chain; without it, fermentation does the job.',
      ] },
    },
    prerequisites: ['enzyme-function'],
    related: ['cellular-respiration', 'citric-acid-cycle', 'fermentation'],
    simulations: ['cellular-respiration'],
    views: [],
    terms: ['nadh'],
    sources: [],
  },
  {
    slug: 'citric-acid-cycle',
    title: 'Pyruvate oxidation and the citric acid cycle',
    aliases: ['Krebs cycle', 'TCA cycle', 'tricarboxylic acid cycle'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'In the mitochondrial matrix, pyruvate becomes acetyl CoA and is oxidised to CO₂, loading electrons onto NADH and FADH₂.',
    levels: {
      foundational: { body: [
        'After glycolysis, the pyruvate pieces move into the mitochondria. There a looping series of reactions (a cycle) strips off their carbon as carbon dioxide — the CO₂ you breathe out — and loads high-energy electrons onto carrier molecules for the final stage.',
      ] },
      intermediate: { body: [
        'Each pyruvate loses a carbon as CO₂ and becomes acetyl CoA, producing NADH. Each turn of the cycle releases CO₂ and loads electrons onto NADH and FADH₂, with a little ATP (or GTP) made directly. The cycle runs in the mitochondrial matrix.',
      ] },
    },
    prerequisites: ['glycolysis'],
    related: ['cellular-respiration', 'oxidative-phosphorylation'],
    simulations: ['cellular-respiration'],
    views: [],
    terms: ['acetyl-coa', 'nadh'],
    sources: [],
  },
  {
    slug: 'oxidative-phosphorylation',
    title: 'Electron transport chain and chemiosmosis',
    aliases: ['oxidative phosphorylation', 'ETC', 'ATP synthase', 'proton gradient'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Electrons from NADH and FADH₂ pass along membrane proteins to oxygen; the energy pumps protons, whose return through ATP synthase makes ATP.',
    levels: {
      foundational: { body: [
        'This is where most of the energy from food is captured. Electrons carried from earlier stages are passed down a chain of proteins in the mitochondrion’s inner membrane, like a bucket brigade.',
        'Their energy pumps protons (hydrogen ions) to one side. The protons rush back through a rotating enzyme, ATP synthase — a molecular turbine — which makes ATP. Oxygen catches the electrons at the end, forming water.',
      ] },
      intermediate: { body: [
        'Complexes I–IV and mobile carriers (ubiquinone, cytochrome c) sit in the inner membrane. NADH electrons enter at complex I, FADH₂ electrons at complex II (so they pump fewer protons). Complexes pump protons into the intermembrane space; the electrochemical gradient drives protons back through ATP synthase (chemiosmosis). Complex IV reduces O₂ to water.',
        'Chemiosmosis yields most of the ATP made in aerobic glucose breakdown.',
      ] },
    },
    misconceptions: [
      { claim: 'Oxygen is turned into carbon dioxide.', correction: 'The O₂ you breathe ends up in water; the CO₂ comes from the carbon of food, released in the citric acid cycle.' },
    ],
    prerequisites: ['citric-acid-cycle', 'active-transport'],
    related: ['cellular-respiration', 'photosynthesis'],
    simulations: ['cellular-respiration'],
    views: [],
    terms: ['electron-transport-chain', 'chemiosmosis', 'atp-synthase'],
    sources: [],
  },
  {
    slug: 'fermentation',
    title: 'Fermentation and anaerobic metabolism',
    aliases: ['lactic acid fermentation', 'alcoholic fermentation', 'anaerobic respiration'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Without oxygen, cells regenerate NAD⁺ by fermentation (to lactate or ethanol + CO₂) so glycolysis can keep making ATP.',
    levels: {
      foundational: { body: [
        'When oxygen runs short, cells still need energy. They keep glycolysis running by fermentation, which turns pyruvate into something else. Your hard-working muscles make lactate; yeast makes alcohol and carbon dioxide — the bubbles that make bread rise.',
      ] },
      intermediate: { body: [
        'Glycolysis needs NAD⁺. Without oxygen the electron transport chain cannot reoxidise NADH, so fermentation uses an organic molecule as the electron acceptor. Lactic acid fermentation reduces pyruvate to lactate (skeletal muscle under low O₂, red blood cells, yogurt bacteria). Alcohol fermentation removes CO₂ from pyruvate to give acetaldehyde, then reduces it to ethanol (yeast).',
        'Anaerobic respiration is different: it keeps an electron transport chain but uses an inorganic final acceptor — sulfate-reducing bacteria make hydrogen sulfide; methanogens reduce CO₂ to methane.',
      ] },
    },
    misconceptions: [
      { claim: 'Fermentation and anaerobic respiration are the same thing.', correction: 'Fermentation has no electron transport chain; anaerobic respiration does, with a non-oxygen final acceptor.' },
    ],
    prerequisites: ['glycolysis'],
    related: ['cellular-respiration'],
    simulations: [],
    views: [V.microbes],
    terms: ['nadh'],
    sources: ['berg-biochemistry-2019'],
    keywords: ['yeast', 'lactate', 'ethanol', 'methanogen'],
  },
  {
    slug: 'photosynthesis',
    title: 'Photosynthesis',
    aliases: ['light reactions', 'Calvin cycle', 'carbon fixation'],
    discipline: BIO, taxonomy: T.energy,
    summary: 'Plants, algae and cyanobacteria use light to turn CO₂ and water into sugar and oxygen, in thylakoid light reactions and the stromal Calvin cycle.',
    levels: {
      foundational: { body: [
        'Photosynthesis is how plants make their own food. Using light energy, they combine carbon dioxide from the air with water from the soil to build sugar, and release oxygen as a by-product.',
        'Almost all the food you eat, and the oxygen you breathe, traces back to it. It happens in chloroplasts, green compartments in leaf cells.',
      ] },
      intermediate: { body: [
        'Overall: six CO₂ and six H₂O give one sugar (C₆H₁₂O₆) and six O₂, driven by light. Two linked stages:',
      ], steps: [
        'Light-dependent reactions (thylakoid membranes): chlorophyll absorbs light; water is split and O₂ released; energy is stored in carrier molecules (ATP and NADPH).',
        'Calvin cycle (stroma): the carriers’ energy is used to fix CO₂ into sugar. It does not use light directly, though some of its enzymes are light-activated.',
      ] },
    },
    equations: [
      { expr: '6 CO₂ + 6 H₂O + light → C₆H₁₂O₆ + 6 O₂', name: 'Net equation of oxygenic photosynthesis',
        variables: [{ symbol: 'CO₂', meaning: 'carbon dioxide' }, { symbol: 'H₂O', meaning: 'water' }, { symbol: 'C₆H₁₂O₆', meaning: 'a hexose sugar' }, { symbol: 'O₂', meaning: 'oxygen' }],
        validity: 'Net stoichiometry; the O₂ released comes from water, not from CO₂.' },
    ],
    misconceptions: [
      { claim: 'Plants get their mass from the soil.', correction: 'Most of a plant’s dry mass is carbon fixed from atmospheric CO₂; soil supplies water and minerals.' },
      { claim: 'The oxygen released comes from carbon dioxide.', correction: 'It comes from splitting water in the light-dependent reactions.' },
    ],
    prerequisites: ['eukaryotic-organelles'],
    related: ['cellular-respiration', 'endosymbiotic-theory', 'trophic-levels-energy-flow', 'nutrient-cycles-ecology'],
    simulations: [],
    views: [V.photosynthesis],
    terms: ['chloroplast', 'calvin-cycle'],
    sources: ['berg-biochemistry-2019', 'nasa-carbon-cycle-2011', 'nigms-glossary'],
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
        'Your skin and gut lining are replaced this way. Some cells, such as most mature nerve cells, stop dividing and leave the cycle.',
      ] },
      intermediate: { body: [
        'Interphase: G1 (growth, building up resources), S (DNA replication, making sister chromatids; centrosome duplicated), G2 (final preparation, e.g. proteins for chromosome movement). M phase: mitosis (karyokinesis) and usually cytokinesis.',
        'Cells that exit the cycle enter G0 — temporarily (e.g. when growth factors are absent) or permanently (e.g. most mature nerve cells).',
      ] },
      advanced: { body: [
        'Progress is gated by checkpoints driven by cyclin–Cdk complexes (see cell-cycle control). Phase durations vary widely between cell types and conditions; they are commonly estimated by counting the fraction of cells in each stage of an asynchronous population, which is proportional to the stage’s share of the cycle time if the population is in steady state.',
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
    sources: ['nhgri-gg-cell-cycle'],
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
        'Mitosis is how one cell divides into two cells with identical DNA. First each chromosome (a bundle of DNA) has been copied, so it looks like an X of two identical halves. Then a web of fibres pulls the halves apart to opposite ends, and the cell pinches in two.',
        'It is how a cut on your finger heals: nearby cells divide by mitosis to fill the gap.',
      ] },
      intermediate: { body: [
        'The stages, in order:',
      ], steps: [
        'Prophase: chromosomes condense; the spindle begins to form; the nuclear envelope breaks down.',
        'Prometaphase: kinetochores form at the centromeres and attach to spindle microtubules.',
        'Metaphase: chromosomes line up at the metaphase plate.',
        'Anaphase: cohesin breaks down; sister chromatids separate and move to opposite poles.',
        'Telophase: chromosomes decondense; new nuclear envelopes form.',
        'Cytokinesis: an actin ring forms a cleavage furrow (animal cells), or vesicles build a cell plate that becomes a new wall (plant cells).',
      ] },
      advanced: { body: [
        'Correct segregation depends on bi-orientation: the spindle (M) checkpoint holds anaphase until each sister pair is attached to opposite poles. Errors give aneuploid daughter cells. Prokaryotes do not use mitosis; they divide by binary fission.',
      ] },
    },
    analogy: { text: 'Like photocopying a recipe book and then dealing one full copy into each of two new kitchens.', limits: 'Copying happens in S phase before mitosis begins, and mitosis is a physical sorting by motor proteins and microtubules, not a reading process.' },
    misconceptions: [
      { claim: 'Chromosomes are duplicated during mitosis.', correction: 'DNA is copied earlier, in S phase; mitosis only separates the copies.' },
      { claim: 'Mitosis makes the cell’s DNA half as much.', correction: 'Each daughter gets the full set; halving the chromosome number is what meiosis does.' },
    ],
    prerequisites: ['cell-cycle'],
    related: ['meiosis', 'cell-cycle-control', 'dna-replication'],
    simulations: ['mitosis', 'cell-cycle'],
    views: [V.cells],
    terms: ['sister-chromatids', 'mitotic-spindle', 'cytokinesis', 'chromosome'],
    sources: ['nhgri-gg-mitosis', 'nhgri-gg-cell-cycle'],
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
        'When the checks fail — for example when the genes for the “brakes” are damaged — cells can divide out of control. That uncontrolled division is the basis of cancer.',
      ] },
      intermediate: { body: [
        'G1 checkpoint: commit to divide? (size, nutrients, DNA damage). G2 checkpoint: is DNA fully and correctly replicated? M (spindle) checkpoint: are all sister chromatids attached to opposite poles?',
        'Positive regulators: cyclins (levels rise and fall each cycle) bind cyclin-dependent kinases (Cdks); active complexes phosphorylate targets that push the cell on. Negative regulators: Rb holds the transcription factor E2F until phosphorylated; p53 halts the cycle on DNA damage and can trigger apoptosis; p21, induced by p53, inhibits Cdk–cyclin complexes.',
      ] },
    },
    openQuestions: ['How the many mutations in a given tumour interact to escape checkpoint control differs between cancers and is an active research area.'],
    prerequisites: ['cell-cycle'],
    related: ['mitosis', 'dna-replication', 'cell-differentiation-stem-cells'],
    simulations: ['cell-cycle'],
    views: [],
    terms: ['cell-cycle-checkpoint', 'cyclin'],
    sources: [],
    keywords: ['Rb', 'p53', 'p21', 'apoptosis', 'Cdk', 'cancer'],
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
        validity: 'Ignores crossing over (which raises the number enormously) and assumes all homologues differ.' },
    ],
    misconceptions: [
      { claim: 'Meiosis is just mitosis twice.', correction: 'Meiosis I separates homologous chromosomes (not sister chromatids) and includes pairing and crossing over; DNA is replicated only once.' },
      { claim: 'Crossing over happens between sister chromatids.', correction: 'It occurs between non-sister chromatids of homologous chromosomes; swaps between identical sisters would change nothing.' },
    ],
    prerequisites: ['mitosis'],
    related: ['mendelian-inheritance', 'genetic-linkage', 'sources-of-genetic-variation'],
    simulations: ['meiosis'],
    views: [],
    terms: ['homologous-chromosomes', 'crossing-over', 'haploid-diploid', 'gamete'],
    sources: ['nhgri-gg-meiosis', 'nhgri-gg-crossing-over'],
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
        'You began as a single cell, yet you have skin, muscle and nerve cells. Differentiation is the process by which an unspecialised cell becomes a specialised one.',
        'Stem cells are unspecialised cells that can both copy themselves and produce specialised cells, like the cells in bone marrow that keep making new blood cells.',
      ] },
      intermediate: { body: [
        'Two defining properties: self-renewal (a division can give two stem cells, one stem and one specialised cell, or two specialised cells) and differentiation. Potency is the range of cell types a stem cell can form.',
        'Embryonic stem cells (from the inner cell mass of early embryos) are pluripotent: they can form all adult cell types. Adult (tissue) stem cells generally form the cell types of their own tissue. Induced pluripotent stem cells (iPSCs) are adult cells reprogrammed to pluripotency by forcing expression of pluripotency genes. Differentiation is triggered by signals from neighbouring cells, direct contact and molecules in the environment.',
      ] },
    },
    misconceptions: [
      { claim: 'Differentiated cells have lost the genes they do not use.', correction: 'Most specialised cells keep the full genome; they differ in which genes are expressed — which is why reprogramming to iPSCs is possible.' },
    ],
    openQuestions: ['Safe and reliable use of stem cells and iPSCs in therapy is still under active research.'],
    prerequisites: ['cell-cycle', 'gene-expression-central-dogma'],
    related: ['mitosis', 'cell-cycle-control'],
    simulations: [],
    views: [V.body],
    terms: ['stem-cell'],
    sources: ['nih-stem-cell-basics'],
  },

  // ═══════════════════════════ DNA, GENES ═══════════════════════════
  {
    slug: 'dna-structure',
    title: 'DNA structure: the double helix',
    aliases: ['double helix', 'DNA', 'base pairing', 'deoxyribonucleic acid'],
    discipline: BIO, taxonomy: T.dna,
    summary: 'DNA is two antiparallel strands of nucleotides twisted into a double helix, held together by A–T and G–C base pairs.',
    levels: {
      foundational: { body: [
        'DNA is the molecule that stores genetic instructions. It looks like a twisted ladder. The rails are sugar and phosphate; each rung is a pair of “letters” called bases: A, T, G and C.',
        'A always pairs with T, and G with C. So if you know one side of the ladder, you can work out the other — the key to copying it.',
      ] },
      intermediate: { body: [
        'Each nucleotide has a base, a deoxyribose sugar and a phosphate. Phosphodiester bonds link the 5′ carbon of one sugar to the 3′ carbon of the next, giving each strand a direction. The two strands run antiparallel in a right-handed helix, backbones outside, bases inside.',
        'A pairs with T through two hydrogen bonds, G with C through three. Pairing a purine (A, G; two rings) with a pyrimidine (C, T; one ring) keeps the width uniform.',
      ] },
      advanced: { body: [
        'Because the strands are complementary, each can serve as a template for the other — the basis of replication. The twist of the helix creates major and minor grooves through which proteins read the sequence. The double-helix structure was worked out in the 1950s, largely from X-ray diffraction evidence.',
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
        'Helicase unwinds the helix (using ATP); single-strand binding proteins stop it re-pairing; topoisomerase relieves overwinding ahead of the fork.',
        'Primase lays down a short RNA primer, giving a free 3′-OH end.',
        'DNA polymerase III adds nucleotides 5′→3′: continuously on the leading strand, in short Okazaki fragments on the lagging strand.',
        'DNA polymerase I replaces RNA primers with DNA; DNA ligase seals the nicks.',
      ] },
      advanced: { body: [
        'A bacterial chromosome is typically copied from a single origin by two forks moving in opposite directions, so the time needed is roughly the genome length divided by twice the fork speed. Copying all the DNA of a human cell takes several hours even though eukaryotic chromosomes use many origins at once. Fork speeds are measured by labelling newly made DNA for a set time and measuring the labelled stretches.',
      ] },
    },
    equations: [
      { expr: 't ≈ L / (2·v)', name: 'Replication time for one origin with two forks',
        variables: [{ symbol: 't', meaning: 'time to replicate the chromosome', unit: 's' }, { symbol: 'L', meaning: 'genome length', unit: 'base pairs' }, { symbol: 'v', meaning: 'speed of one fork', unit: 'nucleotides s⁻¹' }],
        validity: 'Simplification: one origin, constant fork speed, no pauses; ignores multiple origins (eukaryotes) and overlapping rounds in fast-growing bacteria.' },
    ],
    analogy: { text: 'Unzipping a zip and giving each half a new matching half.', limits: 'The two new strands are built in opposite directions and one in pieces; a zip has no such asymmetry.' },
    misconceptions: [
      { claim: 'Both new strands are made the same way.', correction: 'Polymerase works only 5′→3′, so one strand is made continuously and the other in Okazaki fragments.' },
      { claim: 'The copy keeps both old strands together and makes an all-new molecule.', correction: 'That is the conservative model, ruled out by density-labelling experiments; each daughter has one old and one new strand.' },
    ],
    prerequisites: ['dna-structure', 'enzyme-function'],
    related: ['cell-cycle', 'mitosis', 'gene-expression-central-dogma', 'sources-of-genetic-variation'],
    simulations: ['dna-replication'],
    views: [V.nucleic],
    terms: ['semiconservative-replication', 'dna-polymerase', 'okazaki-fragment', 'replication-fork'],
    sources: ['nhgri-gg-dna-replication', 'nhgri-gg-double-helix'],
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
        'A gene is a stretch of DNA that holds the recipe for a protein. The cell does not use the DNA directly: it first makes a working copy in RNA (transcription), then a ribosome reads the copy and strings amino acids together into a protein (translation).',
        'The code is read three letters at a time; each three-letter “word” (a codon) means one amino acid or “stop”.',
      ] },
      intermediate: { body: [
        'There are 64 codons: 61 specify amino acids and 3 are stop codons; AUG is the start codon and also codes for methionine. The code is degenerate (most amino acids have several codons, often differing only in the third base), which softens the effect of many point mutations.',
        'The code is nearly universal: almost all species use the same table, with a few minor exceptions catalogued by NCBI. This shared code is strong evidence for a common origin of life.',
      ] },
    },
    misconceptions: [
      { claim: 'Each gene codes for a trait directly.', correction: 'Genes code for RNA and proteins; traits arise from how many gene products interact with each other and the environment.' },
    ],
    prerequisites: ['dna-structure'],
    related: ['dna-replication', 'cell-differentiation-stem-cells', 'evidence-for-evolution'],
    simulations: [],
    views: [V.code, V.proteins],
    terms: ['codon', 'transcription-dna-rna', 'mrna-translation', 'ribosome'],
    sources: ['nhgri-gg-genetic-code', 'ncbi-genetic-codes', 'nhgri-glossary'],
    keywords: ['mRNA', 'tRNA', 'codon', 'anticodon', 'start codon', 'stop codon', 'AUG'],
  },

  // ═══════════════════════════ GENETICS ═══════════════════════════
  {
    slug: 'mendelian-inheritance',
    title: 'Mendelian inheritance',
    aliases: ['Mendel’s laws', 'law of segregation', 'law of independent assortment', 'Punnett square'],
    discipline: BIO, taxonomy: T.inheritance,
    summary: 'Alleles separate into gametes (segregation) and unlinked genes sort independently, giving 3:1 and 9:3:3:1 ratios in classic crosses.',
    levels: {
      foundational: { body: [
        'You inherit two copies of most genes, one from each parent. Different versions of a gene are called alleles. Sometimes one version (dominant) hides the other (recessive), which only shows if you have two copies.',
        'This is how two brown-eyed parents can have a blue-eyed child — a simplified textbook example, since real eye colour involves several genes.',
      ] },
      intermediate: { body: [
        'Law of segregation: the two copies of a gene separate into different gametes with equal probability, so a cross of two heterozygotes is predicted to give dominant and recessive phenotypes in a 3:1 ratio (¾ vs ¼). Law of independent assortment: genes on different chromosomes sort independently, so for two such genes the predicted ratio is 9:3:3:1 (the product of two 3:1 ratios). Law of dominance: in a heterozygote the dominant allele’s trait shows.',
        'Physically, segregation is the separation of homologues in meiosis I, and independent assortment is their random orientation at metaphase I. Dominance does not always hold (incomplete dominance, codominance).',
      ] },
    },
    misconceptions: [
      { claim: 'Dominant alleles are more common.', correction: 'Dominance describes how alleles show in a heterozygote, not how frequent they are in a population.' },
    ],
    prerequisites: ['meiosis'],
    related: ['genetic-linkage', 'hardy-weinberg'],
    simulations: [],
    views: [],
    terms: ['allele', 'genotype-phenotype', 'dominant-recessive'],
    sources: ['nhgri-gg-mendelian-inheritance'],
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
        'Genes that sit near each other on the same chromosome usually travel together into the same egg or sperm, like neighbouring words on the same page of a torn-out book.',
        'Crossing over during meiosis occasionally swaps pieces between partner chromosomes and splits them up.',
      ] },
      intermediate: { body: [
        'Linked genes break Mendel’s law of independent assortment and do not give 9:3:3:1 ratios. The farther apart two genes are, the more often crossing over separates them, so the fraction of recombinant offspring increases with distance; this was used to build the first genetic maps.',
      ] },
    },
    prerequisites: ['mendelian-inheritance', 'meiosis'],
    related: ['sources-of-genetic-variation'],
    simulations: ['meiosis'],
    views: [],
    terms: ['crossing-over'],
    sources: ['nhgri-gg-mendelian-inheritance', 'nhgri-gg-linkage', 'nhgri-gg-meiosis', 'nhgri-gg-crossing-over'],
  },
  {
    slug: 'hardy-weinberg',
    title: 'Hardy–Weinberg equilibrium',
    aliases: ['Hardy-Weinberg principle', 'HWE', 'p² + 2pq + q²', 'population genetics'],
    discipline: BIO, taxonomy: T.popgen,
    summary: 'With no evolutionary forces acting, allele frequencies stay constant and genotype frequencies are p², 2pq and q² — a null model for evolution.',
    levels: {
      foundational: { body: [
        'A population’s gene pool is all the gene versions (alleles) its members carry. If nothing pushes it — no selection, no migration, no new mutations, a huge population and random mating — the proportions of each allele stay the same generation after generation.',
        'Biologists use this “nothing happening” baseline like a spirit level: if a real population is off it, something is causing evolution.',
      ] },
      intermediate: { body: [
        'For one gene with alleles A (frequency p) and a (frequency q), p + q = 1, and after one round of random mating the genotype frequencies are AA = p², Aa = 2pq, aa = q².',
        'Assumptions: infinitely large population; no mutation; no migration; no selection for or against any genotype (and random mating). No real population meets them all, which is the point: departures reveal evolution.',
      ] },
      advanced: { body: [
        'Testing: count genotypes in a sample, estimate p, compute expected p²N, 2pqN, q²N and compare with a χ² test (1 degree of freedom for two alleles). Note that HWE can hold for one gene while others are under selection, and that a population can return to HWE genotype proportions after one generation of random mating even when allele frequencies have changed.',
      ] },
    },
    equations: [
      { expr: 'p + q = 1', name: 'Allele frequencies (two alleles)',
        variables: [{ symbol: 'p', meaning: 'frequency of allele A' }, { symbol: 'q', meaning: 'frequency of allele a' }] },
      { expr: 'p² + 2pq + q² = 1', name: 'Hardy–Weinberg genotype frequencies',
        variables: [{ symbol: 'p²', meaning: 'frequency of AA homozygotes' }, { symbol: '2pq', meaning: 'frequency of Aa heterozygotes' }, { symbol: 'q²', meaning: 'frequency of aa homozygotes' }],
        validity: 'Random mating, infinite population, no mutation, migration or selection; one locus, two alleles, diploid.' },
    ],
    misconceptions: [
      { claim: 'Dominant alleles will spread until they take over.', correction: 'Without selection, allele frequencies stay constant whether alleles are dominant or recessive.' },
    ],
    prerequisites: ['mendelian-inheritance'],
    related: ['natural-selection', 'genetic-drift', 'sources-of-genetic-variation'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['gene-pool', 'allele-frequency', 'allele'],
    sources: [],
    keywords: ['microevolution', 'null model', 'chi-square'],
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
        'Drift is stronger in smaller populations. In a bottleneck, a catastrophe leaves a few survivors whose genes become the whole population’s gene pool. In a founder effect, a small group starting a new population carries only part of the original variation. Both can make an otherwise rare allele common in the new population.',
      ] },
      advanced: { body: [
        'In the idealised Wright–Fisher model, each generation’s 2N gene copies are a random binomial sample of the last. Expected heterozygosity then decays as Hₜ = H₀(1 − 1/(2N))ᵗ, and a neutral allele eventually fixes with probability equal to its current frequency. Real populations are summarised by an effective size Nₑ that is usually smaller than the census size.',
      ] },
    },
    equations: [
      { expr: 'Hₜ = H₀ · (1 − 1/(2N))ᵗ', name: 'Loss of heterozygosity under drift (Wright–Fisher)',
        variables: [{ symbol: 'Hₜ', meaning: 'expected heterozygosity after t generations' }, { symbol: 'H₀', meaning: 'initial heterozygosity' }, { symbol: 'N', meaning: 'effective number of diploid individuals' }, { symbol: 't', meaning: 'number of generations' }],
        validity: 'Idealised: constant N, non-overlapping generations, random mating, no selection, mutation or migration.' },
    ],
    misconceptions: [
      { claim: 'Evolution always makes organisms better adapted.', correction: 'Drift changes allele frequencies at random and can remove beneficial alleles, especially in small populations.' },
    ],
    prerequisites: ['hardy-weinberg'],
    related: ['natural-selection', 'sources-of-genetic-variation', 'speciation'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['bottleneck-effect', 'founder-effect', 'allele-frequency'],
    sources: ['nhgri-gg-genetic-drift'],
    keywords: ['effective population size', 'fixation', 'Wright–Fisher'],
  },
  {
    slug: 'sources-of-genetic-variation',
    title: 'Mutation, gene flow and nonrandom mating',
    aliases: ['gene flow', 'mutation', 'migration (genetics)', 'assortative mating', 'genetic variation'],
    discipline: BIO, taxonomy: T.popgen,
    summary: 'Mutation creates new alleles, gene flow moves them between populations, and nonrandom mating changes genotype proportions.',
    levels: {
      foundational: { body: [
        'Evolution needs variety to work on. Mutations — changes in DNA — create brand-new versions of genes. Gene flow, when individuals or their pollen move between populations, carries gene versions from one place to another.',
        'Who mates with whom also matters: peahens, for instance, may prefer peacocks with bigger, brighter tails.',
      ] },
      intermediate: { body: [
        'New mutations are the most common source of novel genotypic and phenotypic variation; harmful ones are usually removed by selection and beneficial ones can spread. Gene flow (migration of individuals or gametes) makes populations more similar to each other. Nonrandom mating — mate choice, assortative mating (preferring similar partners) or geographic separation — alters genotype frequencies away from Hardy–Weinberg proportions.',
        'In sexual organisms, meiosis (crossing over and independent assortment) and fertilisation reshuffle existing alleles into new combinations each generation.',
      ] },
    },
    misconceptions: [
      { claim: 'Organisms mutate in order to adapt to their environment.', correction: 'Mutations arise without regard to need; selection then acts on the variation that already exists.' },
    ],
    prerequisites: ['hardy-weinberg'],
    related: ['genetic-drift', 'natural-selection', 'meiosis', 'dna-replication'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['allele', 'gene-pool'],
    sources: ['nhgri-gg-genetic-drift', 'nhgri-gg-mutation', 'nhgri-gg-evolution'],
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
        'In every generation more young are born than can survive. They vary, and much of that variation is inherited. Individuals with traits that help them survive and reproduce leave more offspring, so those traits become more common over many generations.',
        'Bacteria becoming resistant to an antibiotic is a fast, everyday example: the few that happen to resist survive the treatment and multiply.',
      ] },
      intermediate: { body: [
        'Natural selection, the mechanism proposed by Darwin and Wallace, rests on: variation among individuals; inheritance of that variation; overproduction, so resources are limited and individuals compete; and differential survival and reproduction. Darwin called the outcome descent with modification.',
        'Populations evolve, not individuals. Selection acts on phenotypes but changes allele frequencies, and it can only work on variation already present.',
      ] },
      advanced: { body: [
        'One-locus viability selection: with relative fitnesses w_AA, w_Aa, w_aa and random mating, the next-generation allele frequency is p′ = (p²w_AA + pq·w_Aa)/w̄, where w̄ = p²w_AA + 2pq·w_Aa + q²w_aa. A rare recessive advantageous allele spreads slowly at first because it is mostly hidden in heterozygotes. Selection is measured by tracking allele or trait frequencies over generations, or by comparing survival and reproduction among genotypes.',
      ] },
    },
    equations: [
      { expr: 'p′ = (p²·w_AA + p·q·w_Aa) / w̄,   w̄ = p²·w_AA + 2pq·w_Aa + q²·w_aa', name: 'One-locus viability selection',
        variables: [{ symbol: 'p, q', meaning: 'frequencies of alleles A and a (p + q = 1)' }, { symbol: 'p′', meaning: 'frequency of A in the next generation' }, { symbol: 'w_AA, w_Aa, w_aa', meaning: 'relative fitnesses of the three genotypes' }, { symbol: 'w̄', meaning: 'mean fitness of the population' }],
        validity: 'Infinite population (no drift), random mating, constant fitnesses, discrete generations, no mutation or migration.' },
    ],
    analogy: { text: 'Like a sieve that, generation after generation, lets through more of the variants that fit the current environment.', limits: 'A sieve is passive and fixed; environments change, the “holes” depend on other organisms, and selection works on reproduction, not just survival.' },
    misconceptions: [
      { claim: 'Individuals evolve during their lifetimes.', correction: 'Individuals develop and change, but evolution is a change in a population across generations.' },
      { claim: 'Organisms evolve on purpose, to meet a need.', correction: 'Evolution is not goal-directed; selection sorts variation that already exists.' },
      { claim: 'Evolution is “just a theory”.', correction: 'In science a theory is a well-tested body of explanation supported by many lines of evidence.' },
    ],
    prerequisites: ['hardy-weinberg'],
    related: ['genetic-drift', 'sources-of-genetic-variation', 'evidence-for-evolution', 'speciation', 'species-interactions'],
    simulations: ['natural-selection'],
    views: [],
    terms: ['relative-fitness', 'allele-frequency'],
    sources: ['nhgri-gg-evolution'],
    keywords: ['Darwin', 'Wallace', 'fitness', 'antibiotic resistance', 'adaptation'],
  },
  {
    slug: 'evidence-for-evolution',
    title: 'Evidence for evolution',
    aliases: ['proof of evolution', 'homologous structures', 'fossil record', 'common ancestry'],
    discipline: BIO, taxonomy: T.evidence,
    summary: 'Fossils, shared anatomy and embryology, the geography of species and DNA similarity all point to common descent.',
    levels: {
      foundational: { body: [
        'Many independent kinds of evidence show that living things share ancestors. Fossils record change over millions of years. The same set of bones shapes a human arm and a whale flipper. Islands have species found nowhere else. And related species have similar DNA.',
      ] },
      intermediate: { body: [
        'Fossils show how organisms have changed through time. Homologous structures (same underlying structure, different use) and vestigial structures point to shared ancestry, as do early embryonic features shared by related groups. Biogeography — the distribution of species, shaped also by plate movements — matches descent and dispersal; isolated islands often host unique species. Molecular evidence: the near-universal genetic code and graded DNA similarity among groups.',
      ] },
    },
    prerequisites: ['natural-selection'],
    related: ['speciation', 'gene-expression-central-dogma'],
    simulations: [],
    views: [{ label: 'Climate through geological time', route: '#/meteorology/deeptime' }],
    terms: ['homologous-structure'],
    sources: ['nhgri-gg-evolution', 'ncbi-genetic-codes'],
    keywords: ['fossils', 'biogeography', 'embryology', 'vestigial'],
  },
  {
    slug: 'speciation',
    title: 'Speciation',
    aliases: ['formation of new species', 'allopatric speciation', 'sympatric speciation', 'adaptive radiation'],
    discipline: BIO, taxonomy: T.diversity,
    summary: 'New species form when populations become reproductively isolated — usually after geographic separation (allopatric), sometimes without it (sympatric).',
    levels: {
      foundational: { body: [
        'A species is, roughly, a group whose members can breed together in nature and have fertile young. New species form when one population splits and the parts stop interbreeding.',
        'Often a barrier such as a river or mountain range separates them; each side changes in its own way until, even if they meet again, they can no longer produce fertile offspring together.',
      ] },
      intermediate: { body: [
        'Allopatric speciation: a geographic barrier cuts gene flow; separate mutations, drift and selection accumulate. Sympatric speciation: divergence in the same place, e.g. by polyploidy (extra chromosome sets, more common in plants than animals) or by shifting to different foods or habitats.',
        'Reproductive isolation may be prezygotic (temporal, habitat, behavioural, gametic or mechanical barriers) or postzygotic (hybrid inviability or sterility). Adaptive radiation is rapid diversification of one ancestor into many species filling different niches.',
      ] },
    },
    misconceptions: [
      { claim: 'Animals that look alike are the same species.', correction: 'Under the biological species concept, interbreeding matters, not appearance: dogs of very different looks are one species.' },
    ],
    openQuestions: ['The biological species concept does not apply cleanly to asexual organisms or fossils; how best to define species across all life remains debated.'],
    prerequisites: ['natural-selection', 'genetic-drift'],
    related: ['evidence-for-evolution', 'sources-of-genetic-variation'],
    simulations: [],
    views: [],
    terms: ['biological-species-concept', 'reproductive-isolation'],
    sources: [],
    keywords: ['polyploidy', 'hybrid', 'reproductive isolation'],
  },

  // ═══════════════════════════ ECOLOGY ═══════════════════════════
  {
    slug: 'exponential-population-growth',
    title: 'Exponential population growth',
    aliases: ['J-shaped growth', 'unlimited growth', 'intrinsic rate of increase'],
    discipline: BIO, taxonomy: T.populations,
    summary: 'With unlimited resources a population grows by a constant proportion per unit time, giving a J-shaped curve.',
    levels: {
      foundational: { body: [
        'If every bacterium splits in two, and so do its offspring, numbers double again and again: 1, 2, 4, 8, 16… This is exponential growth, and it gets fast very quickly — a J-shaped curve.',
        'It only lasts while food and space are effectively unlimited, such as when bacteria first land in a fresh dish of nutrients.',
      ] },
      intermediate: { body: [
        'The growth rate is proportional to population size: dN/dt = r_max·N, where r_max is the per-capita (per-individual) rate under ideal conditions — the biotic potential. Bacteria are the textbook example, but no real population sustains it because resources run out.',
      ] },
      advanced: { body: [
        'Solving gives N(t) = N₀·e^(r·t), with doubling time ln 2 / r. In practice r is estimated from counts over time as the slope of ln N against t during the early phase. Discrete breeding seasons are better described by Nₜ₊₁ = λNₜ.',
      ] },
    },
    equations: [
      { expr: 'dN/dt = r_max·N   ⇒   N(t) = N₀·e^(r_max·t)', name: 'Exponential growth',
        variables: [{ symbol: 'N', meaning: 'population size', unit: 'individuals' }, { symbol: 'N₀', meaning: 'initial population size', unit: 'individuals' }, { symbol: 'r_max', meaning: 'maximum per-capita growth rate', unit: 'time⁻¹' }, { symbol: 't', meaning: 'time' }],
        validity: 'Unlimited resources, continuous breeding, no immigration or emigration, constant per-capita rate.' },
    ],
    misconceptions: [
      { claim: 'Exponential means simply “very fast”.', correction: 'Exponential means growth proportional to current size; it can start slowly, but it always accelerates.' },
    ],
    prerequisites: [],
    related: ['logistic-growth', 'predator-prey'],
    simulations: ['population-dynamics'],
    views: [],
    terms: ['intrinsic-growth-rate'],
    sources: [],
    keywords: ['doubling time', 'J curve', 'biotic potential'],
  },
  {
    slug: 'logistic-growth',
    title: 'Logistic growth and carrying capacity',
    aliases: ['carrying capacity', 'S-shaped growth', 'logistic model', 'density dependence'],
    discipline: BIO, taxonomy: T.populations,
    summary: 'As a population nears the environment’s carrying capacity K its growth slows, giving an S-shaped curve that levels off.',
    levels: {
      foundational: { body: [
        'Real populations cannot grow forever: food, space and other resources run short. Growth is fast at first, then slows, and the population levels off at the most the environment can support — the carrying capacity.',
        'Yeast in a test tube follows this S-shaped curve, levelling off as nutrients are used up.',
      ] },
      intermediate: { body: [
        'The logistic model multiplies exponential growth by the fraction of capacity still unused: dN/dt = r_max·N·(K − N)/K. When N is small growth is nearly exponential; when N approaches K growth falls to zero. Growth is fastest at N = K/2.',
        'Wild populations such as sheep and harbour seals overshoot and fall below K, oscillating around it. The model ignores differences between individuals, waste build-up that can lower K, and time lags.',
      ] },
      advanced: { body: [
        'Solution: N(t) = K / (1 + ((K − N₀)/N₀)·e^(−r·t)). The equilibrium N = K is stable and N = 0 unstable. Adding a time delay or discrete generations can produce overshoot, cycles or chaos, which the basic continuous model cannot. K is estimated by fitting census time series; it is a property of a population in a given environment, not a fixed constant.',
      ] },
    },
    equations: [
      { expr: 'dN/dt = r_max·N·(K − N)/K', name: 'Logistic growth',
        variables: [{ symbol: 'N', meaning: 'population size', unit: 'individuals' }, { symbol: 'r_max', meaning: 'maximum per-capita growth rate', unit: 'time⁻¹' }, { symbol: 'K', meaning: 'carrying capacity', unit: 'individuals' }, { symbol: 't', meaning: 'time' }],
        validity: 'Simplification: identical individuals, instant density feedback, constant K and r; real populations often oscillate.' },
    ],
    misconceptions: [
      { claim: 'Populations sit exactly at carrying capacity.', correction: 'Real populations fluctuate around K, and K itself changes with the environment.' },
    ],
    prerequisites: ['exponential-population-growth'],
    related: ['predator-prey', 'species-interactions'],
    simulations: ['population-dynamics'],
    views: [],
    terms: ['carrying-capacity', 'intrinsic-growth-rate'],
    sources: [],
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
        'When prey such as hares are plentiful, predators such as lynx eat well and raise more young. More predators then eat more prey, the prey crash, the predators starve, and the cycle starts again.',
        'Long fur-trapping records of lynx and snowshoe hare in North America are the classic example of such linked cycles.',
      ] },
      intermediate: { body: [
        'Predator numbers follow prey numbers with a delay, so the two curves are out of step. Food supply for the hares and density-dependent effects on hare reproduction also contribute, so the cycle is not driven by predation alone.',
      ] },
      advanced: { body: [
        'The Lotka–Volterra model: prey grow exponentially without predators and are removed at a rate proportional to encounters; predators convert eaten prey into offspring and die at a constant rate. It produces neutral closed cycles whose amplitude depends on the starting point, an unrealistic feature; adding prey density dependence or a saturating functional response gives damped or limit cycles. It is a teaching model, not a quantitative fit to the lynx–hare data.',
      ] },
    },
    equations: [
      { expr: 'dN/dt = r·N − a·N·P,   dP/dt = b·a·N·P − m·P', name: 'Lotka–Volterra predator–prey equations',
        variables: [{ symbol: 'N', meaning: 'prey population' }, { symbol: 'P', meaning: 'predator population' }, { symbol: 'r', meaning: 'prey per-capita growth rate without predators', unit: 'time⁻¹' }, { symbol: 'a', meaning: 'attack (capture) rate per predator per prey', unit: 'time⁻¹' }, { symbol: 'b', meaning: 'conversion efficiency of eaten prey into new predators' }, { symbol: 'm', meaning: 'predator per-capita death rate', unit: 'time⁻¹' }],
        validity: 'Simplification: unlimited prey food, predators eat without limit (linear functional response), no age structure, space or randomness.' },
    ],
    misconceptions: [
      { claim: 'Predators simply wipe out their prey.', correction: 'In many systems the two persist together, with prey decline causing predator decline in turn.' },
    ],
    openQuestions: ['The relative roles of predation, food supply and density-dependent reproduction in driving the hare cycle are still debated.'],
    prerequisites: ['logistic-growth'],
    related: ['species-interactions', 'trophic-levels-energy-flow'],
    simulations: ['population-dynamics'],
    views: [],
    terms: [],
    sources: [],
    keywords: ['lynx', 'snowshoe hare', 'oscillation', 'Lotka', 'Volterra'],
  },
  {
    slug: 'species-interactions',
    title: 'Species interactions: competition, symbiosis and keystone species',
    aliases: ['community ecology', 'competition', 'symbiosis', 'mutualism', 'parasitism', 'keystone species'],
    discipline: BIO, taxonomy: T.populations,
    summary: 'Species compete, prey on, help or exploit each other; keystone species hold whole communities together.',
    levels: {
      foundational: { body: [
        'No species lives alone. Some compete for the same food; some eat others; some help each other — termites rely on gut microbes to digest wood; some, like tapeworms, live off a host and harm it.',
        'A keystone species is one whose loss changes the whole community, like removing the keystone from an arch.',
      ] },
      intermediate: { body: [
        'Competitive exclusion: two species needing exactly the same resources in the same place cannot coexist indefinitely; one outcompetes the other. Resource partitioning (different foods, places or times) allows coexistence.',
        'Symbiosis covers mutualism (both benefit), commensalism (one benefits, the other unaffected) and parasitism (one benefits, the host is harmed). A keystone predator can keep a dominant competitor in check; removing it lets that competitor spread and biodiversity falls.',
      ] },
    },
    analogy: { text: 'A keystone at the top of an arch: small, but remove it and the structure collapses.', limits: 'Ecosystems rarely “collapse” all at once; they reorganise, and keystone status depends on context.' },
    prerequisites: ['logistic-growth'],
    related: ['predator-prey', 'trophic-levels-energy-flow', 'natural-selection'],
    simulations: ['population-dynamics'],
    views: [],
    terms: ['keystone-species', 'symbiosis', 'competitive-exclusion'],
    sources: [],
    keywords: ['niche', 'resource partitioning', 'commensalism'],
  },
  {
    slug: 'trophic-levels-energy-flow',
    title: 'Food webs, trophic levels and energy flow',
    aliases: ['food chain', 'food web', 'energy pyramid', 'ecological efficiency', 'primary productivity'],
    discipline: BIO, taxonomy: T.ecosystems,
    summary: 'Energy enters ecosystems through producers and is mostly lost as heat at each feeding step, which limits food chains to a few links.',
    levels: {
      foundational: { body: [
        'Energy flows through living things along food chains: grass is eaten by a rabbit, the rabbit by a fox. Each feeding step is a trophic level.',
        'At every step most of the energy is used for living and lost as heat, so there is far less energy for the animals at the top. That is why big predators are rare.',
      ] },
      intermediate: { body: [
        'Producers (autotrophs) capture energy from sunlight (photoautotrophs) or chemicals (chemoautotrophs, e.g. at deep-sea vents). Gross primary productivity is the total captured; net primary productivity, after the producers’ own respiration, is what is available to consumers. Food chains interlink into food webs.',
        'Trophic-level transfer efficiency — the share of energy passed from one level to the next — is low and varies between ecosystems, which is the main reason food chains have only a few links.',
      ] },
      advanced: { body: [
        'Losses follow from the second law of thermodynamics: metabolic work degrades energy to heat. Net production efficiency is typically much lower in endotherms than in ectotherms, because endotherms spend much of their energy on body heat. Productivity is measured by harvest methods, gas exchange (O₂ or CO₂) and satellite estimates of plant activity.',
      ] },
    },
    misconceptions: [
      { claim: 'Energy is recycled in an ecosystem, like nutrients.', correction: 'Energy flows one way and leaves as heat; it is matter (carbon, nitrogen…) that cycles.' },
      { claim: 'Exactly 10 % of energy passes to each level.', correction: 'The “10 % rule” is a rough rule of thumb; measured efficiencies vary widely between ecosystems and organisms.' },
    ],
    prerequisites: ['photosynthesis'],
    related: ['nutrient-cycles-ecology', 'predator-prey', 'species-interactions', 'cellular-respiration'],
    simulations: [],
    views: [V.oceans],
    terms: ['trophic-level', 'net-primary-productivity'],
    sources: [],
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
        'While energy flows through an ecosystem and is lost, the atoms that make up living things are used again and again. The carbon in your body was once carbon dioxide in the air, captured by a plant.',
        'Nitrogen, needed for proteins and DNA, is abundant in air but unusable by most life until certain bacteria — some living in the root nodules of peas and beans — “fix” it into usable forms.',
      ] },
      intermediate: { body: [
        'Carbon: autotrophs take up CO₂ by photosynthesis; respiration by all organisms (and decay) returns it. Slow geological cycling stores carbon in rocks such as limestone and in fossil fuels; volcanoes and fossil-fuel burning release it.',
      ], steps: [
        'Nitrogen fixation: N₂ → usable forms, by free-living and symbiotic bacteria (some in legume root nodules).',
        'Ammonification: bacteria and fungi turn wastes and dead matter into ammonium (NH₄⁺).',
        'Nitrification: bacteria oxidise NH₄⁺ to nitrite (NO₂⁻), and others oxidise nitrite to nitrate (NO₃⁻).',
        'Denitrification: bacteria convert nitrate back to N₂ gas.',
      ] },
    },
    prerequisites: ['photosynthesis', 'cellular-respiration'],
    related: ['trophic-levels-energy-flow'],
    simulations: [],
    views: [V.photosynthesis, V.microbes],
    terms: ['nitrogen-fixation'],
    sources: ['nasa-carbon-cycle-2011'],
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
        'Homeostasis is the body’s way of keeping conditions inside steady — temperature, blood sugar, water — even when the outside changes.',
        'It works like a home thermostat: when you get too hot you sweat and your skin flushes to lose heat; when too cold you shiver to make heat.',
      ] },
      intermediate: { body: [
        'Negative feedback reverses a change: a sensor detects it, a control centre (usually the brain) compares it with the set point, and an effector (muscle or gland) responds. After a meal, insulin lowers blood glucose; when glucose is low, glucagon raises it. Low blood calcium triggers parathyroid hormone.',
        'Positive feedback amplifies a change and is rarer: in blood clotting, thrombin activates factors that make more thrombin; in childbirth, oxytocin and contractions reinforce each other. Set points can shift, as in fever, when pyrogens raise the hypothalamic set point.',
      ] },
    },
    analogy: { text: 'A home thermostat switching heating on and off to hold a set temperature.', limits: 'Bodies use many overlapping, graded controls, not a single on/off switch, and set points themselves can move.' },
    misconceptions: [
      { claim: 'Homeostasis means conditions never change.', correction: 'Values fluctuate around a set point; homeostasis is dynamic correction, not constancy.' },
    ],
    prerequisites: [],
    related: ['enzyme-function', 'synaptic-transmission'],
    simulations: [],
    views: [V.systems, V.body],
    terms: ['homeostatic-set-point', 'negative-feedback-physiology'],
    sources: [],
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
        'For one ion, the Nernst equation gives the voltage that exactly balances its concentration gradient. With several permeant ions, the Goldman–Hodgkin–Katz equation weights each by its permeability; Hodgkin and Katz (1949) used it to show that the nerve impulse involves a large rise in sodium permeability. Membrane potential is measured with an intracellular microelectrode relative to the bath.',
      ] },
    },
    equations: [
      { expr: 'E_X = (R·T / (z·F)) · ln([X]out / [X]in)', name: 'Nernst equation',
        variables: [{ symbol: 'E_X', meaning: 'equilibrium potential of ion X (inside relative to outside)', unit: 'V' }, { symbol: 'R', meaning: 'molar gas constant', unit: 'J mol⁻¹ K⁻¹' }, { symbol: 'T', meaning: 'absolute temperature', unit: 'K' }, { symbol: 'z', meaning: 'charge number of the ion' }, { symbol: 'F', meaning: 'Faraday constant', unit: 'C mol⁻¹' }, { symbol: '[X]out, [X]in', meaning: 'concentrations outside and inside', unit: 'mol m⁻³' }],
        validity: 'One ion at equilibrium; uses concentrations in place of activities.' },
      { expr: 'V = (R·T/F) · ln((P_K[K⁺]out + P_Na[Na⁺]out + P_Cl[Cl⁻]in) / (P_K[K⁺]in + P_Na[Na⁺]in + P_Cl[Cl⁻]out))', name: 'Goldman–Hodgkin–Katz voltage equation',
        variables: [{ symbol: 'V', meaning: 'membrane potential (inside relative to outside)', unit: 'V' }, { symbol: 'P_K, P_Na, P_Cl', meaning: 'membrane permeabilities to each ion', unit: 'm s⁻¹' }, { symbol: '[ion]in/out', meaning: 'concentrations inside and outside', unit: 'mol m⁻³' }, { symbol: 'R, T, F', meaning: 'gas constant, absolute temperature, Faraday constant' }],
        validity: 'Steady state, constant field across the membrane, independent ion movement, monovalent ions; ignores pump current.' },
    ],
    misconceptions: [
      { claim: 'The resting potential is mainly made by the pump moving more charge out.', correction: 'The pump’s direct charge effect is small; the potential arises mostly from K⁺ leaking down the gradients the pump maintains.' },
    ],
    prerequisites: ['active-transport'],
    related: ['action-potential', 'cell-membrane-structure'],
    simulations: [],
    views: [V.potential],
    terms: ['resting-potential', 'sodium-potassium-pump'],
    sources: ['hodgkin-katz-1949'],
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
        'Hodgkin and Huxley (1952) described the squid giant axon membrane as a capacitor in parallel with voltage- and time-dependent Na⁺ and K⁺ conductances and a leak; their model predicted the propagated spike and a conduction velocity of 18·8 m/s against 21·2 m/s measured. In myelinated axons the spike regenerates only at nodes of Ranvier (gaps between myelin segments), jumping between them (saltatory conduction), which is faster and uses less energy.',
      ] },
    },
    equations: [
      { expr: 'C_m·dV/dt = −[g_Na·m³h·(V − E_Na) + g_K·n⁴·(V − E_K) + g_L·(V − E_L)] + I_ext', name: 'Hodgkin–Huxley membrane equation',
        variables: [{ symbol: 'C_m', meaning: 'membrane capacitance per area', unit: 'F m⁻²' }, { symbol: 'V', meaning: 'membrane potential', unit: 'V' }, { symbol: 'g_Na, g_K, g_L', meaning: 'maximum sodium, potassium and leak conductances per area', unit: 'S m⁻²' }, { symbol: 'm, h, n', meaning: 'gating variables (0–1) with their own voltage-dependent kinetics' }, { symbol: 'E_Na, E_K, E_L', meaning: 'reversal potentials', unit: 'V' }, { symbol: 'I_ext', meaning: 'applied current per area', unit: 'A m⁻²' }, { symbol: 't', meaning: 'time', unit: 's' }],
        validity: 'Fitted to the squid giant axon at a given temperature (rates scale with Q10); other neurons have additional channel types. Written here in the modern sign convention.' },
    ],
    analogy: { text: 'A row of dominoes: each section of membrane, once tipped past threshold, tips the next.', limits: 'Unlike dominoes, the membrane resets itself within milliseconds and the refractory period, not gravity, sets the direction.' },
    misconceptions: [
      { claim: 'Stronger stimuli make bigger action potentials.', correction: 'Spikes are all-or-nothing; intensity is coded mainly by firing frequency and the number of neurons firing.' },
      { claim: 'Nerve signals are electrons flowing along the nerve like current in a wire.', correction: 'The impulse is a wave of ion flows across the membrane, regenerated along the axon.' },
    ],
    prerequisites: ['resting-membrane-potential'],
    related: ['synaptic-transmission', 'active-transport'],
    simulations: [],
    views: [V.nerves, V.conduction, V.potential],
    terms: ['threshold-potential', 'myelin', 'resting-potential'],
    sources: ['seer-nerve-tissue', 'hodgkin-huxley-1952', 'hodgkin-katz-1949'],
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
        'Neurons do not quite touch. Where one meets the next is a synapse, with a tiny gap. The electrical signal is turned into a chemical one: the first neuron releases a chemical messenger (a neurotransmitter), which drifts across and triggers the next cell.',
        'Your brain contains billions of interconnected nerve cells signalling this way.',
      ] },
      intermediate: { body: [
        'The steps at a chemical synapse:',
      ], steps: [
        'An action potential depolarises the axon terminal.',
        'Voltage-gated Ca²⁺ channels open and calcium enters.',
        'Calcium triggers synaptic vesicles to fuse with the membrane, releasing neurotransmitter into the cleft.',
        'Neurotransmitter binds receptors on the postsynaptic membrane, opening ion channels.',
        'The signal ends when the transmitter is taken back up, broken down by enzymes, or diffuses away.',
      ] },
    },
    examples: ['Acetylcholine (nerve–muscle junctions), dopamine and serotonin (biogenic amines), glutamate and GABA (amino acids), endorphins (neuropeptides).'],
    misconceptions: [
      { claim: 'Each neurotransmitter is either “excitatory” or “inhibitory” by nature.', correction: 'The effect depends on the receptor it binds; the same transmitter can excite one cell and inhibit another.' },
    ],
    prerequisites: ['action-potential'],
    related: ['homeostasis'],
    simulations: [],
    views: [V.nerves],
    terms: ['synapse', 'neurotransmitter'],
    sources: ['nigms-biobeat-nerve-2022', 'azevedo-2009'],
    keywords: ['vesicle', 'acetylcholine', 'dopamine', 'serotonin', 'GABA', 'glutamate', 'receptor'],
  },
];
