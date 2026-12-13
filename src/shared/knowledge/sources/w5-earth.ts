import type { Source } from '@/shared/sources/sources';

/**
 * Wave 5 sources (w5-earth). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W5 commit.
 */
const V = '2026-12-13';
const US_GOV = 'U.S. government work (public domain)';
const TDE = 'U.S. Geological Survey. This Dynamic Earth: the Story of Plate Tectonics (online edition, pubs.usgs.gov/gip/dynamic; page modified 11 July 2025)';
const PSU = 'Alley, R. B. and Anandakrishnan, S. GEOSC 10: Tour the National Parks (Geology of the National Parks). John A. Dutton Institute, College of Earth and Mineral Sciences, Pennsylvania State University';
const PSU_INST = 'College of Earth and Mineral Sciences, Pennsylvania State University (John A. Dutton Institute)';
const PSU_LIC = 'CC BY-NC-SA 4.0 (stated on the page)';
const PSU_BIO = 'The course footer states: “Course materials prepared by Richard Alley and Sridhar Anandakrishnan, College of Earth and Mineral Sciences, Penn State.”';
const psu = (node: string) => `https://courses.ems.psu.edu/geosc10/node/${node}`;

export const SOURCES: (Source & { verifiedOn: string })[] = [
  // ── USGS, This Dynamic Earth (pubs.usgs.gov/robots.txt disallows only /archive/) ──
  {
    id: 'usgs-dynamic-developing', kind: 'report', verifiedOn: V,
    citation: `${TDE}: Developing the theory.`,
    title: 'This Dynamic Earth: Developing the theory', authors: 'U.S. Geological Survey', year: 2025, institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/dynamic/developing.html', license: US_GOV, authorBio: null,
    usedFor: ['magnetite in basalt locks in the polarity of Earth’s field as magma cools; normal and reversed polarity; symmetric magnetic striping either side of mid-ocean ridges; seafloor spreading (1961 onward): rocks youngest at the ridge crest and progressively older away from it; Glomar Challenger cores (1968) dated by paleontologic and isotopic methods confirmed spreading; Hess: crust consumed at trenches so Earth does not grow; earthquake zones along trenches inclined 40–60° and extending several hundred km (Wadati-Benioff zones); WWSSN in the 1960s mapped earthquake zones precisely'],
  },
  {
    id: 'usgs-dynamic-understanding', kind: 'report', verifiedOn: V,
    citation: `${TDE}: Understanding plate motions.`,
    title: 'This Dynamic Earth: Understanding plate motions', authors: 'U.S. Geological Survey', year: 2025, institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/dynamic/understanding.html', license: US_GOV, authorBio: null,
    usedFor: ['four boundary types including broad plate-boundary zones (Mediterranean-Alpine region, microplates); Mid-Atlantic Ridge spreading about 2.5 cm/yr; Arctic Ridge slowest (< 2.5 cm/yr), East Pacific Rise near Easter Island fastest (> 15 cm/yr); type of convergence depends on the lithosphere involved; continental rocks too light to subduct; India–Asia collision 50 million years ago, most Himalayan growth in the past 10 million years; transform faults (J. Tuzo Wilson) connect spreading centres or trenches, mostly on the ocean floor, shallow earthquakes; San Andreas about 5 cm/yr for 10 million years; past rates from magnetic striping and from offsets of mapped rock formations; present motion by space geodesy (VLBI, SLR, GPS), GPS most useful; geodetic rates averaged over years compare well with rates averaged over millions of years; 1994 Bolivia earthquake at 636 km depth'],
  },
  {
    id: 'usgs-dynamic-hotspots', kind: 'report', verifiedOn: V,
    citation: `${TDE}: Hotspots.`,
    title: 'This Dynamic Earth: Hotspots', authors: 'U.S. Geological Survey', year: 2025, institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/dynamic/hotspots.html', license: US_GOV, authorBio: null,
    usedFor: ['Hawaii more than 3,200 km from the nearest plate boundary; Wilson’s 1963 hotspot hypothesis: plate moving over a deep, stationary hotspot; oldest rocks on Kauai about 5.5 million years old, on the Big Island less than 0.7 million years; more than a hundred hotspots active in the past 10 million years, most under plate interiors, some near spreading ridges (Iceland, Azores, Galapagos); Yellowstone: three giant eruptions in the past two million years, the latest about 600,000 years ago; ground rises and falls by as much as 1 cm a year; authors’ note: newer studies suggest hotspots are neither deep nor fixed, as assumed in the popular plume model'],
  },
  {
    id: 'usgs-dynamic-unanswered', kind: 'report', verifiedOn: V,
    citation: `${TDE}: Some unanswered questions.`,
    title: 'This Dynamic Earth: Some unanswered questions', authors: 'U.S. Geological Survey', year: 2025, institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/dynamic/unanswered.html', license: US_GOV, authorBio: null,
    usedFor: ['mantle below the plates flows slowly over long times; convection needs heat, which comes from radioactive decay (uranium, thorium, potassium; the basis of isotopic clocks used to date rocks) and residual heat from Earth’s formation; ridge push and slab pull; slab pull now considered the main driving force; no mechanism explains all facets of plate motion; when Earth’s interior stops convecting, mountain building, erosion, sedimentation and soil formation will cease'],
  },
  // ── U.S. National Park Service rock pages (nps.gov/robots.txt disallows /ns/, /search/, loader.cfm only) ──
  {
    id: 'nps-igneous-rocks', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service. Igneous Rocks (last updated 8 November 2023).',
    title: 'Igneous Rocks', authors: 'U.S. National Park Service', year: 2023, institution: 'U.S. National Park Service',
    url: 'https://www.nps.gov/subjects/geology/igneous.htm', license: US_GOV, authorBio: null,
    usedFor: ['composition expressed as weight % silica, about 45 to 78; mafic 45–52, intermediate 52–66, silicic > 66 wt% SiO2; low-silica rocks richer in Fe and Mg, high-silica richer in Na and K; mafic magmas high melting temperature (about 1200 °C) and low viscosity, silicic about 700–900 °C and high viscosity; quartz cannot form in mafic magmas; plutonic rocks classified by proportions of quartz, alkali feldspar and plagioclase (IUGS); volcanic rocks classified by chemical composition from analytical techniques because minerals cannot always be used; phenocrysts usually grew in the magma chamber before eruption; porphyritic texture'],
  },
  {
    id: 'nps-sedimentary-rocks', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service. Sedimentary Rocks (last updated 8 July 2024).',
    title: 'Sedimentary Rocks', authors: 'U.S. National Park Service', year: 2024, institution: 'U.S. National Park Service',
    url: 'https://www.nps.gov/subjects/geology/sedimentary.htm', license: US_GOV, authorBio: null,
    usedFor: ['clastic, biologic and chemical groups; definitions of cementation (minerals precipitated in the spaces between grains), compaction and lithification (compaction, cement filling pore spaces, crystallization); chemical rocks precipitate when water carrying dissolved minerals evaporates; coal, limestone and coquina as biologic rocks'],
  },
  {
    id: 'nps-metamorphic-rocks', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service. Metamorphic Rocks (last updated 27 October 2021).',
    title: 'Metamorphic Rocks', authors: 'U.S. National Park Service', year: 2021, institution: 'U.S. National Park Service',
    url: 'https://www.nps.gov/subjects/geology/metamorphic.htm', license: US_GOV, authorBio: null,
    usedFor: ['high temperature and pressure alter physical and chemical properties; some or all minerals replaced atom by atom to form new minerals; contact metamorphism (local, thermal, next to an igneous body) vs regional metamorphism (extensive region); pressure during recrystallization aligns platy or elongated minerals (foliation: slate, schist, gneiss); non-foliated marble, quartzite, hornfels'],
  },
  // ── Penn State GEOSC 10 (courses.ems.psu.edu/robots.txt disallows only admin, search, user and core paths) ──
  {
    id: 'psu-geosc10-chemical-weathering', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Chemical Weathering.`,
    title: 'GEOSC 10 — Chemical Weathering', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2085'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['weak acids most important; rain picks up CO2 to form carbonic acid, soil water adds more CO2 and organic acids; granite → rust + clay + dissolved Ca, Na, Mg + quartz sand; hotter, wetter climates remove more, dryland soils retain Ca, Mg or Na; soil thins if removed faster than it forms; sediment and dissolved material reach the sea and go down subduction zones to feed volcanoes that make granite; one loop takes at least millions of years'],
  },
  {
    id: 'psu-geosc10-mechanical-weathering', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Mechanical Weathering.`,
    title: 'GEOSC 10 — Mechanical Weathering', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2084'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['cracks caused or enlarged by mountain-building stresses and earthquakes, expansion as erosion removes overlying rock, heating and cooling, and growth of roots, minerals and especially ice in cracks; thenardite (Na2SO4) hydrating to mirabilite (Na2SO4·10H2O) wedges cracks'],
  },
  {
    id: 'psu-geosc10-sedimentary-classification', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Classification of Sedimentary Rocks.`,
    title: 'GEOSC 10 — Classification of Sedimentary Rocks', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2090'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['clastic vs chemically precipitated split is not always satisfactory (shell limestone); limestones and evaporites usually treated as chemical precipitates; clastics classified mainly by grain size: shale, siltstone, sandstone, conglomerate'],
  },
  {
    id: 'psu-geosc10-reading-sedimentary-rocks', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Reading Sedimentary Rocks.`,
    title: 'GEOSC 10 — Reading Sedimentary Rocks', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2100'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['grain size measures transport energy; angular clasts not transported far, rounding during transport; wind and water sort by size, landslides and glacier ice do not; olivine weathers rapidly so olivine sand implies a nearby basaltic source and short wet transport; dune and ripple slopes record current direction; mud cracks record drying and which way was up; fossils indicate environment; reading rocks relies on uniformitarianism'],
  },
  {
    id: 'psu-geosc10-isostasy', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Why the Great Smokies Are Still So High.`,
    title: 'GEOSC 10 — Why the Great Smokies Are Still So High', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2032'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['collision shortens and thickens crust; a range floats on the mantle with a root, about 6/7 below and 1/7 above; erosion lets the root bob up so deep, high-temperature, high-pressure rocks reach the surface; eliminating a range takes eroding the equivalent of about 7 ranges; isostasy (“equal standing”); ranges stand high on thick low-density roots or hot low-density rock beneath; isostatic adjustment takes thousands of years because the mantle flows slowly'],
  },
  {
    id: 'psu-geosc10-obduction', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Obduction Zones: The Push-Together Boundaries.`,
    title: 'GEOSC 10 — Obduction Zones: The Push-Together Boundaries', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('1816'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['thrust faults place older rocks on top of younger ones; in the Great Smokies older rocks were shoved as much as 70 miles (110 km); folds from push-together stresses; continents fitted back together also match the geology, e.g. glacial scratches running from Africa into the Atlantic and out onto South America; oldest Atlantic seafloor about 150 million years old'],
  },
  {
    id: 'psu-geosc10-structural-styles', kind: 'report', verifiedOn: V,
    citation: `${PSU}: The Three Structural Styles.`,
    title: 'GEOSC 10 — The Three Structural Styles', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2031'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['pull-apart, push-together and slide-past styles; motion may be oblique; a bend in a slide-past fault produces push-together (San Gabriel Mountains) or pull-apart (Salton Sea) depending on its direction; fault-block mountains at pull-apart margins stand high over hot upwelling mantle; volcanic-arc ranges over subducting slabs; scraped-off sediment ranges; folded and thrust-faulted collision ranges'],
  },
  {
    id: 'psu-geosc10-ring-of-fire', kind: 'report', verifiedOn: V,
    citation: `${PSU}: The Ring of Fire.`,
    title: 'GEOSC 10 — The Ring of Fire', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2048'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['almost all sea floor younger than 160 million years, continental rocks almost 4 billion years; basalt from a little melting of the mantle; melting basalt plus sediment and seawater gives andesite with more silica; wet rocks melt at lower temperature; earthquakes deepen inland along the descending slab; seismic waves travel faster through cold descending slabs than the hotter mantle; cooled dense sea floor sinks at subduction zones'],
  },
  {
    id: 'psu-geosc10-hot-spot-volcanoes', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Hot Spot Volcanoes.`,
    title: 'GEOSC 10 — Hot Spot Volcanoes', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2047'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['volcanoes at spreading ridges, subduction zones and hot spots; big hot spots rise from near the base of the mantle; plume head gives flood basalts, then a long-lived stem; continental hot spots pick up silica (Yellowstone); Hawaiian chain and Loihi; viscosity set by polymerisation of silica tetrahedra, reduced by heat, Fe and Mg, and volatiles; volatiles stay dissolved only under pressure; silica-rich melts usually volatile-rich; degassed viscous lava forms domes that can plug the vent; foam fragments into glass shards (ash); shield volcanoes vs andesitic stratovolcanoes; volcano type depends on many factors, composition and volatile content probably the most important'],
  },
  {
    id: 'psu-geosc10-predicting-eruptions', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Predicting Eruptions.`,
    title: 'GEOSC 10 — Predicting Eruptions', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2045'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['pre-eruption signals: ground swelling, earthquakes and harmonic tremor, small eruptions, rising then ceasing gas emissions; monitoring by seismographs, repeat surveys of laser reflectors, satellite deformation, gas sampling; Pinatubo 1991 predicted with timely evacuation; eruptions ten times as big as Mt. St. Helens perhaps five times as rare; dating of past deposits gives recurrence intervals'],
  },
  {
    id: 'psu-geosc10-raising-rockies', kind: 'report', verifiedOn: V,
    citation: `${PSU}: Raising the Rockies.`,
    title: 'GEOSC 10 — Raising the Rockies', authors: 'R. B. Alley, S. Anandakrishnan (Penn State)', year: 'n.d.', institution: PSU_INST,
    url: psu('2034'), license: PSU_LIC, authorBio: PSU_BIO,
    usedFor: ['minerals stable at the surface (clays in shale) are not stable deep in a mountain range, where it is hotter and pressure is higher; minerals change, grow and form new types without melting (metamorphism); erosion and the rising root expose rocks formed far down; Rockies most likely raised as a subducted slab sank slowly and rumpled the overlying plate; geologists can tell the story but full understanding is incomplete'],
  },
];
