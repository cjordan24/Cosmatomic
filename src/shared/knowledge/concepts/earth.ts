import type { Concept } from '../schema';

// T-B3: solid Earth, surface processes and Earth history. Written for Voyager (see schema.ts AUTHORSHIP).
// Every number in the text is tied to a source in `sources`; anything else is qualitative on purpose.

const TECTONIC = ['earth', 'plate-tectonics'];
const STRUCT = ['earth', 'earth-structure'];
const HISTORY = ['earth', 'earth-history'];
const DEEPTIME = { label: 'Climate through geological time', route: '#/meteorology/deeptime' };

export const CONCEPTS: Concept[] = [
  // ───────────────────────── Structure of the Earth ─────────────────────────
  {
    slug: 'earth-layers',
    title: 'Layers of the Earth',
    aliases: ['Earth’s interior', 'crust, mantle and core', 'internal structure of the Earth'],
    discipline: 'earth',
    taxonomy: [...STRUCT, 'earth-interior'],
    summary: 'Earth is layered: a thin rocky crust, a thick hot mantle and a metal core, with a rigid lithosphere riding on a softer asthenosphere.',
    levels: {
      foundational: {
        body: [
          'Earth is built in layers, a bit like a boiled egg: a thin shell, a thick middle and a centre. The thin outer shell is the crust (the rock we stand on). Under it is the mantle, hot rock that is solid but can creep very slowly over millions of years. At the centre is the core, mostly iron.',
          'The top of the mantle and the crust together form the lithosphere (“rock sphere”), a rigid outer layer that is broken into plates.',
        ],
      },
      intermediate: {
        body: [
          'Layers can be named two ways. By composition: crust, mantle, core. By how the material behaves: a rigid lithosphere (crust plus uppermost mantle), a weaker, slowly flowing asthenosphere beneath it, the rest of the mantle, a liquid outer core and a solid inner core.',
          'The behavioural division matters for plate tectonics: lithospheric plates move over the asthenosphere. Oceanic crust is thinner and denser than continental crust, which is why it is the crust that sinks at subduction zones.',
        ],
      },
      advanced: {
        body: [
          'Nobody has drilled through the crust; the layering is inferred mainly from seismology. Seismic wave speeds change with depth, and waves bend (refract) and bounce (reflect) at boundaries. Shear (S) waves cannot travel through liquid, and their absence on the far side of the planet from an earthquake is the classic evidence for a liquid outer core.',
          'Simplification: real boundaries are not perfectly spherical shells; seismic tomography shows lateral differences in the mantle.',
        ],
      },
    },
    analogy: { text: 'A boiled egg: shell (crust), white (mantle), yolk (core).', limits: 'The egg shell is not broken into moving plates, and the egg has no liquid layer around a solid centre the way Earth’s outer and inner core do. Proportions are also different.' },
    misconceptions: [
      { claim: 'The mantle is an ocean of molten lava.', correction: 'The mantle is almost entirely solid rock. It flows only over geological time, like very stiff putty. Magma forms only where local conditions allow partial melting.' },
    ],
    prerequisites: [],
    related: ['plate-tectonics', 'seismic-waves', 'volcanoes'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['lithosphere', 'asthenosphere', 'mantle'],
    sources: ['nps-plate-tectonics'],
    keywords: ['crust', 'mantle', 'outer core', 'inner core', 'interior'],
  },
  {
    slug: 'minerals-and-rocks',
    title: 'Minerals and rocks',
    aliases: ['rock types', 'what rocks are made of'],
    discipline: 'earth',
    taxonomy: [...STRUCT, 'minerals-rocks'],
    summary: 'Minerals are natural crystalline solids with a definite chemistry; rocks are aggregates of minerals (or of organic material) grouped by how they formed.',
    levels: {
      foundational: {
        body: [
          'A mineral is a naturally occurring element or compound with an orderly internal structure and its own characteristic chemical make-up, crystal form and physical properties. Quartz, feldspar, mica and calcite are minerals.',
          'A rock is an aggregate of one or more minerals. Granite, basalt, limestone and sandstone are common rocks. Geologists sort rocks into three families by how they formed: igneous (from cooled magma or lava), sedimentary (from pieces of older rock or of once-living organisms) and metamorphic (rock changed by heat, pressure and hot fluids without melting).',
        ],
      },
      intermediate: {
        body: [
          'A mineral is defined by both its chemistry and its structure. Diamond is one crystalline form of carbon, with a density of 3.51 g/cm³; graphite is another form of carbon, with a density of only 2.26 g/cm³. Diamond is the hardest substance, rating 10 on the hardness scale.',
          'Rocks are grouped by origin and then described by texture and minerals. Igneous rock that cools slowly underground is coarse-grained, while lava that cools quickly at the surface makes fine-grained or glassy rock. Clastic sedimentary rocks are named by grain size, and many metamorphic rocks show foliation, a layering made by aligned flat minerals.',
        ],
      },
      advanced: {
        body: [
          'Texture records history. Intrusive igneous rocks such as granite cooled slowly over thousands or millions of years, giving large grains; extrusive rocks such as basalt and obsidian cooled fast. Some limestone forms from accumulated organisms and some by precipitating directly from water. Metamorphism makes rock denser and creates new minerals without melting it; contact metamorphism happens where hot magma bakes nearby rock without added pressure.',
        ],
      },
    },
    examples: ['Granite, basalt, limestone and sandstone: common rocks, each an aggregate of minerals.', 'Diamond and graphite: two forms of carbon with different densities (3.51 vs 2.26 g/cm³).'],
    prerequisites: [],
    related: ['rock-cycle', 'igneous-rock', 'sedimentary-rock', 'metamorphic-rock'],
    simulations: [],
    views: [{ label: 'Materials and crystals', route: '#/atomic/materials' }],
    terms: ['mineral'],
    sources: ['usgs-faq-rock-vs-mineral', 'hyperphysics-diamond', 'usgs-faq-igneous', 'usgs-faq-sedimentary', 'usgs-faq-metamorphic'],
  },
  {
    slug: 'rock-cycle',
    title: 'The rock cycle',
    aliases: ['rock cycle', 'cycle of rocks'],
    discipline: 'earth',
    taxonomy: [...STRUCT, 'rock-cycle'],
    summary: 'The rock cycle is the set of processes (melting, cooling, weathering, burial, heat and pressure) that turn any rock type into any other.',
    levels: {
      foundational: {
        body: [
          'Rocks are not permanent. Over very long times they are broken down, buried, squeezed, heated, melted and cooled again. These changes link the three rock families in a loop called the rock cycle.',
          'Example: a pebble on a beach was once part of a cliff. Ground into sand and buried, it can become sandstone; buried deeper and heated, it can become a different rock; melted, it can cool into a new igneous rock.',
        ],
      },
      intermediate: {
        body: [
          'The cycle has no fixed order: any rock type can become any other. The main pathways are melting then crystallisation (to igneous), weathering, erosion, deposition, compaction and cementation (to sedimentary), and heat and pressure without melting (to metamorphic). Uplift brings buried rock back to the surface to be weathered again.',
          'Plate tectonics drives much of the cycle: subduction carries rock down to be heated and melted, and collisions raise mountains that are then eroded.',
        ],
        steps: [
          'Molten rock cools and crystallises into igneous rock.',
          'Weathering and erosion break surface rock into sediment, which is transported and deposited.',
          'Burial compacts and cements sediment into sedimentary rock.',
          'Deeper burial or collision applies heat and pressure: the rock recrystallises as metamorphic rock.',
          'Enough heat melts it; uplift returns any rock to the surface to start again.',
        ],
      },
    },
    analogy: { text: 'Recycling: the same material is broken down and remade into new products.', limits: 'Recycling is done on purpose in a fixed order; the rock cycle has no goal, any step can be skipped or reversed, and one loop can take hundreds of millions of years.' },
    misconceptions: [
      { claim: 'Rocks always go igneous → sedimentary → metamorphic in that order.', correction: 'There is no fixed order: any rock type can become any other. A metamorphic rock can be weathered straight into sediment, for instance.' },
    ],
    prerequisites: ['minerals-and-rocks'],
    related: ['igneous-rock', 'sedimentary-rock', 'metamorphic-rock', 'weathering-and-erosion', 'plate-tectonics'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['sediment', 'weathering', 'erosion', 'deposition'],
    sources: ['usgs-faq-igneous', 'usgs-faq-sedimentary', 'usgs-faq-metamorphic'],
  },
  {
    slug: 'igneous-rock',
    title: 'Igneous rock',
    aliases: ['igneous rocks', 'intrusive rock', 'extrusive rock', 'volcanic rock', 'plutonic rock'],
    discipline: 'earth',
    taxonomy: [...STRUCT, 'rock-cycle'],
    summary: 'Igneous rock forms when molten rock cools and solidifies, either underground (intrusive) or at the surface (extrusive).',
    levels: {
      foundational: {
        body: [
          'Igneous rock (from the Latin for “fire”) forms when molten rock cools and turns solid, much as melted wax hardens. If it cools slowly deep underground it is called intrusive; if it erupts and cools at the surface it is extrusive. Granite is intrusive; basalt, the dark rock of Hawaiian lava flows, is extrusive.',
        ],
      },
      intermediate: {
        body: [
          'Cooling rate controls crystal size. Slow cooling at depth gives crystals time to grow, so intrusive rocks are coarse-grained. Rapid cooling at the surface gives fine grains, and very rapid quenching can give glass (obsidian). Composition, especially silica content, separates darker basaltic rocks from lighter granitic ones.',
        ],
      },
    },
    prerequisites: ['minerals-and-rocks'],
    related: ['rock-cycle', 'volcanoes'],
    simulations: [],
    views: [],
    terms: ['magma', 'lava'],
    sources: ['usgs-faq-igneous'],
  },
  {
    slug: 'sedimentary-rock',
    title: 'Sedimentary rock',
    aliases: ['sedimentary rocks', 'clastic rock', 'limestone', 'sandstone'],
    discipline: 'earth',
    taxonomy: [...STRUCT, 'rock-cycle'],
    summary: 'Sedimentary rock forms from pieces of older rock or organic material that are deposited, buried, compacted and cemented.',
    levels: {
      foundational: {
        body: [
          'Sedimentary rock is made from sediment: loose grains such as sand, mud, shell pieces or minerals left behind by evaporating water. Layer upon layer piles up, the weight squeezes the lower layers, and minerals glue the grains together. Sandstone is cemented sand. Because it forms in layers at the surface, sedimentary rock is where most fossils are found.',
        ],
      },
      intermediate: {
        body: [
          'Three routes are recognised: clastic (fragments of other rocks, sorted by grain size: conglomerate, sandstone, shale), biologic (accumulated remains of living things, e.g. chert and some limestones) and chemical (minerals precipitated directly from water, e.g. some limestones and rock salt). Layering (bedding) and features such as ripple marks record the environment of deposition.',
        ],
      },
    },
    prerequisites: ['minerals-and-rocks', 'weathering-and-erosion'],
    related: ['rock-cycle', 'fossils', 'relative-dating'],
    simulations: [],
    views: [],
    terms: ['sediment', 'deposition'],
    sources: ['usgs-faq-sedimentary'],
  },
  {
    slug: 'metamorphic-rock',
    title: 'Metamorphic rock',
    aliases: ['metamorphic rocks', 'metamorphism', 'marble', 'slate'],
    discipline: 'earth',
    taxonomy: [...STRUCT, 'rock-cycle'],
    summary: 'Metamorphic rock is existing rock changed by heat and pressure without melting, often growing new minerals and a layered texture (foliation).',
    levels: {
      foundational: {
        body: [
          'Metamorphic rock (“changed form”) is rock that has been transformed by great heat or pressure while staying solid, the way clay becomes harder and different when fired in a kiln. Limestone can become marble; shale can become slate.',
        ],
      },
      intermediate: {
        body: [
          'Under new temperature and pressure conditions, minerals recrystallise into forms stable under those conditions. Directed pressure lines up flat minerals into parallel layers (foliation, as in slate, schist and gneiss); without strong directed pressure the rock is nonfoliated (marble, quartzite). Metamorphism is common where plates collide and mountain roots are buried deep.',
        ],
      },
    },
    misconceptions: [
      { claim: 'Metamorphic rock forms by partly melting rock.', correction: 'Metamorphism happens in the solid state. If the rock melts, the product that crystallises from the melt is igneous.' },
    ],
    prerequisites: ['minerals-and-rocks'],
    related: ['rock-cycle', 'mountain-building'],
    simulations: [],
    views: [],
    terms: ['foliation'],
    sources: ['usgs-faq-metamorphic'],
  },

  // ───────────────────────────── Plate tectonics ─────────────────────────────
  {
    slug: 'plate-tectonics',
    title: 'Plate tectonics',
    aliases: ['tectonic plates', 'plate theory'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'plate-motion'],
    summary: 'Earth’s rigid outer layer is broken into plates that move relative to one another; their interactions cause earthquakes, volcanoes and mountains.',
    levels: {
      foundational: {
        body: [
          'The outer shell of the Earth, the lithosphere (the crust plus the top of the mantle), is cracked into a few large pieces called plates, like the cracked shell of a boiled egg. The plates move very slowly, far too slowly to notice, pulling apart, pushing together or sliding past each other.',
          'Where they meet, the rock is stressed. That is where most earthquakes and volcanoes happen and where mountain ranges rise.',
        ],
      },
      intermediate: {
        body: [
          'Plate tectonics unifies two older ideas: continental drift (continents move) and seafloor spreading (new ocean floor forms at mid-ocean ridges and old floor sinks at trenches). Plate boundaries come in three kinds: divergent (apart), convergent (together, often with subduction) and transform (sideways). Volcanic hot spots such as Hawaii and Yellowstone are an extra, mostly within-plate, feature.',
          'The theory explains why landscapes near active boundaries are young and rugged, and why old mountain belts such as the Appalachians sit far from any present boundary: they formed at a boundary that has since moved away.',
        ],
      },
      advanced: {
        body: [
          'Driving forces are discussed in terms of slab pull (the weight of dense subducting lithosphere), ridge push (gravity sliding of elevated young lithosphere) and coupling to mantle convection. Plate motion is measured today directly with satellite geodesy (GPS stations on different plates) and over millions of years from the magnetic stripes of ocean floor and the ages of hot-spot island chains.',
          'Simplification: plates are treated as rigid; in reality boundary zones can be broad and deforming.',
        ],
      },
    },
    analogy: { text: 'A cracked eggshell whose pieces slide slowly over the egg white.', limits: 'An eggshell does not create new shell at some cracks and swallow it at others; plates do both. And the mantle under them is solid rock, not a liquid.' },
    misconceptions: [
      { claim: 'Plates float on a layer of liquid magma.', correction: 'The asthenosphere beneath the plates is mostly solid; it deforms slowly because it is hot and weak, not because it is molten.' },
      { claim: 'Continents and oceans are the plates.', correction: 'Many plates carry both continental and oceanic crust; plate edges often do not match coastlines.' },
    ],
    openQuestions: [
      'The relative importance of slab pull, ridge push and mantle drag, and when plate tectonics began on Earth, are still debated.',
    ],
    history: [
      { text: 'The supercontinent Pangaea began to break up about 225–200 million years ago.', source: 'usgs-dynamic-earth' },
    ],
    prerequisites: ['earth-layers'],
    related: ['continental-drift', 'plate-boundaries', 'earthquakes', 'volcanoes', 'mountain-building', 'rock-cycle'],
    simulations: ['plate-tectonics'],
    views: [DEEPTIME],
    terms: ['lithosphere', 'asthenosphere', 'subduction', 'mid-ocean-ridge'],
    sources: ['nps-plate-tectonics', 'usgs-dynamic-earth'],
    keywords: ['tectonics', 'plates', 'seafloor spreading', 'slab pull', 'ridge push'],
  },
  {
    slug: 'continental-drift',
    title: 'Continental drift and Pangaea',
    aliases: ['Pangaea', 'Pangea', 'supercontinent', 'Wegener'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'plate-motion'],
    summary: 'The continents have moved over geological time; about 225–200 million years ago the supercontinent Pangaea began to break apart.',
    levels: {
      foundational: {
        body: [
          'Look at a world map and South America’s east coast seems to fit into Africa’s west coast like jigsaw pieces. That is not a coincidence: the continents were once joined in a single huge landmass called Pangaea, which began breaking up about 225–200 million years ago. The pieces have been drifting apart ever since, far too slowly to notice in a lifetime.',
        ],
      },
      intermediate: {
        body: [
          'Evidence for past connections includes matching coastlines, the same rock formations and mountain belts on now-separated continents, identical fossil species on both sides of oceans they could not have crossed, and signs of ancient glaciation in places that are now tropical. The idea of drifting continents was initially rejected because no mechanism was known; plate tectonics later supplied it.',
        ],
      },
    },
    history: [
      { text: 'Pangaea began to break up about 225–200 million years ago.', source: 'usgs-dynamic-earth' },
    ],
    misconceptions: [
      { claim: 'Continents plough through the ocean floor like ships.', correction: 'Continents are carried as part of plates; the ocean floor moves with them rather than being pushed aside.' },
    ],
    prerequisites: [],
    related: ['plate-tectonics', 'fossils'],
    simulations: ['plate-tectonics'],
    views: [DEEPTIME],
    terms: ['pangaea'],
    sources: ['usgs-dynamic-earth'],
  },
  {
    slug: 'plate-boundaries',
    title: 'Plate boundaries',
    aliases: ['divergent boundary', 'convergent boundary', 'transform boundary', 'transform fault', 'subduction zone', 'rift'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'plate-motion'],
    summary: 'Plates meet at divergent (pulling apart), convergent (coming together) and transform (sliding past) boundaries, each with its own landforms and hazards.',
    levels: {
      foundational: {
        body: [
          'Plates meet in three ways. They can pull apart (divergent), letting hot rock rise and make new crust, as along the middle of the Atlantic Ocean. They can push together (convergent), where one plate may dive under another or the edges crumple into mountains. Or they can grind sideways past each other (transform), like California’s San Andreas Fault.',
        ],
      },
      intermediate: {
        body: [
          'Divergent: rifts on land and mid-ocean ridges at sea; shallow earthquakes and basaltic volcanism. Convergent: where oceanic lithosphere meets another plate, the denser one subducts, forming a deep trench, a line of volcanoes and earthquakes down to great depth; where two continents meet, neither subducts easily and a mountain belt forms. Transform: lithosphere is neither created nor destroyed; mainly shallow earthquakes.',
        ],
        steps: [
          'Divergent → new lithosphere forms (ridges, rift valleys).',
          'Convergent, ocean–ocean or ocean–continent → subduction, trench, volcanic arc.',
          'Convergent, continent–continent → collision mountains.',
          'Transform → plates slide past; earthquakes, little volcanism.',
        ],
      },
    },
    prerequisites: ['plate-tectonics'],
    related: ['earthquakes', 'volcanoes', 'mountain-building', 'volcanic-hot-spots'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['subduction', 'mid-ocean-ridge', 'fault'],
    sources: ['nps-plate-tectonics'],
  },
  {
    slug: 'mountain-building',
    title: 'Mountain building',
    aliases: ['orogeny', 'orogenesis', 'how mountains form'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'mountain-building'],
    summary: 'Most great mountain ranges form where plates converge: crust is folded, faulted, thickened and uplifted, then worn down by erosion.',
    levels: {
      foundational: {
        body: [
          'Push a tablecloth across a table and it wrinkles into folds. Something similar, but in solid rock and over millions of years, happens where two plates push together: the crust crumples, stacks up and is pushed upward into mountain ranges. At the same time rain, ice and rivers wear the mountains down.',
        ],
      },
      intermediate: {
        body: [
          'Collisions shorten and thicken the crust by folding and by thrust faults that stack slices of rock on top of each other. Thickened crust also has a deep root and is buoyed up by the mantle beneath. Volcanic arcs above subduction zones build mountains by eruption instead. The height of a range reflects a balance between uplift and erosion; old ranges whose uplift has stopped are lower and rounder.',
        ],
      },
    },
    analogy: { text: 'A rug pushed against a wall wrinkles into folds.', limits: 'A rug is not eroded while it folds and has no buoyant root; real mountains rise and wear away at the same time over millions of years.' },
    prerequisites: ['plate-boundaries'],
    related: ['metamorphic-rock', 'weathering-and-erosion', 'volcanoes'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['fault'],
    sources: ['nps-plate-tectonics'],
  },

  // ─────────────────────────── Earthquakes and volcanoes ───────────────────────────
  {
    slug: 'earthquakes',
    title: 'Earthquakes',
    aliases: ['earthquake', 'quake', 'seismic event', 'tremor'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'An earthquake is the sudden slip of two blocks of rock past each other along a fault, releasing stored energy as seismic waves.',
    levels: {
      foundational: {
        body: [
          'Rocks on either side of a crack in the ground (a fault) are being pushed by moving plates, but friction holds them stuck. Stress builds up until the rocks suddenly slip. That sudden slip is an earthquake, and the released energy spreads out as vibrations, like ripples on a pond.',
          'Everyday example: snapping your fingers. Pressure builds while friction holds, then everything slips at once.',
        ],
      },
      intermediate: {
        body: [
          'The point underground where slip starts is the hypocenter (focus); the point on the surface directly above it is the epicenter. Most earthquakes happen on faults at plate boundaries, where plate edges catch and then release. Energy radiates as seismic waves, which seismographs record.',
          'Magnitude measures the size of the earthquake itself (one value per quake). Intensity measures the shaking at a particular place and differs from place to place.',
        ],
        steps: [
          'Plate motion loads stress onto a locked fault.',
          'Rock deforms elastically, storing energy.',
          'Stress exceeds the friction: the fault slips suddenly.',
          'Stored energy radiates as seismic waves; the fault locks again and the cycle restarts.',
        ],
      },
      advanced: {
        body: [
          'The stick–slip loading cycle above is the elastic-rebound picture. Size is measured by the seismic moment (rigidity × fault area × average slip) and expressed as moment magnitude Mw; see Earthquake magnitude. Locations come from the arrival times of P and S waves at several stations.',
        ],
      },
    },
    analogy: { text: 'Snapping your fingers: force builds while friction holds, then a sudden slip.', limits: 'A finger snap takes no years to load and has one surface; faults load over decades to millennia, can slip in many smaller events, and the slip zone can be hundreds of kilometres long.' },
    misconceptions: [
      { claim: 'Magnitude and shaking strength are the same thing.', correction: 'An earthquake has one magnitude, but the shaking intensity depends on where you are: distance, depth and local ground all matter.' },
      { claim: 'The ground opens up and swallows things.', correction: 'Faults slip along their surface; they do not open as gaping chasms. Surface cracks and landslides can occur, but the fault itself is held closed by pressure.' },
    ],
    openQuestions: ['Reliable short-term prediction of when a particular fault will slip is not possible with current science; forecasts are given as probabilities.'],
    prerequisites: ['plate-tectonics'],
    related: ['seismic-waves', 'earthquake-magnitude', 'plate-boundaries'],
    simulations: [],
    views: [],
    terms: ['fault', 'hypocenter', 'epicenter', 'seismograph'],
    sources: ['usgs-science-of-earthquakes'],
  },
  {
    slug: 'seismic-waves',
    title: 'Seismic waves',
    aliases: ['P waves', 'S waves', 'surface waves', 'primary wave', 'secondary wave'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Earthquake energy travels as body waves (fast compressional P and slower shear S waves) and slower surface waves that cause most damage.',
    levels: {
      foundational: {
        body: [
          'When a fault slips, energy spreads through the Earth as waves, like ripples from a stone dropped in a pond. The fastest waves (P waves) push and pull the rock in the direction they travel, like a pulse along a stretched spring. Slower S waves shake the rock side to side. Waves along the surface arrive last and usually shake buildings hardest.',
        ],
      },
      intermediate: {
        body: [
          'P (primary) waves are compressional and travel through solids, liquids and gases. S (secondary) waves are shear waves and cannot travel through liquids. Because P waves arrive first, the delay between P and S arrivals at a station grows with distance, which lets seismologists estimate how far away an earthquake was; three or more stations locate it.',
        ],
      },
      advanced: {
        body: [
          'Body-wave speeds depend on the elastic properties and density of the rock, so travel times sample Earth’s interior. The S-wave shadow beyond a certain distance from an earthquake indicates a liquid outer core; refraction of P waves produces a P-wave shadow zone too. Simplification: a uniform-speed model is often used for teaching the S–P distance method, but real speeds increase with depth, curving ray paths.',
        ],
      },
    },
    misconceptions: [
      { claim: 'All earthquake waves travel at the same speed.', correction: 'P waves are fastest, S waves slower and surface waves slower again; the separation between them grows with distance.' },
    ],
    prerequisites: ['earthquakes'],
    related: ['earth-layers', 'earthquake-magnitude'],
    simulations: ['wave-lab'],
    views: [{ label: 'Wave laboratory', route: '#/spectral/lab' }],
    terms: ['p-wave', 's-wave', 'seismograph'],
    sources: ['usgs-science-of-earthquakes'],
  },
  {
    slug: 'earthquake-magnitude',
    title: 'Earthquake magnitude',
    aliases: ['Richter scale', 'moment magnitude', 'Mw', 'seismic moment', 'magnitude scale'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Magnitude is a logarithmic measure of an earthquake’s size; today the moment magnitude Mw, based on seismic moment, is the standard for large quakes.',
    levels: {
      foundational: {
        body: [
          'Magnitude is a single number for how big an earthquake was. The scale is logarithmic: each step up means a much bigger earthquake, not just a little bigger, like going from a pebble to a boulder rather than from one pebble to two. The original scale was defined by Richter and Gutenberg in 1935; most agencies now use the moment magnitude.',
        ],
      },
      intermediate: {
        body: [
          'Early magnitudes (such as Richter’s local magnitude ML) were based on the largest wiggle on a particular seismograph. These saturate for very large earthquakes. Moment magnitude Mw is based on the seismic moment, which measures the physical size of the fault slip, so it keeps working for the largest events.',
        ],
      },
      advanced: {
        body: [
          'The seismic moment M₀ = μ·A·D (rigidity × rupture area × average slip) is obtained from long-period waveforms. USGS gives the moment-magnitude relation below with M₀ in dyne-centimetres. Because of the 2/3 factor, one unit of Mw corresponds to a factor 10^1.5 (about 32) in seismic moment.',
        ],
      },
    },
    equations: [
      {
        expr: 'Mw = (2/3)·(log₁₀ M₀ − 16.1)', name: 'Moment magnitude (USGS)',
        variables: [
          { symbol: 'Mw', meaning: 'moment magnitude (dimensionless)' },
          { symbol: 'M₀', meaning: 'scalar seismic moment', unit: 'dyne·cm' },
        ],
        validity: 'As stated by USGS, the constant 16.1 is for M₀ in dyne-cm (1 dyne·cm = 10⁻⁷ N·m).',
      },
      {
        expr: 'M₀ = μ·A·D', name: 'Seismic moment',
        variables: [
          { symbol: 'μ', meaning: 'shear modulus (rigidity) of the rock', unit: 'Pa' },
          { symbol: 'A', meaning: 'rupture area of the fault', unit: 'm²' },
          { symbol: 'D', meaning: 'average slip on the fault', unit: 'm' },
        ],
        validity: 'Point-source (far-field) description of a shear rupture; gives N·m in SI units.',
      },
    ],
    misconceptions: [
      { claim: 'A magnitude 6 is twice as strong as a magnitude 3.', correction: 'The scale is logarithmic: each whole step is about 32 times more seismic moment, so the difference is enormous.' },
      { claim: 'Everyone still uses the Richter scale.', correction: 'Richter’s 1935 local magnitude is historical; agencies now usually report moment magnitude.' },
    ],
    prerequisites: ['earthquakes'],
    related: ['seismic-waves'],
    simulations: [],
    views: [],
    terms: ['seismic-moment', 'seismograph'],
    sources: ['usgs-magnitude-types', 'usgs-science-of-earthquakes'],
  },
  {
    slug: 'volcanoes',
    title: 'Volcanoes',
    aliases: ['volcano', 'volcanism', 'eruption', 'Ring of Fire'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Volcanoes are vents where magma reaches the surface as lava, tephra and gas; most lie at plate boundaries or over hot spots.',
    levels: {
      foundational: {
        body: [
          'A volcano is an opening in the ground where molten rock, broken rock and gas come out. Underground the molten rock is called magma; once it reaches the surface it is lava. Magma rises because it is lighter than the solid rock around it, like a cork rising in water, and because gas inside it pushes it up, like the fizz in a shaken bottle.',
        ],
      },
      intermediate: {
        body: [
          'Many volcanoes ring the Pacific Ocean (the “Ring of Fire”) above subduction zones; others sit on divergent boundaries or over hot spots such as Hawaii and Yellowstone. Eruptions range from fluid lava flows pouring from a vent to explosive blasts of rock shards (tephra) and gas. Stickier, gas-rich magma tends to erupt explosively; runnier magma lets gas escape and flows.',
        ],
        steps: [
          'Rock partially melts at depth (by decompression, added water at subduction zones, or heating).',
          'Buoyant magma rises and collects in a magma chamber.',
          'Dissolved gas comes out of solution as pressure drops, driving magma upward.',
          'Magma erupts as lava flows or is fragmented into tephra.',
        ],
      },
    },
    analogy: { text: 'Opening a shaken fizzy drink: dissolved gas expands as pressure drops and drives the liquid out.', limits: 'Magma is far hotter and can be thousands of times more viscous than a drink, and melting deep underground has no counterpart in the bottle.' },
    misconceptions: [
      { claim: 'Volcanoes are fed by a molten layer under the whole crust.', correction: 'Magma forms locally where rock partially melts; the mantle is mostly solid.' },
    ],
    prerequisites: ['plate-tectonics'],
    related: ['volcanic-hot-spots', 'igneous-rock', 'plate-boundaries'],
    simulations: ['plate-tectonics'],
    views: [DEEPTIME],
    terms: ['magma', 'lava', 'tephra'],
    sources: ['usgs-about-volcanoes'],
  },
  {
    slug: 'volcanic-hot-spots',
    title: 'Volcanic hot spots',
    aliases: ['hot spot', 'hotspot', 'mantle plume', 'Hawaii hot spot', 'Yellowstone hot spot'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Hot spots are areas of long-lived volcanism that are not tied to plate boundaries, such as Hawaii and Yellowstone.',
    levels: {
      foundational: {
        body: [
          'Not every volcano sits at a plate edge. Hawaii, in the middle of the Pacific Plate, and Yellowstone are volcanic “hot spots”: places where unusually hot material comes up from below. Imagine moving a sheet of paper slowly over a candle: a line of scorch marks forms. A plate moving over a hot spot leaves a chain of volcanoes, oldest farthest away.',
        ],
      },
      intermediate: {
        body: [
          'In the Hawaiian chain, active volcanoes are at one end and islands become progressively older, more eroded and lower toward the other, recording the plate’s motion over a relatively fixed source of melt.',
        ],
      },
    },
    analogy: { text: 'Paper moved slowly over a candle flame leaves a line of scorch marks.', limits: 'The candle is truly fixed; hot spots may themselves drift, and the source is rising rock, not a flame.' },
    openQuestions: ['Whether all hot spots are fed by deep mantle plumes, and how stationary they are, is an active research question.'],
    prerequisites: ['volcanoes', 'plate-tectonics'],
    related: ['plate-boundaries'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['hot-spot'],
    sources: ['usgs-about-volcanoes', 'nps-plate-tectonics'],
  },

  // ───────────────────────────── Surface processes ─────────────────────────────
  {
    slug: 'weathering-and-erosion',
    title: 'Weathering, erosion and deposition',
    aliases: ['weathering', 'erosion', 'deposition', 'mechanical weathering', 'chemical weathering'],
    discipline: 'earth',
    taxonomy: ['earth', 'hydrosphere', 'surface-processes'],
    summary: 'Weathering breaks rock down in place, erosion carries the pieces away, and deposition drops them where the carrying agent slows.',
    levels: {
      foundational: {
        body: [
          'Weathering breaks rock into smaller pieces where it sits: water freezing in a crack and prising it open, or rainwater slowly dissolving limestone. Erosion moves the pieces away, carried by rivers, wind, ice or gravity. Deposition is where they are dropped, for example sand settling where a river slows as it enters the sea.',
          'Everyday example: a pavement cracked by tree roots and frost, with grit washed into the gutter.',
        ],
      },
      intermediate: {
        body: [
          'Mechanical (physical) weathering breaks rock without changing its chemistry (frost wedging, root growth, abrasion). Chemical weathering changes the minerals: dissolution, oxidation (rusting of iron-bearing minerals) and the conversion of feldspar to clay. Climate controls which dominates. The ability of water or wind to carry sediment rises with speed, so sediment is sorted as the flow slows: coarse grains drop first, fine mud last.',
        ],
      },
    },
    misconceptions: [
      { claim: 'Weathering and erosion are the same thing.', correction: 'Weathering is breakdown in place; erosion is removal and transport.' },
    ],
    prerequisites: [],
    related: ['rock-cycle', 'sedimentary-rock', 'mountain-building'],
    simulations: [],
    views: [{ label: 'Wind, clouds and water (water cycle)', route: '#/meteorology/motion?tab=water' }],
    terms: ['weathering', 'erosion', 'deposition', 'sediment'],
    sources: ['usgs-faq-sedimentary'],
  },

  // ───────────────────────────── Earth history ─────────────────────────────
  {
    slug: 'fossils',
    title: 'Fossils',
    aliases: ['fossil', 'fossilisation', 'fossilization', 'body fossil', 'trace fossil', 'paleontology', 'palaeontology'],
    discipline: 'earth',
    taxonomy: [...HISTORY, 'fossils'],
    summary: 'Fossils are the preserved remains or traces of ancient organisms; quick burial and hard parts make preservation more likely.',
    levels: {
      foundational: {
        body: [
          'A fossil is evidence of life preserved in a geologic context: all or part of an ancient organism (a shell, bone or leaf), or a trace of what it did (such as a footprint left in wet sand). Most living things never become fossils. The odds improve when remains are buried by sediment soon after death, for example on a lake or sea bottom where gravel, sand and mud settle.',
        ],
      },
      intermediate: {
        body: [
          'There are two main kinds of fossil. Body fossils are parts or all of the body of past animals, plants and microorganisms; trace fossils are evidence of activity, such as footprints, made by an organism while it was alive. Rapid burial prevents decomposition, weathering and scavenging, and hard parts such as shells, bones, teeth and wood are more durable than soft tissue, so they are much more likely to be preserved.',
          'As more sediment piles up, the buried layers become rock, and animal skeletons and plant pieces can become fossils. Because different layers hold different kinds of fossils, fossils help put rocks in time order.',
        ],
      },
      advanced: {
        body: [
          'Fossilisation can happen in several ways: permineralisation and replacement, recrystallisation, molds and casts, impressions and compressions, and preserved remains (dried, frozen, or trapped in amber or natural asphalt). Taphonomy studies what happens to an organism between death and fossil.',
          'The fossil record is rich but incomplete. Fossils are much more likely where sediment was actively building up, so marine and river-floodplain organisms are much more common as fossils than those from mountains or other uplands, and fossils of winged and land insects and of birds (except some water birds) are fairly rare.',
        ],
        steps: [
          'An organism dies or leaves a trace.',
          'Sediment buries it soon after death, protecting it from decomposition, weathering and scavengers.',
          'More sediment accumulates and the buried layers become rock; skeletons and plant pieces can become fossils.',
        ],
      },
    },
    misconceptions: [
      { claim: 'The fossil record is a complete sample of past life.', correction: 'It is incomplete: rapid burial, hard parts and places with active sedimentation make preservation much more likely, so upland life and organisms without hard parts are under-represented.' },
      { claim: 'Fossils are always original bone or shell.', correction: 'Fossilisation processes include permineralisation and replacement, molds and casts, and impressions, and trace fossils preserve only an activity such as a footprint.' },
    ],
    prerequisites: ['sedimentary-rock'],
    related: ['relative-dating', 'geologic-time-scale', 'continental-drift'],
    simulations: [],
    views: [DEEPTIME],
    terms: ['body-fossil', 'trace-fossil'],
    sources: ['nps-how-fossils-form', 'usgs-gip-rocks-layers', 'usgs-gip-fossil-succession', 'usgs-gip-fossils-and-rocks'],
  },
  {
    slug: 'relative-dating',
    title: 'Relative dating and rock layers',
    aliases: ['stratigraphy', 'law of superposition', 'superposition', 'index fossils'],
    discipline: 'earth',
    taxonomy: [...HISTORY, 'geologic-time'],
    summary: 'Relative dating puts rock layers and events in order (older below, younger above) without giving ages in years.',
    levels: {
      foundational: {
        body: [
          'In a pile of laundry that nobody has disturbed, the clothes at the bottom went in first. Sedimentary rock builds up the same way, particle by particle and bed by bed, so in a sequence of layers each bed is older than the one above it. This lets geologists put events in order even when they do not know how many years ago each happened.',
        ],
      },
      intermediate: {
        body: [
          'Main principles of relative dating: superposition (the lowest bed is the oldest and the highest the youngest); original horizontality (sediment is first laid down nearly flat, so folded or steeply tilted layers were moved later by mountain building, faults or plate tectonics); cross-cutting relationships (an intrusion or fault is younger than the rocks it cuts); and fossil succession (the kinds of fossils change through time, so the same kinds of fossils in rocks from different places mean the rocks are the same age).',
        ],
      },
      advanced: {
        body: [
          'Superposition also applies to other surface-deposited materials such as lava flows and volcanic ash beds. An erosional surface is younger than the rocks it erodes. Index fossils, which existed for a short, well-known time, let geologists date rocks closely and match layers between places.',
          'Fossils can also reveal gaps: three microfossil species occur in a South Carolina rock core but only two in Virginia, showing that the record of the early part of the middle Eocene is missing in Virginia. Numeric ages from lava flows and dikes, combined with relative ages from fossils in the surrounding rocks, contribute to the geologic time scale.',
        ],
      },
    },
    history: [
      { text: 'In 1669 Nicolaus Steno made the first clear statement that layered rocks have histories, and recognised superposition and original horizontality.', source: 'nps-geologic-principles-superposition' },
      { text: 'James Hutton showed that the basalt of Salisbury Crag, Edinburgh, had been intruded as hot magma into sedimentary rocks long after they were deposited, an example of cross-cutting relationships.', source: 'nps-geologic-principles-cross-cutting' },
      { text: 'In the late 1700s and early 1800s William Smith, Georges Cuvier and Alexandre Brongniart found that rocks of the same age may contain the same fossils even when far apart.', source: 'usgs-gip-fossils-and-rocks' },
    ],
    misconceptions: [
      { claim: 'The bottom layer is always the oldest, whatever has happened to the rocks.', correction: 'Superposition describes layers as deposited. Layers that are folded or steeply tilted were moved after deposition, so geologists check for such disturbance and use cross-cutting features (faults, intrusions) too.' },
    ],
    prerequisites: ['sedimentary-rock'],
    related: ['fossils', 'geologic-time-scale'],
    simulations: [],
    views: [DEEPTIME],
    terms: ['law-of-superposition'],
    sources: ['nps-geologic-principles-superposition', 'nps-geologic-principles-cross-cutting', 'usgs-gip-rocks-layers', 'usgs-gip-fossil-succession', 'usgs-gip-superposition-cross-cutting', 'usgs-gip-fossils-and-rocks'],
  },
  {
    slug: 'geologic-time-scale',
    title: 'Geologic time and the age of the Earth',
    aliases: ['geologic time scale', 'geological time', 'deep time', 'age of the Earth', 'radiometric dating', 'eons and eras'],
    discipline: 'earth',
    taxonomy: [...HISTORY, 'geologic-time'],
    summary: 'Earth is about 4.54 billion years old; geologists divide that history into eons, eras, periods and epochs, dated by radioactive decay.',
    levels: {
      foundational: {
        body: [
          'Earth is about 4.54 billion years old. To make sense of such a long span, geologists divide it into named chunks (eons, eras, periods, epochs), much as a book is divided into parts, chapters and pages. The boundaries usually mark big changes recorded in rocks, such as mass extinctions.',
        ],
      },
      intermediate: {
        body: [
          'The order of the time scale comes from relative dating of rock layers and fossils. Numbers in years come from radiometric dating: some atoms in minerals decay at a steady, known rate, so the ratio of remaining parent atoms to accumulated daughter atoms works as a clock. The internationally agreed boundary ages are kept by the International Commission on Stratigraphy and revised as measurements improve.',
        ],
      },
      advanced: {
        body: [
          'For a closed mineral that started with no daughter atoms, the age follows from exponential decay (below). Validity: the mineral must not have gained or lost parent or daughter atoms since it formed, and the decay constant must be known; different isotope systems are used for different age ranges, and cross-checking them tests these assumptions.',
        ],
      },
    },
    equations: [
      {
        expr: 't = (1/λ)·ln(1 + D/P)', name: 'Radiometric age',
        variables: [
          { symbol: 't', meaning: 'time since the mineral closed', unit: 's (usually quoted in years)' },
          { symbol: 'λ', meaning: 'decay constant of the parent isotope (ln 2 / half-life)', unit: 's⁻¹' },
          { symbol: 'D', meaning: 'number of radiogenic daughter atoms now present' },
          { symbol: 'P', meaning: 'number of parent atoms now present' },
        ],
        validity: 'Closed system, no initial daughter (or a correction for it), known λ.',
      },
    ],
    misconceptions: [
      { claim: 'Radiometric dates are guesses that could be off by any amount.', correction: 'Decay rates are measured in the laboratory, and independent isotope systems applied to the same rocks agree; stated uncertainties are typically small fractions of the age.' },
    ],
    history: [
      { text: 'Earth’s age is about 4.54 billion years.', source: 'usgs-age-earth' },
    ],
    prerequisites: ['relative-dating'],
    related: ['fossils', 'continental-drift'],
    simulations: ['radioactive-decay'],
    views: [DEEPTIME, { label: 'Ice ages and the orbit', route: '#/meteorology/iceages' }],
    terms: ['law-of-superposition'],
    sources: ['usgs-age-earth', 'ics-chart-2024', 'nps-mass-extinctions'],
  },
];
