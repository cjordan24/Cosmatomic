import type { Source } from '@/shared/sources/sources';

// T-B3 (earth and atmosphere). Every URL below was opened and read on `verifiedOn`; `usedFor` records
// only what the page actually says. Years are 'n.d.' where the page shows no publication date.
const V = '2026-12-13';
const US_GOV = 'U.S. government work (public domain)';

export const SOURCES: (Source & { verifiedOn: string })[] = [
  {
    id: 'usgs-science-of-earthquakes', kind: 'report', verifiedOn: V,
    citation: 'U.S. Geological Survey, Earthquake Hazards Program. The Science of Earthquakes.',
    title: 'The Science of Earthquakes', authors: 'U.S. Geological Survey', year: 'n.d.', institution: 'USGS',
    url: 'https://www.usgs.gov/programs/earthquake-hazards/science-earthquakes', license: US_GOV, authorBio: null,
    usedFor: ['earthquake as sudden slip of two blocks on a fault; hypocenter and epicenter; seismic waves; magnitude vs intensity; seismographs'],
  },
  {
    id: 'usgs-magnitude-types', kind: 'report', verifiedOn: V,
    citation: 'U.S. Geological Survey, Earthquake Hazards Program. Magnitude Types.',
    title: 'Magnitude Types', authors: 'U.S. Geological Survey', year: 'n.d.', institution: 'USGS',
    url: 'https://www.usgs.gov/programs/earthquake-hazards/magnitude-types', license: US_GOV, authorBio: null,
    usedFor: ['Mw = 2/3 (log10 M0 − 16.1), M0 in dyne-cm; ML defined by Richter and Gutenberg in 1935 from Wood-Anderson amplitudes'],
  },
  {
    id: 'usgs-about-volcanoes', kind: 'report', verifiedOn: V,
    citation: 'U.S. Geological Survey, Volcano Hazards Program. About Volcanoes.',
    title: 'About Volcanoes', authors: 'U.S. Geological Survey', year: 'n.d.', institution: 'USGS',
    url: 'https://www.usgs.gov/programs/VHP/about-volcanoes', license: US_GOV, authorBio: null,
    usedFor: ['volcanoes as vents for lava, tephra and steam; magma buoyancy and gas pressure; Ring of Fire; Hawaii and Yellowstone hot spots; effusive vs explosive', 'W5 (re-fetched by the orchestrator): about 1,350 potentially active volcanoes worldwide, not counting those under the oceans'],
  },
  {
    id: 'nps-plate-tectonics', kind: 'report', verifiedOn: V,
    citation: 'U.S. National Park Service. Plate Tectonics & Our National Parks.',
    title: 'Plate Tectonics & Our National Parks', authors: 'U.S. National Park Service', year: 'n.d.', institution: 'National Park Service (US Department of the Interior)',
    url: 'https://www.nps.gov/subjects/geology/plate-tectonics.htm', license: US_GOV, authorBio: null,
    usedFor: ['lithosphere broken into plates that move relative to one another; divergent, convergent, transform boundaries and hot spots; boundaries cause earthquakes, volcanoes and mountains'],
  },
  {
    id: 'usgs-faq-igneous', kind: 'report', verifiedOn: V,
    citation: 'U.S. Geological Survey. What are igneous rocks? (FAQ, Geology).',
    title: 'What are igneous rocks?', authors: 'U.S. Geological Survey', year: 'n.d.', institution: 'USGS',
    url: 'https://www.usgs.gov/faqs/what-are-igneous-rocks', license: US_GOV, authorBio: null,
    usedFor: ['intrusive (plutonic) rock cools slowly from trapped magma, coarse-grained; extrusive (volcanic) cools quickly, fine-grained or glassy; examples granite, basalt, obsidian'],
  },
  {
    id: 'usgs-faq-sedimentary', kind: 'report', verifiedOn: V,
    citation: 'U.S. Geological Survey. What are sedimentary rocks? (FAQ, Geology).',
    title: 'What are sedimentary rocks?', authors: 'U.S. Geological Survey', year: 'n.d.', institution: 'USGS',
    url: 'https://www.usgs.gov/faqs/what-are-sedimentary-rocks', license: US_GOV, authorBio: null,
    usedFor: ['formed from pre-existing rocks or pieces of once-living organisms; clastic (named by grain size) and biologic; limestone also by precipitation; weathering, transport, burial, compaction and cementation; bedding'],
  },
  {
    id: 'usgs-faq-metamorphic', kind: 'report', verifiedOn: V,
    citation: 'U.S. Geological Survey. What are metamorphic rocks? (FAQ, Geology).',
    title: 'What are metamorphic rocks?', authors: 'U.S. Geological Survey', year: 'n.d.', institution: 'USGS',
    url: 'https://www.usgs.gov/faqs/what-are-metamorphic-rocks', license: US_GOV, authorBio: null,
    usedFor: ['heat, pressure and hot fluids transform rock without melting; foliation from aligned flat minerals (gneiss, schist); non-foliated rocks and contact metamorphism'],
  },
  {
    id: 'noaa-jetstream-jet-stream', kind: 'report', verifiedOn: V,
    citation: 'NOAA / National Weather Service JetStream. The Jet Stream.',
    title: 'The Jet Stream (JetStream online school)', authors: 'NOAA National Weather Service', year: 'n.d.', institution: 'NOAA',
    url: 'https://www.noaa.gov/jetstream/global/jet-stream', license: US_GOV, authorBio: null,
    usedFor: ['narrow bands of strong upper-level westerlies; typically about 30,000 ft (9,100 m); polar jet 50–60°, subtropical jet near 30°; strongest in winter; follow the Sun seasonally'],
  },
  {
    id: 'noaa-jetstream-air-masses', kind: 'report', verifiedOn: V,
    citation: 'NOAA / National Weather Service JetStream. Air Masses.',
    title: 'Air Masses (JetStream online school)', authors: 'NOAA National Weather Service', year: 'n.d.', institution: 'NOAA',
    url: 'https://www.noaa.gov/jetstream/synoptic/air-masses', license: US_GOV, authorBio: null,
    usedFor: ['air mass definition and source regions; c/m and A/P/T labels; cold, warm and stationary fronts; dry line; air-mass modification'],
  },
  {
    id: 'noaa-jetstream-air-pressure', kind: 'report', verifiedOn: V,
    citation: 'NOAA / National Weather Service JetStream. Air Pressure.',
    title: 'Air Pressure (JetStream online school)', authors: 'NOAA National Weather Service', year: 'n.d.', institution: 'NOAA',
    url: 'https://www.noaa.gov/jetstream/atmosphere/air-pressure', license: US_GOV, authorBio: null,
    usedFor: ['standard sea-level pressure 1013.25 hPa = 29.92 inHg; reduction of station pressure to sea level; half the air below about 18,000 ft (5.6 km)'],
  },
  {
    id: 'noaa-nos-hurricane-typhoon', kind: 'report', verifiedOn: V,
    citation: 'NOAA National Ocean Service. What is the difference between a hurricane and a typhoon?',
    title: 'What is the difference between a hurricane and a typhoon?', authors: 'NOAA National Ocean Service', year: 'n.d.', institution: 'NOAA',
    url: 'https://oceanservice.noaa.gov/facts/cyclone.html', license: US_GOV, authorBio: null,
    usedFor: ['hurricane, typhoon and tropical cyclone differ only by location; named at maximum sustained winds of 74 mph or higher'],
  },
  {
    id: 'nasa-spaceplace-seasons', kind: 'report', verifiedOn: V,
    citation: 'NASA Space Place. What Causes the Seasons?',
    title: 'What Causes the Seasons?', authors: 'NASA Space Place', year: 'n.d.', institution: 'NASA',
    url: 'https://spaceplace.nasa.gov/seasons/en/', license: 'U.S. government work (NASA web content)', authorBio: null,
    usedFor: ['the tilted axis causes the seasons; Northern Hemisphere winter occurs when Earth is closest to the Sun, so distance is not the cause'],
  },
];
