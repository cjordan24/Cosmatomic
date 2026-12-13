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
          'The top of the mantle and the crust together form the lithosphere (from the Greek for “stone”), a rigid outer layer that is broken into plates.',
        ],
      },
      intermediate: {
        body: [
          'Layers can be named two ways. By composition: crust, mantle, core. By how the material behaves: a rigid lithosphere (crust plus uppermost mantle), a weaker, slowly flowing asthenosphere beneath it, the rest of the mantle, a liquid outer core and a solid inner core.',
          'The behavioural division matters for plate tectonics: lithospheric plates move over the asthenosphere. Oceanic crust is much thinner than continental crust, and continental rocks are relatively light, which is why it is oceanic plates that sink at subduction zones.',
        ],
      },
      advanced: {
        body: [
          'Nobody has drilled through the crust; the layering is inferred mainly from seismology. Seismic wave speeds change with depth, so wave paths curve; waves can also bounce (reflect), for example off the surface. Shear (S) waves do not pass through the outer core, which is the main reason it is thought to be liquid.',
          'Simplification: real layers vary from place to place; the lithosphere, for example, is thinnest under the oceans.',
        ],
      },
    },
    analogy: { text: 'A boiled egg: shell (crust), white (mantle), yolk (core).', limits: 'The egg shell is not broken into moving plates, and the egg has no liquid layer around a solid centre the way Earth’s outer and inner core do. Proportions are also different.' },
    misconceptions: [
      { claim: 'The mantle is an ocean of molten lava.', correction: 'The mantle is a dense, hot layer of semi-solid rock. It can flow, but only slowly, over long periods of geological time. Magma forms where rock partly melts, for example in a plate sinking beneath another.' },
    ],
    prerequisites: [],
    related: ['plate-tectonics', 'seismic-waves', 'volcanoes'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['lithosphere', 'asthenosphere', 'mantle'],
    sources: ['nps-plate-tectonics', 'usgs-dynamic-inside', 'usgs-interior-earth', 'usgs-dynamic-understanding',
      'usgs-dynamic-unanswered'],
    keywords: ['crust', 'mantle', 'outer core', 'inner core', 'interior'],
  },
  {
    slug: 'minerals-and-rocks',
    title: 'Minerals and rocks',
    aliases: ['rock types', 'what rocks are made of'],
    discipline: 'earth',
    taxonomy: [...STRUCT, 'minerals-rocks'],
    summary: 'A mineral is a naturally occurring inorganic element or compound with an orderly internal structure; a rock is an aggregate of one or more minerals.',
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
          'Rocks are grouped by how they formed; igneous rocks, for example, are split into intrusive and extrusive by where the molten rock solidifies. Igneous rock that cools slowly underground is coarse-grained, while lava that cools quickly at the surface makes fine-grained or glassy rock. Clastic sedimentary rocks are named by grain size, and many metamorphic rocks show foliation, a layering made by aligned flat minerals.',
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
    summary: 'The rock cycle slowly recycles Earth material: rock weathers into sediment, which subduction carries down to feed volcanoes that make new granite.',
    levels: {
      foundational: {
        body: [
          'Rocks are not permanent. Over very long times they are broken down, buried, squeezed, heated, melted and cooled again. These changes form a loop: granite breaks down, its pieces go down subduction zones, and new granite forms.',
          'Ground into sand and buried, it can become sandstone; buried deeper and heated, it can become a different rock; melted, it can cool into a new igneous rock.',
        ],
      },
      intermediate: {
        body: [
          'The cycle has no fixed order: a metamorphic rock can come from igneous, sedimentary or earlier metamorphic rock. The main pathways are melting then crystallisation (to igneous), weathering, erosion, deposition, compaction and cementation (to sedimentary), and heat and pressure without melting (to metamorphic). Uplift brings buried rock back to the surface to be weathered again.',
          'Subduction carries sediment down to feed volcanoes that make granite, which is why the material loops back.',
        ],
        steps: [
          'Molten rock cools and crystallises into igneous rock.',
          'Weathering and erosion break surface rock into sediment, which is transported and deposited.',
          'Burial compacts and cements sediment into sedimentary rock.',
          'Deep burial or plate collisions can apply the heat and pressure that change rock into metamorphic rock.',
          'A metamorphic rock that got hot enough to melt would become an igneous rock.',
        ],
      },
      advanced: {
        body: [
          'Seen through plate tectonics, the cycle is a loop of materials. Weathering of granite by weak carbonic acid leaves quartz sand, clay and rust in the soil, while calcium, sodium and magnesium dissolve and wash away to the sea. Sediment and shells, with some trapped seawater, are carried down subduction zones; the water lowers the melting temperature of the rocks there, and the melt rises to feed arc volcanoes and to make new granite at depth. One trip round this loop takes at least millions of years, and possibly much longer.',
          'Uplift is largely isostatic: thickened crust floats on the denser mantle, so as erosion strips a mountain range, its root rises and rocks that were heated and squeezed deep down reach the surface. The engine is Earth’s internal heat, from radioactive decay and heat left over from the planet’s formation, which keeps the mantle convecting. Once the interior stops convecting, mountain building, erosion, sedimentation and soil formation will cease.',
          'How it is measured: the time scales come from dating rocks. Isotopic clocks use the radioactive decay of a parent isotope into a daughter isotope. Almost all sea floor is younger than 160 million years while continents contain rocks almost 4 billion years old, so the sea floor is consumed before it gets very old. Simplification: this is the general pattern; which minerals survive and how much is removed depend on climate, with hotter, wetter climates removing more.',
        ],
      },
    },
    analogy: { text: 'Recycling: the same material is broken down and remade into new products.', limits: 'Recycling is done on purpose in a fixed order; the rock cycle has no goal or fixed order, and one loop may take hundreds of millions of years.' },
    misconceptions: [
      { claim: 'Rocks always go igneous → sedimentary → metamorphic in that order.', correction: 'There is no fixed order: a metamorphic rock can come from igneous, sedimentary or earlier metamorphic rock. A metamorphic rock can be weathered at the surface, for instance.' },
    ],
    prerequisites: ['minerals-and-rocks'],
    related: ['igneous-rock', 'sedimentary-rock', 'metamorphic-rock', 'weathering-and-erosion', 'plate-tectonics'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['sediment', 'weathering', 'erosion', 'deposition'],
    sources: ['usgs-faq-igneous', 'usgs-faq-sedimentary', 'usgs-faq-metamorphic', 'psu-geosc10-chemical-weathering', 'psu-geosc10-ring-of-fire', 'psu-geosc10-isostasy', 'usgs-dynamic-unanswered'],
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
          'Igneous rock (from the Latin for “fire”) forms when molten rock cools and turns solid. If it cools slowly deep underground it is called intrusive; if it erupts and cools at the surface it is extrusive. Granite is intrusive; basalt, the dark rock of Hawaiian lava flows, is extrusive.',
        ],
      },
      intermediate: {
        body: [
          'Cooling rate controls crystal size. Slow cooling at depth gives crystals time to grow, so intrusive rocks are coarse-grained. Rapid cooling at the surface gives fine grains, and very rapid quenching can give glass (obsidian). Composition, especially silica content, separates darker basaltic rocks from lighter granitic ones.',
        ],
      },
      advanced: {
        body: [
          'Composition is given as weight per cent silica (SiO₂), which ranges from about 45 to 78 in igneous rocks. By convention, mafic rocks have 45–52 %, intermediate 52–66 % and silicic more than 66 %. Low-silica rocks are richer in iron and magnesium; high-silica rocks have more sodium and potassium. Each composition has an intrusive and an extrusive member: gabbro and basalt (mafic), diorite and andesite (intermediate), granite and rhyolite (silicic). Mafic magmas melt at about 1200 °C and have low viscosity. Silicic magmas melt at about 700–900 °C and are highly viscous. Quartz cannot form in a mafic magma.',
          'The setting decides the melt. A small amount of melting of the mantle gives basalt, as at spreading ridges and oceanic hot spots. At subduction zones, basalt melts together with ocean sediment and seawater to give andesite, which has more silica and less iron and magnesium. Wet rock melts at a lower temperature than dry rock. Where a hot spot rises through a continent, as at Yellowstone, the melt picks up silica from continental rock.',
          'How it is measured: plutonic rocks are classified by the proportions of their main minerals: quartz, alkali feldspar and plagioclase. Volcanic rocks cannot be classified by their minerals the way plutonic rocks are, so they are classified by chemical analysis. Large crystals (phenocrysts) in a fine groundmass usually grew in the magma chamber before eruption, so they record crystallisation before the lava was quenched. Simplification: the chart shows only six named rocks; in-between compositions have their own names, such as granodiorite and dacite.',
        ],
      },
    },
    prerequisites: ['minerals-and-rocks'],
    related: ['rock-cycle', 'volcanoes'],
    simulations: [],
    views: [],
    terms: ['magma', 'lava'],
    sources: ['usgs-faq-igneous', 'nps-igneous-rocks', 'psu-geosc10-ring-of-fire', 'psu-geosc10-hot-spot-volcanoes'],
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
          'Sedimentary rock is made from sediment: loose material such as pieces of older rock or once-living organisms, or minerals left behind when water evaporates. Sediment piles up on the Earth\'s surface; if it is buried deeply, it is compacted and cemented into rock. Sandstone is made of sand-sized clasts that are compacted and cemented. Sedimentary rocks can contain fossils, which help show the environment where the sediment was deposited.',
        ],
      },
      intermediate: {
        body: [
          'Three groups are recognised: clastic (pieces of older rocks, named by grain size: conglomerate, sandstone, shale), biologic (e.g. chert and some limestones) and chemical (minerals precipitated from water, e.g. some limestones and evaporites). Layering (bedding) is typical of sedimentary rock, and features such as dune and ripple slopes record which way the current flowed.',
        ],
      },
      advanced: {
        body: [
          'Lithification turns loose sediment into rock. Compaction squeezes the grains together, cement (minerals precipitated from water) fills the pore spaces between grains, and crystallisation binds them. Chemical sedimentary rocks form when water that has dissolved minerals from rock precipitates them again, for example as it evaporates. Evaporites, the rocks left when salty water evaporates, form this way.',
          'How it is read: a sedimentary rock records how its grains travelled. Grain size measures the energy of the transporting current, since clay will not settle out of a swift stream. Angular grains have not travelled far, because transport knocks the corners off. Wind and water sort grains by size, while landslides and glacier ice do not. Composition points to the source: olivine breaks down quickly, so olivine sand means a nearby basaltic source and only a short trip in wet conditions. The slopes of fossil dunes and ripples show which way the current flowed, mud cracks show the sediment dried out and which way was up, and fossils indicate the environment.',
          'Simplification: interpreting these clues assumes that the processes making sediments today also operated in the past (uniformitarianism). The clastic-versus-chemical classification is also imperfect: a limestone made up of sea shells might be called clastic even though a shell is a chemical precipitate.',
        ],
      },
    },
    prerequisites: ['minerals-and-rocks', 'weathering-and-erosion'],
    related: ['rock-cycle', 'fossils', 'relative-dating'],
    simulations: [],
    views: [],
    terms: ['sediment', 'deposition'],
    sources: ['usgs-faq-sedimentary', 'nps-sedimentary-rocks', 'psu-geosc10-sedimentary-classification', 'psu-geosc10-reading-sedimentary-rocks'],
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
          'Metamorphic rock (“changed form”) is rock changed by high temperature and pressure while it stays solid. Common metamorphic rocks include phyllite, schist, gneiss, quartzite and marble.',
        ],
      },
      intermediate: {
        body: [
          'Under new temperature and pressure conditions, minerals change, grow and form new types. Pressure aligns platy or elongated minerals into foliation (slate, schist, gneiss); rocks whose minerals are not platy or elongated stay non-foliated (marble, quartzite). Metamorphism is common where plates collide and mountain roots are buried deep.',
        ],
      },
      advanced: {
        body: [
          'Metamorphism happens because a mineral stable in one environment is not stable in another. The clays in a shale are stable at the surface. Deep inside a mountain range, where it is hotter and pressure is higher, they are not, so new minerals grow without the rock melting. Some or all of the original minerals are replaced atom by atom. Hot, mineral-rich fluids that enter the rock can drive the reactions too. Pressure applied during recrystallisation aligns platy or elongated minerals, giving foliation that shows the direction of squeezing.',
          'There are two broad settings. Regional metamorphism affects an extensive region, for example deep inside a mountain range or where tectonic plates meet. Contact metamorphism is local and mainly thermal: rock next to an intruding body of magma is baked without added pressure.',
          'Rocks metamorphosed far down reach the surface when erosion removes the mountains above and the root rises. Metamorphic rocks are exposed at the bottom of the Grand Canyon. Simplification: “heat and pressure” is shorthand, since fluids also matter, and a rock can be metamorphosed more than once, so already-metamorphosed rock can change again into new types.',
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
    sources: ['usgs-faq-metamorphic', 'nps-metamorphic-rocks', 'psu-geosc10-raising-rockies', 'psu-geosc10-isostasy'],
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
          'The outer shell of the Earth, the lithosphere (the crust plus the top of the mantle), is broken into a dozen or more large and small plates, like the cracked shell of a boiled egg. The plates move very slowly, far too slowly to notice, pulling apart, pushing together or sliding past each other.',
          'Where they meet, the rock is stressed. That is where most earthquakes and volcanoes happen and where mountain ranges rise.',
        ],
      },
      intermediate: {
        body: [
          'Plate tectonics unifies two older ideas: continental drift (continents move) and seafloor spreading (new ocean floor forms at mid-ocean ridges and old floor sinks at trenches). The main kinds of plate boundary are divergent (apart), convergent (together, often with subduction) and transform (sideways); some are broad, poorly defined zones. Volcanic hot spots such as Hawaii and Yellowstone are an extra, mostly within-plate, feature.',
          'The theory explains why landscapes near active boundaries are young and rugged, and why old mountain belts such as the Appalachians sit far from any present boundary: they formed at a boundary that has since moved away.',
        ],
      },
      advanced: {
        body: [
          'Driving forces are discussed in terms of slab pull (the sinking of a cold, dense subducting slab), ridge push (from magma pushed into spreading ridges) and coupling to mantle convection. Plate motion is measured today directly with satellite geodesy (GPS stations on different plates) and over millions of years from the magnetic stripes of ocean floor and the ages of hot-spot island chains.',
          'Simplification: plates are treated as rigid; in reality boundary zones can be broad and deforming.',
        ],
      },
    },
    analogy: { text: 'A cracked eggshell whose pieces slide slowly over the egg white.', limits: 'An eggshell does not create new shell at some cracks and swallow it at others; plates do both. And the mantle under them is hot, semi-solid rock, not a liquid.' },
    misconceptions: [
      { claim: 'Plates float on a layer of liquid magma.', correction: 'The asthenosphere beneath the plates is hot, semi-solid material that can soften and flow slowly over geologic time.' },
      { claim: 'Continents and oceans are the plates.', correction: 'Many plates carry both continents and ocean basins, so plates are not the same as continents and oceans.' },
    ],
    openQuestions: [
      'The relative importance of slab pull, ridge push and mantle convection is still debated.',
    ],
    history: [
      { text: 'The supercontinent Pangaea began to break up about 225–200 million years ago.', source: 'usgs-dynamic-earth' },
    ],
    prerequisites: ['earth-layers'],
    related: ['continental-drift', 'plate-boundaries', 'earthquakes', 'volcanoes', 'mountain-building', 'rock-cycle'],
    simulations: ['plate-tectonics'],
    views: [DEEPTIME],
    terms: ['lithosphere', 'asthenosphere', 'subduction', 'mid-ocean-ridge'],
    sources: ['nps-plate-tectonics', 'usgs-dynamic-earth', 'usgs-dynamic-understanding', 'usgs-dynamic-developing',
      'usgs-dynamic-unanswered', 'usgs-dynamic-hotspots', 'usgs-dynamic-inside', 'usgs-interior-earth'],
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
          'Look at a world map and South America’s east coast seems to fit into Africa’s west coast like jigsaw pieces. That is not a coincidence: the continents were once joined in a single huge landmass called Pangaea, which began breaking up about 225–200 million years ago. The pieces have been drifting apart ever since; the Mid-Atlantic Ridge spreads at about 2.5 cm a year.',
        ],
      },
      intermediate: {
        body: [
          'Evidence for past connections includes matching coastlines, matching geologic structures and fossils on now-separated continents, and glacial deposits in now-arid regions. The idea of drifting continents was initially rejected because no one could say what forces could move such large masses of rock over such distances.',
        ],
      },
      advanced: {
        body: [
          'Wegener proposed continental drift in 1912. His evidence included matching fossils and rock structures on opposite sides of the Atlantic, coal from tropical plants in Antarctica, and glacial deposits in now-arid southern Africa. Fitting the continents back together also joins glacial scratches that run from Africa into the Atlantic and out again onto South America. His proposed mechanism failed: Harold Jeffreys argued, correctly, that continents could not plough through solid ocean floor without breaking up.',
          'New evidence from the ocean floor later revived interest in Wegener\'s theory. Basalt contains magnetite, whose grains lock in the polarity of Earth’s magnetic field as the rock cools. Magnetometer surveys in the 1950s found stripes of normal and reversed polarity laid out symmetrically on both sides of mid-ocean ridges. This is explained by seafloor spreading: new crust forms at the ridge crest and moves away, so rocks get progressively older with distance from the ridge. Drill cores collected by the Glomar Challenger from 1968 and dated by fossils and isotopes confirmed it. Continents do not plough through the sea floor; they ride on plates whose oceanic parts are made at ridges and consumed at trenches.',
          'How drift is measured: past rates come from the widths of magnetic stripes, using the known durations of field reversals, and from the offset of matching rock formations across a boundary. Present motion is measured directly by space geodesy (VLBI, satellite laser ranging and especially GPS). Rates averaged over a few years agree well with rates averaged over millions of years. The oldest Atlantic sea floor is about 150 million years old, so the modern Atlantic began spreading at about that time.',
        ],
      },
    },
    history: [
      { text: 'Pangaea began to break up about 225–200 million years ago.', source: 'usgs-dynamic-earth' },
    ],
    misconceptions: [
      { claim: 'Continents plough through the ocean floor like ships.', correction: 'Continents do not plow through the ocean floor; a large mass of solid rock could not do so without breaking up.' },
    ],
    prerequisites: [],
    related: ['plate-tectonics', 'fossils'],
    simulations: ['plate-tectonics'],
    views: [DEEPTIME],
    terms: ['pangaea'],
    sources: ['usgs-dynamic-earth', 'usgs-dynamic-developing', 'usgs-dynamic-understanding', 'psu-geosc10-obduction'],
  },
  {
    slug: 'plate-boundaries',
    title: 'Plate boundaries',
    aliases: ['divergent boundary', 'convergent boundary', 'transform boundary', 'transform fault', 'subduction zone', 'rift'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'plate-motion'],
    summary: 'Plates meet at divergent (pulling apart), convergent (moving toward each other) and transform (sliding past) boundaries, plus broad plate boundary zones.',
    levels: {
      foundational: {
        body: [
          'Most plate movement happens along narrow zones between plates, which meet in three main ways. They can pull apart (divergent), letting hot rock rise and make new crust, as along the middle of the Atlantic Ocean. They can push together (convergent), where one plate may dive under another or the edges crumple into mountains. Or they can grind sideways past each other (transform), like California’s San Andreas Fault.',
        ],
      },
      intermediate: {
        body: [
          'Divergent: rifts on land and spreading ridges at sea, where magma rises and sometimes erupts to form volcanoes. Convergent: where oceanic lithosphere meets another plate, the denser one subducts, forming a deep trench, a line of volcanoes and earthquakes down to great depth; where two continents meet, neither subducts easily and a mountain belt forms. Transform: lithosphere is neither created nor destroyed; mainly shallow earthquakes.',
        ],
        steps: [
          'Divergent → new lithosphere forms (ridges, rift valleys).',
          'Convergent, ocean–ocean or ocean–continent → subduction, trench, volcanic arc.',
          'Convergent, continent–continent → collision mountains.',
          'Transform: plates slide past each other, producing earthquakes without mountain ranges.',
        ],
      },
      advanced: {
        body: [
          'Divergent: spreading rates vary widely. The Mid-Atlantic Ridge averages about 2.5 cm per year. The Arctic Ridge is slowest, at less than 2.5 cm per year, and the East Pacific Rise near Easter Island is fastest, at more than 15 cm per year. Convergent: the outcome depends on the lithosphere involved. Continental rock is too light to subduct, so when two continents collide the crust buckles and is pushed upward or sideways. Water carried down with the slab lowers the melting temperature of the deep rocks, and the melt feeds the volcanic arc. Transform: these faults usually link two segments of spreading ridge, or less commonly trenches. Most lie on the ocean floor; the San Andreas is one of the few on land, with the Pacific Plate moving past the North American Plate at an average of about 5 cm per year for 10 million years.',
          'How boundaries are mapped: global seismograph networks show earthquakes concentrated along ridges and trenches. Beneath trenches, earthquakes lie along zones inclined about 40–60° that reach several hundred kilometres deep (Wadati-Benioff zones), tracing the descending slab. Seismic waves also travel faster through the cold slab than through the hotter mantle around it, so wave travel times reveal slabs at depth. Present-day relative motion across a boundary is measured with GPS.',
          'Simplification: the three types are idealisations. Motion can be oblique. A bend in a transform fault produces local squeezing (the mountains north of Los Angeles) or stretching (the Salton Sea basin), depending on its direction. In some regions, such as the Mediterranean–Alpine belt, deformation is spread over a broad plate-boundary zone containing small microplates rather than a single line.',
        ],
      },
    },
    prerequisites: ['plate-tectonics'],
    related: ['earthquakes', 'volcanoes', 'mountain-building', 'volcanic-hot-spots'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['subduction', 'mid-ocean-ridge', 'fault'],
    sources: ['nps-plate-tectonics', 'usgs-dynamic-understanding', 'usgs-dynamic-developing', 'psu-geosc10-ring-of-fire', 'psu-geosc10-structural-styles'],
  },
  {
    slug: 'mountain-building',
    title: 'Mountain building',
    aliases: ['orogeny', 'orogenesis', 'how mountains form'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'mountain-building'],
    summary: 'Ranges form at plate boundaries: pull-apart margins build fault-block ranges, subduction builds volcanic arcs, collisions build folded, thrust-faulted ranges.',
    levels: {
      foundational: {
        body: [
          'Push a tablecloth across a table and it wrinkles into folds. Where plates push together, the crust is crunched from long and thin to short and thick, and the range floats on the mantle. At the same time rivers and glaciers erode the mountains.',
        ],
      },
      intermediate: {
        body: [
          'Collisions shorten and thicken the crust by folding and by thrust faults that stack slices of rock on top of each other. Thickened crust also has a deep root and is buoyed up by the mantle beneath. Volcanic arcs above subduction zones build mountains by eruption instead. Old ranges such as the Appalachians have been deeply eroded, yet are still high because they still have a root.',
        ],
      },
      advanced: {
        body: [
          'Collision pushes rocks together, producing squeeze-together folds and faults. It folds the layers, and it moves slices along thrust faults that put older rock on top of younger rock. In the Great Smoky Mountains, older rocks were shoved as much as 110 km over younger ones. In the field, thrusts show up as older-over-younger layering and as fault surfaces scratched by the slip, and where squeezing is still active, thrust faulting has been observed during earthquakes. Continental rocks are too light to subduct, so when two continents meet the crust buckles and is pushed upward or sideways. India hit Asia about 50 million years ago, and most of the growth of the Himalaya and the Tibetan Plateau has occurred in the past 10 million years.',
          'Isostasy: a range floats on the denser mantle like an iceberg in water. Because the density contrast between crust and mantle is larger than between ice and water, only about 1/7 of the thickened crust stands above the surroundings, and about 6/7 forms a deep root. When erosion removes the top, the root rises and the peaks are partly restored, so wiping a range out takes erosion of roughly seven times its height. That is why old ranges such as the Appalachians still stand high, and why rocks once heated and squeezed deep in the root are now exposed. The rebound takes thousands of years because the mantle flows slowly.',
          'Mountain types match boundary types. Fault-block ranges form at pull-apart margins over hot, upwelling mantle. Volcanic-arc ranges form over subducting slabs, smaller ranges are built from sediment scraped off the down-going slab, and folded and thrust-faulted ranges form in collisions. Simplification: the 6/7 to 1/7 split is a simple estimate, and some ranges, such as the Rockies, are not the direct result of obduction. The Front Range of the Rockies lies almost 1,600 km from the coast; the most likely explanation is a subducted slab that sank unusually slowly for a while and rumpled the overlying plate.',
        ],
      },
    },
    analogy: { text: 'A rug pushed against a wall wrinkles into folds.', limits: 'A rug is not eroded while it folds and has no buoyant root; real mountains rise and wear away at the same time over millions of years.' },
    prerequisites: ['plate-boundaries'],
    related: ['metamorphic-rock', 'weathering-and-erosion', 'volcanoes'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['fault'],
    sources: ['nps-plate-tectonics', 'psu-geosc10-obduction', 'psu-geosc10-isostasy', 'psu-geosc10-structural-styles', 'psu-geosc10-raising-rockies', 'usgs-dynamic-understanding'],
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
          'The point underground where the earthquake starts is the hypocenter; the point on the surface directly above it is the epicenter. Most earthquakes happen on faults at plate boundaries, where plate edges catch and then release. Energy radiates as seismic waves, which seismographs record.',
          'Magnitude measures the size of the earthquake itself (one value per quake). Intensity measures the shaking at a particular place and differs from place to place.',
        ],
        steps: [
          'Plate motion loads stress onto a locked fault.',
          'The rock on either side stays stuck while the rest of the block keeps moving, and the energy is stored up.',
          'Stress exceeds the friction: the fault slips suddenly.',
          'The stored energy radiates outward as seismic waves.',
        ],
      },
      advanced: {
        body: [
          'Locations come from the arrival times of P and S waves at several stations.',
          'P waves are faster than S waves, so the time gap between them at a seismograph tells how far away the earthquake was, but not in which direction.',
          'Distances from three seismographs are drawn as circles on a map, and the point where the three circles meet is the epicenter.',
        ],
      },
    },
    analogy: { text: 'Snapping your fingers: force builds while friction holds, then a sudden slip.', limits: 'A finger snap is a single event; a fault\'s main earthquake is always followed by smaller aftershocks.' },
    misconceptions: [
      { claim: 'Magnitude and shaking strength are the same thing.', correction: 'An earthquake has one magnitude, but the shaking intensity depends on where you are.' },
      { claim: 'The ground opens up and swallows things.', correction: 'Shallow cracks can form in landslides and other ground failures, but faults do not open up during an earthquake.' },
    ],
    openQuestions: ['Scientists cannot predict when a particular fault will slip: they know there will be another earthquake on it sometime, but have no way of telling when.'],
    prerequisites: ['plate-tectonics'],
    related: ['seismic-waves', 'earthquake-magnitude', 'plate-boundaries'],
    simulations: [],
    views: [],
    terms: ['fault', 'hypocenter', 'epicenter', 'seismograph'],
    sources: ['usgs-science-of-earthquakes', 'usgs-faq-ground-open'],
  },
  {
    slug: 'seismic-waves',
    title: 'Seismic waves',
    aliases: ['P waves', 'S waves', 'surface waves', 'primary wave', 'secondary wave'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Earthquake energy travels as body waves (fast compressional P and slower shear S waves) and slower surface waves, which cause most of the shaking people feel.',
    levels: {
      foundational: {
        body: [
          'When a fault slips, energy spreads through the Earth as waves, like ripples from a stone dropped in a pond. The fastest waves (P waves) push and pull the rock in the direction they travel, the way sound waves squeeze and stretch air. Slower S waves shake the rock side to side. Waves along the surface arrive last, and one kind, the Rayleigh wave, causes most of the shaking people feel.',
        ],
      },
      intermediate: {
        body: [
          'P (primary) waves are compressional and travel through solid rock and through liquids. S (secondary) waves are shear waves and cannot travel through liquids. Because P waves arrive first, the delay between P and S arrivals at a station grows with distance, which lets seismologists estimate how far away an earthquake was; three stations locate it.',
        ],
      },
      advanced: {
        body: [
          'Body-wave speeds depend on the kind of rock they pass through, so travel times sample Earth’s interior. The S-wave shadow beyond a certain distance from an earthquake indicates a liquid outer core; refraction of P waves produces a P-wave shadow zone too. Simplification: a uniform-speed model is often used for teaching the S–P distance method, but real speeds change with depth, curving ray paths.',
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
    sources: ['usgs-science-of-earthquakes', 'mtu-upseis-body-waves', 'mtu-upseis-surface-waves', 'iris-shadow-zone',
      'usgs-interior-earth'],
  },
  {
    slug: 'earthquake-magnitude',
    title: 'Earthquake magnitude',
    aliases: ['Richter scale', 'moment magnitude', 'Mw', 'seismic moment', 'magnitude scale'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Magnitude is a logarithmic measure of an earthquake’s size; the moment magnitude Mw, based on seismic moment, works for all sizes, including the largest quakes.',
    levels: {
      foundational: {
        body: [
          'Magnitude is a single number for how big an earthquake was. The scale is logarithmic: each whole step up means ten times the wave amplitude on a seismogram, not just a little more. The original scale was defined by Richter and Gutenberg in 1935; today it is used mainly for small local quakes, and moment magnitude for the rest.',
        ],
      },
      intermediate: {
        body: [
          'Early magnitudes (such as Richter’s local magnitude ML) were based on the largest wiggle on a particular seismograph. These saturate for very large earthquakes. Moment magnitude Mw is based on the seismic moment, which measures the physical size of the fault slip, so it keeps working for the largest events.',
        ],
      },
      advanced: {
        body: [
          'The seismic moment M₀ = μ·A·D (rigidity × rupture area × average slip) is obtained from long-period waveforms. USGS gives the moment-magnitude relation below with M₀ in dyne-centimetres. Each whole unit of magnitude corresponds to about 32 times more energy released.',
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
        validity: 'As stated by USGS, the constant 16.1 is for M₀ in dyne-cm; with M₀ in N·m the constant is 9.1.',
      },
      {
        expr: 'M₀ = μ·A·D', name: 'Seismic moment',
        variables: [
          { symbol: 'μ', meaning: 'shear modulus (rigidity) of the rock', unit: 'Pa' },
          { symbol: 'A', meaning: 'rupture area of the fault', unit: 'm²' },
          { symbol: 'D', meaning: 'average slip on the fault', unit: 'm' },
        ],
        validity: 'In metric units the seismic moment is in N·m.',
      },
    ],
    misconceptions: [
      { claim: 'A magnitude 6 is twice as strong as a magnitude 3.', correction: 'The scale is logarithmic: each whole step is about 32 times more energy released, so the difference is enormous.' },
      { claim: 'Everyone still uses the Richter scale.', correction: 'Richter’s 1935 local magnitude is now used mainly for small local quakes; for others, moment magnitude is the more accurate measure.' },
    ],
    prerequisites: ['earthquakes'],
    related: ['seismic-waves'],
    simulations: [],
    views: [],
    terms: ['seismic-moment', 'seismograph'],
    sources: ['usgs-magnitude-types', 'usgs-science-of-earthquakes', 'usgs-magnitude-energy-intensity',
      'usgs-glossary-earthquake', 'usgs-seismogenic-zone-moment'],
  },
  {
    slug: 'volcanoes',
    title: 'Volcanoes',
    aliases: ['volcano', 'volcanism', 'eruption', 'Ring of Fire'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Volcanoes are vents where lava, tephra and steam erupt onto the surface; many lie around the Pacific \'Ring of Fire\' and others over hot spots.',
    levels: {
      foundational: {
        body: [
          'A volcano is an opening, or vent, where lava, tephra (small rocks) and steam erupt onto the Earth\'s surface. Underground the molten rock is called magma; once it reaches the surface it is lava. Magma rises because it is lighter than the solid rock around it, like a cork rising in water, and because gas inside it pushes it up, like the fizz in a shaken bottle.',
        ],
      },
      intermediate: {
        body: [
          'Many volcanoes ring the Pacific Ocean (the “Ring of Fire”) above subduction zones; others sit on divergent boundaries or over hot spots such as Hawaii and Yellowstone. Eruptions range from fluid lava flows pouring from a vent to explosive blasts of rock shards (tephra) and gas. Stickier, gas-rich magma tends to erupt explosively; runnier magma lets gas escape and flows.',
        ],
        steps: [
          'Rock partially melts at depth, for example where water from sinking wet sediment promotes melting at subduction zones.',
          'Buoyant magma rises toward linked storage areas of molten or partially molten rock beneath the volcano.',
          'Dissolved gas comes out of solution as pressure drops, driving magma upward.',
          'Magma erupts as lava flows or is fragmented into tephra.',
        ],
      },
      advanced: {
        body: [
          'The type of volcano depends on many factors; the most important are probably the composition of the melt and its volatile content. In a silicate melt, silicon–oxygen tetrahedra link up (polymerise) into chains and clumps that make the melt flow poorly. High temperature, plenty of iron and magnesium, and dissolved volatiles all hinder that linking. Hot, iron- and magnesium-rich basalt therefore flows easily and erupts quietly, building gently sloping shield volcanoes or flood basalts. Water, carbon dioxide and other volatiles stay dissolved only under high pressure and bubble out as magma nears the surface. Silica-rich magmas usually carry many volatiles. Once degassed, they are so viscous that they can form a dome that plugs the vent; gas from below then builds pressure until the plug fails and the foaming magma blasts out as ash made of glass shards from broken bubble walls. The andesitic stratovolcanoes of the Ring of Fire alternate thick lava flows with layers of this fragmented debris.',
          'How volcanoes are monitored: volcanoes usually give signals before erupting. The ground swells as magma rises, there are earthquakes and harmonic tremor, small eruptions occur, and gas emissions increase, then may stop if the system becomes plugged. Monitoring therefore combines seismographs, repeated surveys of reflectors on the volcano, satellite measurements of ground deformation, and gas sampling. The 1991 eruption of Pinatubo was forecast accurately enough for a timely evacuation. Dating past deposits gives recurrence intervals for hazard maps.',
          'Simplification: the type of volcano depends on many factors, including melt temperature, composition and supply rate; composition and volatile content are probably the most important. Eruption sizes are skewed: an eruption ten times as large as the 1980 Mount St. Helens eruption is perhaps five times rarer, not ten times, so a few large eruptions do most of the work. There are about 1,350 potentially active volcanoes worldwide, not counting those under the oceans.',
        ],
      },
    },
    analogy: { text: 'Opening a shaken fizzy drink: dissolved gas expands as pressure drops and drives the liquid out.', limits: 'Magma is far more viscous than a drink (basalt magma 10³–10⁵ poise against water\'s 10⁻²), and melting deep underground has no counterpart in the bottle.' },
    misconceptions: [
      { claim: 'Volcanoes are fed by a molten layer under the whole crust.', correction: 'The mantle is not liquid magma: it is mostly solid rock, though it can slowly creep.' },
    ],
    prerequisites: ['plate-tectonics'],
    related: ['volcanic-hot-spots', 'igneous-rock', 'plate-boundaries'],
    simulations: ['plate-tectonics'],
    views: [DEEPTIME],
    terms: ['magma', 'lava', 'tephra'],
    sources: ['usgs-about-volcanoes', 'psu-geosc10-hot-spot-volcanoes', 'psu-geosc10-predicting-eruptions', 'nps-igneous-rocks', 'uri-volcano-magma-viscosity', 'eos-faq-mantle-not-liquid'],
  },
  {
    slug: 'volcanic-hot-spots',
    title: 'Volcanic hot spots',
    aliases: ['hot spot', 'hotspot', 'mantle plume', 'Hawaii hot spot', 'Yellowstone hot spot'],
    discipline: 'earth',
    taxonomy: [...TECTONIC, 'earthquakes-volcanoes'],
    summary: 'Hot spots are long-lived volcanic sources, such as Hawaii and Yellowstone; most lie under plate interiors, but some are near spreading plate boundaries.',
    levels: {
      foundational: {
        body: [
          'Not every volcano sits at a plate edge. Hawaii, in the middle of the Pacific Plate, and Yellowstone are volcanic “hot spots”: places where unusually hot material comes up from below. Imagine moving a sheet of paper slowly over a candle: a line of scorch marks forms. A plate moving over a hot spot leaves a chain of volcanoes, oldest farthest away.',
        ],
      },
      intermediate: {
        body: [
          'In the Hawaiian chain, volcanoes get progressively older and more eroded the farther they travel beyond the hotspot; new volcanic rock is still forming on the Big Island, over the hotspot.',
        ],
      },
      advanced: {
        body: [
          'J. Tuzo Wilson proposed the hotspot idea in 1963 to explain long-lived volcanism far from plate boundaries; Hawaii is more than 3,200 km from the nearest one. In his model, a long-lasting, exceptionally hot region beneath the plate partly melts the rock above it. Buoyant magma erupts to build a seamount and then an island, and plate motion carries each volcano off the source, which then feeds a new one. The model predicts an age progression, and it is observed. The oldest volcanic rocks on Kauai are about 5.5 million years old and deeply eroded, while the oldest exposed rocks on the Big Island are less than 0.7 million years old.',
          'In the plume picture, large hot spots rise from near the base of the mantle. A new plume’s head spreads out as it pushes upward and can erupt flood basalts over huge areas; much of central and eastern Washington and Oregon is buried by flood basalts attributed to the head of the Yellowstone hot spot. A narrower stem can then supply melt for millions of years. Ocean hot spots normally erupt basalt, but where one rises under a continent the melt can pick up silica. Yellowstone has produced three gigantic caldera-forming eruptions in the past two million years, the latest about 600,000 years ago, and parts of the area still rise and fall by as much as 1 cm a year.',
          'How it is measured and its limits: more than a hundred hot spots have been active in the past 10 million years, most under plate interiors and some near spreading ridges (Iceland, the Azores, the Galápagos). Rock ages that increase steadily along a chain record the plate travelling over the hot spot; the Hawaiian islands get younger from northwest to southeast. Validity: the deep, fixed plume is a model. The USGS authors note that newer studies suggest hot spots may be neither deep nor fixed in position over geologic time.',
        ],
      },
    },
    analogy: { text: 'Paper moved slowly over a candle flame leaves a line of scorch marks.', limits: 'A candle is truly fixed, but hot spots may not be fixed in position over geologic time.' },
    openQuestions: ['Whether hot spots are deep, fixed plumes is still debated: vigorous scientific debate has ensued about volcanism at hot spots.'],
    prerequisites: ['volcanoes', 'plate-tectonics'],
    related: ['plate-boundaries'],
    simulations: ['plate-tectonics'],
    views: [],
    terms: ['hot-spot'],
    sources: ['usgs-about-volcanoes', 'nps-plate-tectonics', 'usgs-dynamic-hotspots', 'psu-geosc10-hot-spot-volcanoes'],
  },

  // ───────────────────────────── Surface processes ─────────────────────────────
  {
    slug: 'weathering-and-erosion',
    title: 'Weathering, erosion and deposition',
    aliases: ['weathering', 'erosion', 'deposition', 'mechanical weathering', 'chemical weathering'],
    discipline: 'earth',
    taxonomy: ['earth', 'hydrosphere', 'surface-processes'],
    summary: 'Weathering loosens pieces of rock, which are then transported to a basin where sediment is trapped.',
    levels: {
      foundational: {
        body: [
          'Weathering turns big pieces into little ones by cracking them; ice growing in cracks is probably the most important way. Pieces of rock can be carried away by streams, wind or glaciers. The pieces are eventually carried to the oceans and deposited as sediment on the seafloor.',
          'Everyday example: tree roots breaking pavement.',
        ],
      },
      intermediate: {
        body: [
          'Mechanical weathering cracks rock into smaller pieces; things growing in cracks include tree roots, minerals and especially ice. Chemical weathering changes the minerals: iron rusts, aluminum, potassium and silica rearrange into clays, and calcium, sodium and magnesium dissolve. Wind and water sort sediments by size, and tiny clay particles will not settle out of a swift mountain stream.',
        ],
      },
      advanced: {
        body: [
          'Chemical weathering is driven mainly by weak acids. Rain dissolves carbon dioxide from the air to form carbonic acid, and soil water picks up more CO₂ and organic acids from decaying material. Granite shows the general pattern. Iron-bearing minerals rust. Aluminium, potassium and silica from the feldspars and dark minerals recombine as water-bearing clays. Calcium, sodium and magnesium dissolve and wash away to the sea. Quartz remains largely unchanged as sand. The rust, clay and sand left behind, with organic matter, become soil. Climate sets how far this goes: hotter, wetter climates remove more, while dryland soils can keep calcium and magnesium or become salty.',
          'Mechanical weathering needs cracks. These are made or widened by mountain-building stresses and earthquakes, by expansion as erosion removes the weight of overlying rock, by heating and cooling (for example in forest fires), and by things growing in cracks: roots, minerals and especially ice. Salt crystals can do the same. The mineral thenardite (Na₂SO₄) takes up water to become the much bulkier mirabilite (Na₂SO₄·10H₂O) when humidity rises, wedging cracks open again with each wet season.',
          'How it is read from sediment: grain size reflects the energy of the transporting current. Rounding increases with transport distance. Wind and water sort grains by size, but landslides and glaciers do not. Easily weathered minerals such as olivine survive only short transport in wet conditions. Simplification: this is a general description; the result depends on the minerals present and on how warm, wet and acidic conditions are. If erosion removes soil faster than weathering makes it, the soil thins.',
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
    sources: ['usgs-faq-sedimentary', 'psu-geosc10-chemical-weathering', 'psu-geosc10-mechanical-weathering', 'psu-geosc10-reading-sedimentary-rocks'],
  },

  // ───────────────────────────── Earth history ─────────────────────────────
  {
    slug: 'fossils',
    title: 'Fossils',
    aliases: ['fossil', 'fossilisation', 'fossilization', 'body fossil', 'trace fossil', 'paleontology', 'palaeontology'],
    discipline: 'earth',
    taxonomy: [...HISTORY, 'fossils'],
    summary: 'Fossils are evidence of life preserved in a geologic context; rapid burial and hard parts greatly raise the odds of preservation.',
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
    summary: 'Relative dating puts rock layers in order: each bed is older than the one above it and younger than the one below it.',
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
          'Earth is about 4.54 billion years old. To make sense of such a long span, geologists divide it into named chunks (eons, eras, periods, epochs), much as we divide a calendar year into months, weeks and days. The boundaries usually mark big changes recorded in rocks, such as mass extinctions.',
        ],
      },
      intermediate: {
        body: [
          'The order of the time scale comes from relative dating of rock layers and fossils. Numbers in years come from radiometric dating: some atoms in minerals decay at a steady, known rate, so the ratio of remaining parent atoms to accumulated daughter atoms works as a clock. The formal divisions are set by international committees, including the International Commission on Stratigraphy, and are refined as dating improves.',
        ],
      },
      advanced: {
        body: [
          'For a closed mineral that started with no daughter atoms, the age follows from exponential decay (below). Validity: an age dates the last time the rock was melted or strongly disturbed; where feasible, two or more methods are used on the same rock to confirm the result.',
        ],
      },
    },
    equations: [
      {
        expr: 't = (1/λ)·ln(1 + D/P)', name: 'Radiometric age',
        variables: [
          { symbol: 't', meaning: 'age of the rock or mineral specimen', unit: 'usually quoted in years' },
          { symbol: 'λ', meaning: 'decay constant of the parent isotope (ln 2 / half-life)', unit: 's⁻¹' },
          { symbol: 'D', meaning: 'number of radiogenic daughter atoms now present' },
          { symbol: 'P', meaning: 'number of parent atoms now present' },
        ],
        validity: 'Assumes the parent atoms at the start equal P + D (no initial daughter), and a known λ.',
      },
    ],
    misconceptions: [
      { claim: 'Radiometric dates are guesses that could be off by any amount.', correction: 'Ancient rocks dated by several independent methods give consistent results, so their ages are considered correct to within a few percent.' },
    ],
    history: [
      { text: 'Earth’s age is about 4.54 billion years.', source: 'usgs-age-earth' },
    ],
    prerequisites: ['relative-dating'],
    related: ['fossils', 'continental-drift'],
    simulations: ['radioactive-decay'],
    views: [DEEPTIME, { label: 'Ice ages and the orbit', route: '#/meteorology/iceages' }],
    terms: ['law-of-superposition'],
    sources: ['usgs-age-earth', 'ics-chart-2024', 'nps-mass-extinctions', 'nps-geologic-time-scale',
      'usgs-geologic-age-radioactive-decay', 'usgs-geotime-radiometric', 'ucl-vermeesch-geochronology-ch2',
      'nps-radiometric-age-dating'],
  },
];
