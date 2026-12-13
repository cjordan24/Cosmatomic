import type { Source } from '@/shared/sources/sources';

/**
 * Wave 4 sources (w4-earth-chem). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W4 commit.
 */
const V = '2026-12-13';
const US_GOV = 'U.S. government work (public domain)';
const HP_INST = 'HyperPhysics, Department of Physics and Astronomy, Georgia State University (hyperphysics.gsu.edu)';
const HP_BIO = 'HyperPhysics pages are credited on the page to R. Nave; the site is served from gsu.edu (Georgia State University).';
const PURDUE_INST = 'Department of Chemistry, Purdue University (ChemEd general-chemistry topic review)';
const PURDUE_BIO = 'General-chemistry topic-review pages on Purdue University’s chemistry education site (chemed.chem.purdue.edu), which displays the Bodner Group logo; no individual author is named on the page.';
const GIP = 'Edwards, L. E. and Pojeta, J., Jr. Fossils, Rocks, and Time. U.S. Geological Survey General Interest Publication (online edition, pubs.usgs.gov/gip/fossils)';
const GIP_BIO = 'The online edition credits the booklet to Lucy E. Edwards and John Pojeta, Jr. and states that it contains all text from the original USGS General Interest Publication.';

export const SOURCES: (Source & { verifiedOn: string })[] = [
  // ── chemistry ──
  {
    id: 'hyperphysics-chemical-bonds', kind: 'book', verifiedOn: V,
    citation: 'Nave, R. “Chemical Bonds”. HyperPhysics, Georgia State University. https://hyperphysics.gsu.edu/hbase/Chemical/bond.html (accessed 2026-12-13).',
    title: 'Chemical Bonds', authors: 'R. Nave', year: 'n.d.', institution: HP_INST,
    url: 'https://hyperphysics.gsu.edu/hbase/Chemical/bond.html', authorBio: HP_BIO,
    usedFor: ['a stable compound has lower total energy than the separated atoms; covalent (shared pairs) and ionic (transferred electrons, opposite ions attract) as the two extremes; polar covalent bonds and electronegativity; metallic bonding as “positive ions in a sea of electrons”, free electron motion explains conduction; hydrogen bonding is intermolecular, about 5% to 10% of the strength of a covalent bond'],
  },
  {
    id: 'purdue-covalent-bond', kind: 'book', verifiedOn: V,
    citation: '“The Covalent Bond”. General Chemistry Topic Review, Department of Chemistry, Purdue University. https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch8/valence.html (accessed 2026-12-13).',
    title: 'The Covalent Bond', authors: 'Purdue University Department of Chemistry (ChemEd)', year: 'n.d.', institution: PURDUE_INST,
    url: 'https://chemed.chem.purdue.edu/genchem/topicreview/bp/ch8/valence.html', authorBio: PURDUE_BIO,
    usedFor: ['electronegativity as the relative ability of an atom to draw bonding electrons; rule of thumb: difference < 1.2 covalent, 1.2–1.8 polar, > 1.8 ionic; bonding in many compounds falls between the extremes; water (difference 1.24) is polar; H2 bond strongest at about 0.074 nm; NaCl vs Cl2 properties; BF3 and SiF4 as limits of the electronegativity rule'],
  },
  {
    id: 'purdue-intermolecular-forces', kind: 'book', verifiedOn: V,
    citation: '“Intermolecular Forces”. General Chemistry Topic Review, Department of Chemistry, Purdue University. https://chemed.chem.purdue.edu/genchem/topicreview/bp/intermol/intermol.html (accessed 2026-12-13).',
    title: 'Intermolecular Forces', authors: 'Purdue University Department of Chemistry (ChemEd)', year: 'n.d.', institution: PURDUE_INST,
    url: 'https://chemed.chem.purdue.edu/genchem/topicreview/bp/intermol/intermol.html', authorBio: PURDUE_BIO,
    usedFor: ['intramolecular vs intermolecular bonds; 464 kJ/mol to break the H–O bonds within water molecules vs 19 kJ/mol between them (almost 25 times); melting and boiling as competition between intermolecular bond strength and thermal energy'],
  },
  // ── earth: minerals ──
  {
    id: 'usgs-faq-rock-vs-mineral', kind: 'report', verifiedOn: V,
    citation: 'U.S. Geological Survey. What is the difference between a rock and a mineral? (FAQ, Geology).',
    title: 'What is the difference between a rock and a mineral?', authors: 'U.S. Geological Survey', year: 'n.d.', institution: 'USGS',
    url: 'https://www.usgs.gov/faqs/what-difference-between-a-rock-and-a-mineral', license: US_GOV, authorBio: null,
    usedFor: ['mineral: naturally occurring inorganic element or compound with an orderly internal structure and characteristic chemical composition, crystal form and physical properties (quartz, feldspar, mica, amphibole, olivine, calcite); rock: aggregate of one or more minerals or a body of undifferentiated mineral matter (granite, basalt, limestone, sandstone)'],
  },
  {
    id: 'hyperphysics-diamond', kind: 'book', verifiedOn: V,
    citation: 'Nave, R. “Diamond”. HyperPhysics, Georgia State University. https://hyperphysics.gsu.edu/hbase/Minerals/diamond.html (accessed 2026-12-13).',
    title: 'Diamond', authors: 'R. Nave', year: 'n.d.', institution: HP_INST,
    url: 'https://hyperphysics.gsu.edu/hbase/Minerals/diamond.html', authorBio: HP_BIO,
    usedFor: ['diamond is a crystalline form of carbon with density 3.51 g/cm³ vs 2.26 g/cm³ for graphite; hardest substance, 10 on the hardness scale; diamond lattice'],
  },
  // ── earth: fossils and relative dating ──
  {
    id: 'nps-how-fossils-form', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service, Fossils and Paleontology. How Fossils Form (last updated 23 October 2024).',
    title: 'How Fossils Form', authors: 'U.S. National Park Service', year: 2024, institution: 'U.S. National Park Service',
    url: 'https://www.nps.gov/subjects/fossils/how-fossils-form.htm', license: US_GOV, authorBio: null,
    usedFor: ['fossils as evidence of life preserved in a geologic context; body vs trace fossils; fossilisation processes listed (permineralisation and replacement, recrystallisation, molds and casts, impressions, drying, freezing, amber, natural asphalt); rapid burial prevents decomposition, weathering and scavenging; hard parts more durable; record incomplete and biased to areas of active sedimentation (marine, rivers and floodplains)'],
  },
  {
    id: 'usgs-gip-rocks-layers', kind: 'book', verifiedOn: V,
    citation: `${GIP}: Rocks and Layers (last updated 14 August 1997).`,
    title: 'Fossils, Rocks, and Time: Rocks and Layers', authors: 'L. E. Edwards, J. Pojeta Jr.', year: 'n.d.', institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/fossils/rocks-layers.html', license: US_GOV, authorBio: GIP_BIO,
    usedFor: ['sediment settling in rivers, lakes and oceans may bury animals and plants, which can become fossils; Steno (mid-1600s); Law of Superposition; Law of Original Horizontality, tilting during mountain building; strata and stratigraphy'],
  },
  {
    id: 'usgs-gip-fossil-succession', kind: 'book', verifiedOn: V,
    citation: `${GIP}: Fossil Succession.`,
    title: 'Fossils, Rocks, and Time: Fossil Succession', authors: 'L. E. Edwards, J. Pojeta Jr.', year: 'n.d.', institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/fossils/succession.html', license: US_GOV, authorBio: GIP_BIO,
    usedFor: ['Law of Fossil Succession: kinds of fossils change through time, so the same kinds of fossils in different places mean rocks of the same age; index fossils; a missing part of the rock record recognised from missing species (Eocene, Virginia vs South Carolina); biostratigraphy'],
  },
  {
    id: 'usgs-gip-superposition-cross-cutting', kind: 'book', verifiedOn: V,
    citation: `${GIP}: The Laws of Superposition and Cross-Cutting Relations (last updated 26 June 1997).`,
    title: 'Fossils, Rocks, and Time: The Laws of Superposition and Cross-Cutting Relations', authors: 'L. E. Edwards, J. Pojeta Jr.', year: 'n.d.', institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/fossils/laws.html', license: US_GOV, authorBio: GIP_BIO,
    usedFor: ['a basalt flow is younger than the beds below and older than those above; a granite dike is younger than all rocks it cuts; numeric ages from the flow and dike plus relative ages from fossils contribute to the geologic time scale'],
  },
  {
    id: 'usgs-gip-fossils-and-rocks', kind: 'book', verifiedOn: V,
    citation: `${GIP}: Fossils and Rocks (last updated 5 April 2010).`,
    title: 'Fossils, Rocks, and Time: Fossils and Rocks', authors: 'L. E. Edwards, J. Pojeta Jr.', year: 'n.d.', institution: 'U.S. Geological Survey',
    url: 'https://pubs.usgs.gov/gip/fossils/fossils-rocks.html', license: US_GOV, authorBio: GIP_BIO,
    usedFor: ['scientists tell the age of most layered rocks from their fossils; shells and microscopic remains dominate the fossil record and are widespread in sedimentary rocks; William Smith, Georges Cuvier and Alexandre Brongniart (late 18th–early 19th century) found that rocks of the same age may contain the same fossils far apart'],
  },
  {
    id: 'nps-geologic-principles-superposition', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service. Geologic Principles—Superposition and Original Horizontality (last updated 4 November 2024).',
    title: 'Geologic Principles—Superposition and Original Horizontality', authors: 'U.S. National Park Service', year: 2024, institution: 'U.S. National Park Service',
    url: 'https://www.nps.gov/articles/geologic-principles-superposition-and-original-horizontality.htm', license: US_GOV, authorBio: null,
    usedFor: ['Steno 1669; superposition as the most basic principle of relative dating, also applies to lava flows and ash beds; original horizontality: folded or steeply inclined layers were moved later by mountain building, faults or plate tectonics'],
  },
  {
    id: 'nps-geologic-principles-cross-cutting', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service. Geologic Principles—Cross-cutting Relationships (last updated 4 November 2024).',
    title: 'Geologic Principles—Cross-cutting Relationships', authors: 'U.S. National Park Service', year: 2024, institution: 'U.S. National Park Service',
    url: 'https://www.nps.gov/articles/geologic-principles-cross-cutting-relationships.htm', license: US_GOV, authorBio: null,
    usedFor: ['younger rocks or structures cut across older ones; intrusions younger than the rocks they intrude; faults younger than the layers they cut; erosional surfaces younger than the rocks they erode; Hutton and Salisbury Crag'],
  },
  // ── atmosphere: thermal wind ──
  {
    id: 'noaa-jetstream-constant-pressure', kind: 'report', verifiedOn: V,
    citation: 'NOAA / National Weather Service JetStream. Constant Pressure vs. Constant Elevation.',
    title: 'Constant Pressure vs. Constant Elevation (JetStream online school)', authors: 'NOAA National Weather Service', year: 'n.d.', institution: 'NOAA',
    url: 'https://www.noaa.gov/jetstream/upper-air-charts/verses', license: US_GOV, authorBio: null,
    usedFor: ['colder air is denser, so the altitude of any particular pressure is lower when the air is colder; the greatest gradient in heights of a pressure level lies between the colder, denser air and the warmer, less dense air'],
  },
  {
    id: 'nws-glossary-thermal-wind', kind: 'report', verifiedOn: V,
    citation: 'NOAA National Weather Service. Glossary: Thermal Wind (forecast.weather.gov/glossary.php?word=THERMAL+WIND).',
    title: 'Glossary: Thermal Wind', authors: 'NOAA National Weather Service', year: 'n.d.', institution: 'NOAA National Weather Service',
    url: 'https://forecast.weather.gov/glossary.php?word=THERMAL+WIND', license: US_GOV, authorBio: null,
    usedFor: ['thermal wind as a theoretical wind blowing parallel to thickness lines; closer thickness lines, stronger thermal wind; cold air on the left facing downstream; found by subtracting the geostrophic winds at two levels'],
  },
  {
    id: 'psu-meteo300-thermal-wind', kind: 'book', verifiedOn: V,
    citation: 'Brune, W. H. METEO 300: Fundamentals of Atmospheric Science, 10.11 Why are midlatitude winds mostly westerly (i.e., eastward)? College of Earth and Mineral Sciences, The Pennsylvania State University.',
    title: '10.11 Why are midlatitude winds mostly westerly (i.e., eastward)?', authors: 'W. H. Brune', year: 'n.d.', institution: 'College of Earth and Mineral Sciences, The Pennsylvania State University',
    url: 'https://courses.ems.psu.edu/meteo300/node/787', license: 'CC BY-NC-SA 4.0',
    authorBio: 'The page footer states the course materials were prepared by William H. Brune, College of Earth and Mineral Sciences, The Pennsylvania State University.',
    usedFor: ['warmer tropics: pressure falls off less with altitude, so pressure on a height surface is greater in the tropics, driving poleward flow that veers to the right in the Northern Hemisphere (section titled “Why are midlatitude winds mostly westerly”); thermal wind is not really a wind but the difference in geostrophic winds at two levels; thermal wind equations ∂u_g/∂ln p = (R/f)(∂T/∂y)_p, ∂v_g/∂ln p = −(R/f)(∂T/∂x)_p from geostrophic balance, hydrostatic equation and ideal gas law; valid where geostrophic and hydrostatic approximations hold (large-scale flow in the free atmosphere); temperature measurements alone give the change of wind with height; cold air on the left in the Northern Hemisphere, warm air on the left in the Southern; backing = cold advection, veering = warm advection'],
  },
];
