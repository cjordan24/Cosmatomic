/**
 * Aerospace and space systems (Phase 18) → datasets/engineering/space.json
 *
 *   node --experimental-strip-types scripts/ingestion/curated-space.ts
 *
 * Read 2026-11-28 (notes: research/SOURCE_NOTES_PHASE18A.md, SOURCE_NOTES_PHASE18B.md). NASA web pages (science.nasa.gov,
 * nasa.gov, www1.grc.nasa.gov, earth.gsfc.nasa.gov, earthdata.nasa.gov), USGS, GPS.gov; Moulton 1914 and Yuen 1982
 * read on page images; DOE-STD-1128-2008, the Juno fact sheet and NASA's small-spacecraft thermal chapter from
 * born-digital PDF text.
 *
 * 2026-12-14 (Cosmatomic expansion): six more craft (Juno, Parker Solar Probe, Dawn, MESSENGER, OSIRIS-REx, TESS) read
 * on science.nasa.gov, NSSDCA and NASA press kits / fact sheets; quotes were captured through a page-reading tool and
 * should be spot-checked against the live pages. Each craft with a 3D model gets `model` (file under public/, source,
 * NASA 3D Resources folder name, bytes, sha256). Models: github.com/nasa/NASA-3D-Resources (“free and without
 * copyright”), processed with gltf-transform 4 (prune → resize 1024 px → draco). Model units are as supplied and are
 * NOT a common scale between craft.
 */
import { writeDataset } from './lib/ingest.ts';
const data = {
 "version": "1.0.0",
 "fleet": [
  {
   "id": "voyager-1",
   "name": "Voyager 1",
   "src": "nasa-voyager-1",
   "launch": "Sept. 5, 1977",
   "massKg": 721.9,
   "power": "3 Multi-Hundred Watt Radioisotope Thermoelectric Generators (MHW-RTGs) stacked in a series on a boom, producing about 158 We each, at launch.",
   "powerKind": "RTG",
   "where": "As of Aug. 21, 2024, Voyager 1 was 164.7 AU from Earth — the farthest object created by humans — moving at a velocity of 38,026.79 mph (17.0 km/second) relative to the Sun.",
   "distAu": 164.7,
   "distDate": "2024-08-21",
   "desc": "Voyager 1 was the first spacecraft to cross the heliosphere, the boundary where the influences from outside our solar system are stronger than those from our Sun.",
   "status": "Now, more than 49 years into its mission, Voyager 1 has reached another unprecedented milestone — a distance one light-day away from Earth.",
   "kit": [
    "Imaging Science System (ISS)",
    "Ultraviolet Spectrometer (UVS)",
    "Triaxial Fluxgate Magnetometer (MAG)",
    "Plasma Waves Experiment (PWS)",
    "Cosmic Ray Telescope (CRS)"
   ],
   "map": "voyager1",
   "instrumentStatus": "Voyager Spacecraft page (2026-11-16): cosmic ray telescope “Off to save power (Feb. 25, 2025)”, low-energy charged particles “Off to save power (April 17, 2026)”, magnetometer and plasma waves “On”. The Voyager 1 page (2026-11-24) still lists four still-functioning instruments.",
   "model": {
    "file": "models/voyager.glb",
    "src": "nasa-voyager-spacecraft",
    "builtHere": "Illustrative model built for this project in Blender from published dimensions (scripts/blender/build_voyager.py)",
    "nasa3d": null
   }
  },
  {
   "id": "voyager-2",
   "name": "Voyager 2",
   "src": "nasa-voyager-2",
   "launch": "Aug. 20, 1977",
   "massKg": 721.9,
   "power": "Power was provided by three plutonium oxide radioisotope thermoelectric generators (RTGs) mounted at the end of a boom.",
   "powerKind": "RTG",
   "where": "Jan 24, 1986: Uranus Flyby / Aug 25, 1989: Neptune Flyby / Nov 25, 2018: Entered Interstellar Space",
   "desc": "Each of the two spacecraft was equipped with a slow-scan color TV camera to take images of the planets and their moons and each also carried an extensive suite of instruments to record magnetic, atmospheric, lunar, and other data about the planetary systems.",
   "kit": [
    "the same 11 investigations as Voyager 1"
   ],
   "map": "voyager2",
   "model": {
    "file": "models/voyager.glb",
    "src": "nasa-voyager-spacecraft",
    "builtHere": "Illustrative model built for this project in Blender from published dimensions (scripts/blender/build_voyager.py)",
    "nasa3d": null
   }
  },
  {
   "id": "pioneer-10",
   "name": "Pioneer 10",
   "src": "nasa-pioneer-10",
   "launch": "March 2, 1972",
   "massKg": 258,
   "power": "…the first to use all-nuclear electrical power (two SNAP-19 radioisotope thermal generators [RTGs] capable of delivering about 140 W during the Jupiter encounter).",
   "powerKind": "RTG",
   "where": "Pioneer 10 sent its last signal to Earth in January 2003 from a distance of 7.6 billion miles (12.23 billion kilometers).",
   "desc": "First spacecraft placed on a trajectory to escape the solar system into interstellar space",
   "kit": [
    "Helium Vector Magnetometer (HVM)",
    "Cosmic Ray Telescope (CRT)",
    "Geiger Tube Telescope (GTT)",
    "Imaging Photopolarimeter"
   ],
   "model": {
    "file": "models/spacecraft/pioneer-10.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Pioneer 10",
    "bytes": 149152,
    "sha256": "228ab817a8bdce6514c3a28d03a7084f7a172f701d55328c01a65f3e3658ec30"
   }
  },
  {
   "id": "pioneer-11",
   "name": "Pioneer 11",
   "src": "nasa-pioneer-11",
   "launch": "April 6, 1973",
   "massKg": 258.5,
   "power": "Radioisotope thermoelectric generators (no wattage on the NASA page)",
   "powerKind": "RTG",
   "where": "NASA Ames Research Center made last contact with the spacecraft on Sept. 30, 1995, when Pioneer 11 was 44.1 AU from Earth.",
   "desc": "NASA's Pioneer 11, a sister spacecraft to Pioneer 10, was the first spacecraft to study Saturn up close. The mission ended in 1995 and Pioneer 11 is on a trajectory to take it out of the solar system.",
   "kit": [
    "Infrared Radiometer"
   ],
   "model": {
    "file": "models/spacecraft/pioneer-10.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Pioneer 10",
    "sameAs": "pioneer-10",
    "bytes": 149152,
    "sha256": "228ab817a8bdce6514c3a28d03a7084f7a172f701d55328c01a65f3e3658ec30"
   }
  },
  {
   "id": "cassini",
   "name": "Cassini",
   "src": "nasa-cassini",
   "launch": "Oct. 15, 1997",
   "massKg": null,
   "power": "Three radioisotope thermoelectric generators – commonly referred to as RTGs – provided power for the spacecraft, including the instruments, computers, and radio transmitters on board, attitude thrusters, and reaction wheels.",
   "powerKind": "RTG",
   "where": "On Sept. 15, 2017, the spacecraft made its final approach to the giant planet. This time, Cassini dived into the planet's atmosphere, sending science data for as long as its small thrusters could keep the spacecraft's antenna pointed at Earth.",
   "desc": "It became the first spacecraft to orbit Saturn, beginning a mission that yielded troves of new insights over more than a decade.",
   "kit": [
    "cameras, spectrometers, radar and radio (remote sensing)",
    "magnetic fields, mass, electrical charges and densities of atomic particles (fields and particles)"
   ],
   "numbers": "635 GB science data collected · 294 orbits completed · 453,048 images taken",
   "model": {
    "file": "models/spacecraft/cassini.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Cassini-Huygens (A)",
    "bytes": 247468,
    "sha256": "443c0658a786545152557944380332669f463778a9114fcf73ea8d6c91806265"
   }
  },
  {
   "id": "new-horizons",
   "name": "New Horizons",
   "src": "nasa-new-horizons",
   "launch": "Jan. 19, 2006",
   "massKg": 478,
   "power": "…a cylindrical radioisotope thermoelectric generator (a spare from the Cassini mission) that provided about 250 watts of power at launch (decaying to 200 watts by the time of the Pluto encounter).",
   "powerKind": "RTG",
   "where": "Oct. 1, 2024: New Horizons passed 60 times as far from the Sun as Earth is, meaning the spacecraft is twice as far out as Pluto was when New Horizons flew by on July 14, 2015.",
   "distAu": 60,
   "distDate": "2024-10-01",
   "desc": "NASA's New Horizons spacecraft was the first spacecraft to explore Pluto up close, flying by the dwarf planet and its moons on July 14, 2015.",
   "kit": [
    "Ralph-Visible and Infrared Imager/Spectrometer",
    "Alice-Ultraviolet Imaging Spectrometer",
    "Long-Range Reconnaissance Imager (LORRI)",
    "Student Dust Counter (SDC)"
   ]
  },
  {
   "id": "iss",
   "name": "International Space Station",
   "src": "nasa-iss-facts",
   "launch": "1998",
   "massKg": 419725,
   "power": "8 solar arrays provide 75 to 90 kilowatts of power",
   "powerKind": "solar",
   "where": "An international crew of seven people live and work while traveling at a speed of five miles per second, orbiting Earth about every 90 minutes.",
   "desc": "The space station has been continuously occupied since November 2000.",
   "kit": [
    "More than 50 computers control the systems on the space station.",
    "On-orbit software monitors approximately 350,000 sensors, ensuring station and crew health and safety."
   ],
   "model": {
    "file": "models/spacecraft/iss.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "International Space Station (ISS) (A)",
    "bytes": 25308,
    "sha256": "d4a3626e97c77f4029813673dcf1f7a0c5cb10a1fce64e29522fc30a0f3a0335"
   }
  },
  {
   "id": "hubble",
   "name": "Hubble Space Telescope",
   "src": "nasa-hubble-about",
   "launch": "1990 (space shuttle Discovery)",
   "massKg": 12200,
   "massNote": "about 10,800 kg at launch; about 12,200 kg after the 2009 servicing mission",
   "power": "two 8 x 24.75-foot (2.44 x 7.54-meter) gallium-arsenide solar panels; Power Generation (in sunlight) about 5,500 watts",
   "powerKind": "solar",
   "where": "Low-Earth Orbit altitude of about 300 miles (261 nautical miles, or 483 km), inclined 28.5 degrees to the equator",
   "desc": "Orbiting 300 miles (483 km) above Earth's surface, Hubble avoids the distorting effects of our atmosphere, enabling its clear vision of the cosmos.",
   "kit": [
    "Wide Field Camera 3",
    "Cosmic Origins Spectrograph",
    "Advanced Camera for Surveys",
    "Fine Guidance Sensors"
   ],
   "disagree": "NASA's Webb fact sheet (2026) says “Hubble orbits 560 kilometers above the Earth”; Hubble by the Numbers gives “> 5,200 watts” for the arrays (data as of 1 March 2024).",
   "model": {
    "file": "models/spacecraft/hubble.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Hubble Space Telescope (A)",
    "bytes": 133348,
    "sha256": "c74d46dc6495dc4f556c9da270e26ee9ca474819d192d22d2d3e13007a768a06"
   }
  },
  {
   "id": "webb",
   "name": "James Webb Space Telescope",
   "src": "nasa-webb-facts",
   "launch": "December 25, 2021",
   "massKg": 6200,
   "massNote": "Approx 6200 kg, including observatory, on-orbit consumables and launch vehicle adaptor",
   "power": "The Electrical Power Subsystem converts sunlight shining on the solar array panels into the power needed to operate the other subsystems in the bus as well as the Science Instrument Payload.",
   "powerKind": "solar",
   "where": "1.5 million km from Earth orbiting the L2 Point",
   "desc": "Webb is the largest and most powerful observatory ever sent to space, serving thousands of astronomers worldwide.",
   "kit": [
    "Near Infrared Camera (NIRCam)",
    "Near Infrared Spectrograph (NIRSpec)",
    "Mid Infrared Instrument (MIRI)",
    "FGS/NIRISS"
   ],
   "model": {
    "file": "models/spacecraft/webb.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "James Webb Space Telescope (A)",
    "bytes": 2829832,
    "sha256": "0669cac560e617987062b902e853eb83f599caf50dcbc41d043b6f316f66b994"
   }
  },
  {
   "id": "perseverance",
   "name": "Perseverance (Mars 2020)",
   "src": "nasa-perseverance",
   "launch": "July 30, 2020 (landed Feb. 18, 2021)",
   "massKg": 1025,
   "power": "Multi-Mission Radioisotope Thermoelectric Generator (MMRTG): About 110 watts at launch, declining a few percent per year",
   "powerKind": "RTG",
   "where": "On Oct. 11, its odometer reached 28.10 miles (45.22 kilometers), rolling past the record of 28.06 miles (45.16 kilometers) by NASA's Opportunity rover (2004-2018).",
   "desc": "Since it landed on the Red Planet in 2021 to search for signs of ancient life, NASA's Perseverance Mars rover has driven farther, faster than any vehicle ever has on the surface of another world.",
   "kit": [
    "SuperCam",
    "PIXL (X-ray spectrometer)",
    "RIMFAX (radar)",
    "Mastcam-Z"
   ],
   "model": {
    "file": "models/spacecraft/perseverance.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Mars 2020 Perseverance Rover",
    "bytes": 1854216,
    "sha256": "15f44dee775077213fcdf082ce5c74e3fa3088cc26e11f6e2a45bc9193fcee67"
   }
  },
  {
   "id": "gps",
   "name": "GPS satellites",
   "src": "gps-gov-space-segment",
   "launch": "Block IIR 1997–2004; IIF 2010–2016; GPS III from 2018",
   "massKg": null,
   "power": "(not given on GPS.gov)",
   "powerKind": "solar",
   "where": "GPS satellites fly in medium Earth orbit (MEO) at an altitude of approximately 20,200 km (12,550 miles). Each satellite circles the Earth twice a day.",
   "desc": "The GPS space segment consists of a constellation of satellites transmitting radio signals to users.",
   "kit": [
    "Advanced atomic clocks (Block IIF)",
    "4th civil signal on L1 (L1C) (GPS III)"
   ],
   "link": "/spectral/rf"
  },
  {
   "id": "landsat-9",
   "name": "Landsat 9",
   "src": "usgs-landsat-9",
   "launch": "September 27, 2021",
   "massKg": null,
   "power": "(not given on the USGS or NASA pages)",
   "powerKind": "solar",
   "where": "Orbits the Earth in a sun-synchronous, near-polar orbit (98.2 degrees inclination); Achieved an altitude of 705 km (438 mi); Completes one Earth orbit every 99 minutes",
   "desc": "The satellite carries two science instruments, the Operational Land Imager (OLI) and the Thermal Infrared Sensor (TIRS).",
   "kit": [
    "Operational Land Imager (OLI)",
    "Thermal Infrared Sensor (TIRS)"
   ],
   "disagree": "USGS: “Landsat 9 collects as many as 750 scenes per day”; NASA: “Landsat 9 collects 740 scenes each day”."
  },
  {
   "id": "juno",
   "name": "Juno",
   "src": "nasa-juno",
   "launch": "Aug. 5, 2011",
   "massKg": null,
   "massNote": "Mass: 1500 kg",
   "power": "The solar panels will produce a total of 18 kW at Earth and 400 W initially at Jupiter.",
   "powerKind": "solar",
   "where": "…originally slated to explore Jupiter from 2016-2017, was extended by NASA, and is now scheduled to end in September 2025.",
   "desc": "Juno is the first solar-powered spacecraft designed by NASA to operate at such a great distance from the Sun.",
   "kit": [
    "Microwave Radiometer (MWR)",
    "Jovian Infrared Auroral Mapper (JIRAM)",
    "Magnetometer (MAG)",
    "Gravity Science (GS)",
    "Jovian Auroral Distributions Experiment (JADE)",
    "Jovian Energetic Particle Detector Instrument (JEDI)",
    "Radio and Plasma Wave Sensor (Waves)",
    "Ultraviolet Spectrograph (UVS)",
    "JunoCam",
    "Stellar Reference Unit (SRU)"
   ],
   "size": "Three solar panel wings extend from alternate sides of the hexagon giving a total diameter of approximately 20 m.",
   "disagree": "NSSDCA lists “Mass: 1500 kg” without saying fueled or dry, while the NASA mission page calls Juno a “four-ton probe”; no NASA page read gives a labelled launch mass in kg, so none is shown. The mission page (updated 2026-11-03) gives no status later than September 2025.",
   "model": {
    "file": "models/spacecraft/juno.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Juno (A)",
    "bytes": 679208,
    "sha256": "8c8e7570563d94bf29248d7688cef73dd51e2ca78f614ebe79e9de98d7f7f6a2"
   }
  },
  {
   "id": "parker-solar-probe",
   "name": "Parker Solar Probe",
   "src": "nasa-parker-solar-probe",
   "launch": "Aug. 12, 2018",
   "massKg": 685,
   "massNote": "1,510 pounds (685 kilograms) at launch",
   "power": "This keeps the solar panels cool while near the Sun, allowing them to efficiently generate power for the spacecraft.",
   "powerKind": "solar",
   "where": "On Dec. 1, NASA's Parker Solar Probe completed its 30th close approach to the Sun.",
   "desc": "Parker will fly more than seven times closer to the Sun than any spacecraft.",
   "kit": [
    "Fields Experiment (FIELDS)",
    "Integrated Science Investigation of the Sun (IS☉IS)",
    "Wide Field Imager for Solar Probe (WISPR)",
    "Solar Wind Electrons Alphas and Protons (SWEAP)"
   ],
   "size": "They are just over three and a half feet (1.12 meters) long and nearly two and a half feet (0.69 meters) wide.",
   "sizeNote": "each of the two solar arrays",
   "disagree": "The mission page gives 685 kg at launch; NASA's “10 Things to Know” page says “about 1,400 pounds”.",
   "model": {
    "file": "models/spacecraft/parker-solar-probe.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Parker Solar Probe",
    "bytes": 195092,
    "sha256": "beb120794f9844de9f287b5abb1add0b6307d514bc642a2bc386748565e6d7f5"
   }
  },
  {
   "id": "dawn",
   "name": "Dawn",
   "src": "nasa-dawn",
   "launch": "Sept. 27, 2007",
   "massKg": 1217.7,
   "massNote": "Weight: 1,217.7 kilograms (2,684.6 pounds) at launch, consisting of 747.1-kg (1,647.1-pound) spacecraft,",
   "power": "Power: Two 27-foot-by-8-foot (8.3-meter-by-2.3-meter) solar arrays, together providing more than 10 kilowatts…",
   "powerKind": "solar",
   "where": "After the end of the mission Dawn remained in orbit around Ceres, communications ended on 31 October 2018.",
   "desc": "Dawn was a remarkable journey in both space and time, NASA’s first truly interplanetary spaceship.",
   "kit": [
    "Framing Camera (FC)",
    "Visible & Infrared Spectrometer (VIR)",
    "Gamma Ray and Neutron Detector (GRaND)",
    "Gravity Science"
   ],
   "size": "Two solar panel wings extend 19.7 m tip-to-tip and are mounted on opposite sides of the spacecraft.",
   "firsts": [
    "First to orbit a main-belt asteroid",
    "First to reach a dwarf planet"
   ],
   "disagree": "Three NASA masses: 1,217.7 kg fueled (2007 launch press kit), 747.1 kg without propellant (Quick Facts) and an unlabelled 725 kg (NSSDCA).",
   "model": {
    "file": "models/spacecraft/dawn.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Dawn",
    "bytes": 181068,
    "sha256": "14923cef791cf4a38aa1b53575a19f40eb567d7f319e8f418c6dc6210915b86c"
   }
  },
  {
   "id": "messenger",
   "name": "MESSENGER",
   "src": "nasa-messenger",
   "launch": "Aug. 3, 2004 (06:15:57 UT)",
   "massKg": 1107.9,
   "massNote": "Spacecraft Mass | 2,443 pounds (1,107.9 kilograms)",
   "power": "Two body-mounted gallium arsenide solar panels and one nickel-hydrogen battery.",
   "powerKind": "solar",
   "where": "As expected, on April 30, 2015, at 19:26 UT, MESSENGER slammed into the planet’s surface at about 8,750 miles per hour (14,080 kilometers per hour), creating a new crater on Mercury.",
   "desc": "MESSENGER (Mercury Surface, Space Environment, Geochemistry and Ranging) was the seventh Discovery-class mission, and the first spacecraft to orbit Mercury.",
   "kit": [
    "Mercury Dual Imaging System (MDIS)",
    "Gamma-ray Spectrometer (GRS)",
    "Neutron Spectrometer (NS)",
    "X-ray Spectrometer (XRS)",
    "Magnetometer (MAG)",
    "Mercury Laser Altimeter (MLA)",
    "Mercury Atmospheric and Surface Composition Spectrometer (MASCS)",
    "Energetic Particle and Plasma Spectrometer (EPPS)",
    "Radio Science Experiment (RS)"
   ],
   "size": "Main spacecraft body is 1.44 meters (57 inches) tall, 1.28 meters (50 inches) wide, and 1.85 meters (73 inches) deep",
   "disagree": "The mission page's summary box gives “Aug. 2, 2004” (US local date); its fact table gives Aug. 3, 2004, 06:15:57 UT. Power and size come from NASA's 2011 orbit-insertion press kit; the mission page has neither.",
   "model": {
    "file": "models/spacecraft/messenger.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "MErcury Surface, Space ENvironment, GEochemistry, and Ranging (MESSENGER)",
    "bytes": 220248,
    "sha256": "e56259cd2b01a2a75b7e13beaef301dc429ee6f762ba8fc79df654aa53f36713"
   }
  },
  {
   "id": "osiris-rex",
   "name": "OSIRIS-REx (now OSIRIS-APEX)",
   "src": "nasa-osiris-rex",
   "launch": "Sept. 8, 2016 (23:05 UT)",
   "massKg": 2110,
   "massNote": "Wet Mass (fueled): 4,650 pounds (2,110 kilograms)",
   "power": "Two solar panels generate between 1,226 watts and 3,000 watts, depending on the spacecraft's distance from the sun.",
   "powerKind": "solar",
   "where": "When it delivered the sample of asteroid Bennu to Earth, the OSIRIS-REx spacecraft had completed its primary mission.",
   "status": "2029: Spacecraft to enter orbit around asteroid Apophis",
   "desc": "OSIRIS-REx was the first U.S. mission to collect a sample from an asteroid and deliver it to Earth.",
   "kit": [
    "Camera Suite (PolyCam, MapCam, SamCam) (OCAMS)",
    "Laser Altimeter (OLA)",
    "Visible and IR Spectrometer (OVIRS)",
    "Thermal Emission Spectrometer (OTES)",
    "Regolith X-ray Imaging Spectrometer (REXIS)",
    "Touch-And-Go Sample Acquisition Mechanism (TAGSAM)"
   ],
   "size": "Length: 20.25 feet (6.2 meters) with solar arrays deployed",
   "model": {
    "file": "models/spacecraft/osiris-rex.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "OSIRIS-REx",
    "bytes": 575004,
    "sha256": "e846d70cc44ec33c11028714e4475c133c2320e4d8bfdce44476c3d889d27d3f"
   }
  },
  {
   "id": "tess",
   "name": "TESS (Transiting Exoplanet Survey Satellite)",
   "src": "nasa-tess",
   "launch": "April 18, 2018",
   "massKg": null,
   "power": "At 7:53 p.m., the twin solar arrays that will power the spacecraft successfully deployed.",
   "powerKind": "solar",
   "where": "Nearly 6,000 colored dots scattered across the image show the locations of either confirmed or candidate exoplanets — worlds beyond our solar system — identified by the mission as of September 2025 at the end of TESS’s second extended mission.",
   "status": "Extended mission",
   "desc": "NASA’s TESS discovers exoplanets, worlds beyond our solar system.",
   "kit": [
    "Four identical wide-field cameras (“The TESS instrument comprises four identical cameras.”)"
   ],
   "disagree": "No NASA page read gives TESS's launch mass or dimensions. Array power is printed as 390 W (Science Writer's Guide), 400 W (2014 fact sheet), 415 W (HEASARC) and 433 W (GSFC archive).",
   "model": {
    "file": "models/spacecraft/tess.glb",
    "src": "nasa-3d-resources",
    "nasa3d": "Transiting Exoplanet Survey Satellite (TESS) (A)",
    "bytes": 72480,
    "sha256": "25d7a16eb5c47431e6ccc79c61cd75c7ab597862e43d1d78f12f0996009abf7d"
   }
  }
 ],
 "rocket": {
  "source": "nasa-grc-rocket",
  "eq": "Δu = Veq ln(mf/me)",
  "note": "Initially, the full mass of the rocket mf contains the empty mass and all of the propellant at lift off. At the end of the burn, the mass of the rocket contains only the empty mass",
  "isp": "Isp = Veq/g0",
  "ispWhy": "The engine with the higher specific impulse is more efficient because it produces more thrust for the same amount of propellant.",
  "example": {
   "isp": 350,
   "duFtS": 25000,
   "g0FtS2": 32.2,
   "printedMR": 10,
   "quote": "Putting these values into the ideal rocket equation, the resulting mass flow ratio MR is equal to 10. From the ideal rocket equation, 90% of the weight of a rocket going to orbit is propellant weight."
  },
  "gravity": "If you include the effects of gravity in the rocket equation, the equation becomes: Δu = Veq ln(MR) − g0·tb where tb is the time for the burn."
 },
 "orbit": {
  "source": "nasa-grc-orbit",
  "eq": "V = √(g0 Re² / (Re + h))",
  "check": {
   "hMi": 100,
   "mph": 17478,
   "g0FtS2": 32.2,
   "ReMi": 3963
  },
  "quote": "as the height above the planet increases, the velocity needed to maintain an orbit decreases. A spacecraft flying at a lower orbit must travel faster than a spacecraft flying at a higher orbit.",
  "moulton": {
   "source": "moulton-1914",
   "escape": "V² = 2gR",
   "escapeWhere": "p. 47, read on the page image",
   "escapeValue": 11180,
   "escapeQuote": "it is found that V = 11,180 meters, or about 6.95 miles, per sec.",
   "visviva": "V² = k²M (2/r − 1/a)",
   "visvivaWhere": "p. 149, eq. (24)",
   "ratio": "V_p : V_c = √2 : 1",
   "kepler": "the squares of the periodic times of the planets are proportional to the cubes of their mean distances."
  },
  "hohmann": {
   "source": "nasa-bsf",
   "quote": "The desired orbit's perihelion (closest approach to the Sun) will be at the distance of Earth's orbit, and the aphelion (farthest distance from the Sun) will be at the distance of Mars' orbit. This is called a Hohmann Transfer orbit.",
   "window": "The opportunity to launch a spacecraft on a minimum-energy transfer orbit to Mars occurs about every 25 months."
  }
 },
 "power": {
  "rtg": {
   "source": "nasa-rps-faq",
   "quote": "A Radioisotope Thermoelectric Generator, or RTG, is a type of power system for space missions that converts heat from the natural radioactive decay of plutonium-238 into electricity using devices called thermocouples, where heat is applied across a circuit that includes dissimilar metals. This produces an electric current via the Seebeck effect. This process involves no moving parts.",
   "nasaHalfLife": 88
  },
  "halfLife": {
   "source": "doe-std-1128",
   "years": 87.7,
   "quote": "The 87.7-year half-life of 238Pu makes it an excellent heat source for space applications.",
   "decayHeatWg": 0.567
  },
  "voyager": {
   "source": "nasa-voyager-spacecraft",
   "launchW": 474,
   "perRtg": 158,
   "w2023": 225,
   "quote2023": "Status: As of 2023, the twin Voyagers' RTGs are in stable operation at 225 We.",
   "loads": "As the electrical power decreases, power loads on the spacecraft must be turned off in order to avoid having demand exceed supply.",
   "rate": "The radioisotope thermoelectric generator (RTG) on each spacecraft puts out 4 watts less each year.",
   "rateSource": "nasa-voyager-faq"
  },
  "solar": {
   "source": "nasa-gsfc-tsi",
   "tsi": 1361,
   "quote": "One of the major SORCE contributions was to establish a more accurate value at 1361 Wm-2, which leads to 340 W m-2 for the globally averaged solar input to Earth.",
   "juno": "Jupiter’s orbit is five times farther from the sun than Earth’s location, so the giant planet receives about 25 times less sunlight than Earth.",
   "junoSource": "nasa-juno-factsheet"
  }
 },
 "link": {
  "source": "yuen-1982",
  "flux": "ρ = P_T G_T / 4πr²",
  "space": "L_S = (λ/4πr)²",
  "gain": "G = η_ap (4π/λ²) A_p",
  "quote": "If the power were radiated isotropically, the power flux density at the receiver ρ would be the transmitted power divided by the area of a sphere of radius r.",
  "example": {
   "pt": 21.3,
   "gt": 65000.0,
   "f": 8400000000.0,
   "r": 680000000000.0,
   "area": 3200.0,
   "eff": 0.42,
   "rho": 2.383e-19,
   "printedPr": 3.05e-16
  },
  "bsfGain": "Voyager's, HGA, for example, provides a gain of 47 dBi at X-band.",
  "voyager": {
   "source": "nasa-voyager-spacecraft",
   "quote": "Uplink communications is via S-band (16-bits/sec command rate) while an X-band transmitter provides downlink telemetry at 160 bits/sec normally and 1.4 kbps for playback of high-rate plasma wave data. All data are transmitted from and received at the spacecraft via the 3.7 meter high-gain antenna (HGA).",
   "f": 8400000000.0,
   "dish": 3.7,
   "bps": 160
  },
  "dsn": {
   "source": "nasa-dsn",
   "quote": "Each Deep Space Network site has one huge, 230-foot (70-meter) diameter antenna, one 85-foot (26-meter) diameter antenna, and multiple 112-foot (34-meter) diameter antennas capable of tracking spacecraft traveling tens of billions of miles from Earth."
  },
  "weak": [
   {
    "source": "nasa-voyager-didyouknow",
    "quote": "The antennas must capture Voyager information from a signal so weak that the power striking the antenna is only 10 exponent -16 watts (1 part in 10 quadrillion)."
   },
   {
    "source": "nasa-voyagers-listen",
    "quote": "By the time those signals reach Earth, they're one-tenth of a billionth-trillionth of a watt."
   }
  ]
 },
 "attitude": {
  "source": "nasa-hubble-pointing",
  "wheels": "Hubble relies on its complement of four 100-pound (45 kg) reaction wheel assemblies for attitude control, and four magnetic torque bars for momentum management.",
  "newton": "If one of the reaction wheels turns clockwise, Hubble will turn counterclockwise. Changing the spin speed of any of the wheels produces a rotational force called torque.",
  "gyro": "Hubble's gyroscopes spin at 19,200 revolutions per minute.",
  "slow": "However, at its fastest, Hubble only moves as quickly as the minute hand of a clock (approximately 90 degrees in 15 minutes).",
  "bsf": "They provide a means to trade angular momentum back and forth between spacecraft and wheels. To rotate the vehicle in one direction, you spin up the proper wheel in the opposite direction. To rotate the vehicle back, you slow down the wheel."
 },
 "thermal": {
  "source": "nasa-smallsat-thermal",
  "balance": "qsolar + qalbedo + qplanetshine + Qgen = Qstored + Qout,rad",
  "quote": "Spacecraft temperatures are determined by how much heat is absorbed, stored, generated, and dissipated by the spacecraft.",
  "radiator": "A radiator is a dedicated surface for dissipating excess heat via radiative heat transfer and has a high IR emissivity and low solar absorptivity—an optical property combination typically referred to as “radiator properties.”",
  "sb": {
   "source": "nasa-glossary",
   "quote": "The total radiation emitted by a blackbody is proportional to the radiating surface area and the fourth power of its absolute temperature. The proportionality constant, σ, equals 5.670374419 x 10-8 watts per square meter x K-4.",
   "sigma": 5.670374419e-08
  },
  "louvers": "The louvers are positioned by bi-metallic strips similar to those in a thermostat. They directly force the louvers open when internal temperatures are high, permitting heat to radiate into space."
 },
 "instruments": [
  {
   "k": "Spectrometer",
   "q": "Spectroscopic instruments are optical remote-sensing instruments that split the light received from their targets into component wavelengths for measuring and analyzing.",
   "s": "nasa-bsf",
   "to": "/spectral/spectroscopy"
  },
  {
   "k": "Imager and CCD",
   "q": "Light falling on a well is absorbed by a photoconductive substrate such as silicon and releases a quantity of electrons proportional to the intensity of light. The CCD detects and stores accumulated electrical charge representing the light level on each well over time. These charges are read out for conversion to digital data.",
   "s": "nasa-bsf",
   "to": "/engineering/semiconductors"
  },
  {
   "k": "Magnetometer",
   "q": "Magnetometers are direct-sensing instruments that detect and measure the interplanetary and solar magnetic fields in the vicinity of the spacecraft.",
   "s": "nasa-bsf",
   "to": "/spectral/fields"
  },
  {
   "k": "Radiometer",
   "q": "An instrument that quantitatively measures the intensity of electromagnetic radiation in some bands within the spectrum. A radiometer is usually further identified by the portion of the spectrum it covers; for example, visible, infrared, or microwave bands.",
   "s": "earthdata-passive",
   "to": "/spectral/thermal"
  },
  {
   "k": "Radar",
   "q": "An active radar instrument, whether aboard a space-based platform or aboard an aircraft, emits microwave radiation in a series of pulses from an antenna. When the energy reaches the target, some of the energy is reflected back toward the instrument. This backscattered microwave radiation is detected, measured, and timed.",
   "s": "earthdata-active",
   "to": "/spectral/rf"
  },
  {
   "k": "Lidar",
   "q": "Distance to the object is determined by recording the time between transmitted and backscattered pulses and by using the speed of light to calculate the distance traveled.",
   "s": "earthdata-active",
   "to": "/spectral/optics"
  },
  {
   "k": "Particle detector",
   "q": "High-energy particle detector instruments measure the energy spectra of trapped energetic electrons, and the energy and composition of atomic nuclei. They may employ several independent solid-state-detector telescopes.",
   "s": "nasa-bsf",
   "to": "/atomic/particles"
  },
  {
   "k": "Plasma detector",
   "q": "Plasma detectors serve the low-end of particle energies. They measure the density, composition, temperature, velocity and three-dimensional distribution of plasmas, which are soups of positive ions and electrons",
   "s": "nasa-bsf",
   "to": "/cosmic/plasma"
  },
  {
   "k": "Mass spectrometer",
   "q": "Mass Spectrometers, for example the Cassini Spacecraft's INMS, Ion and Neutral Mass Spectrometer, report the species of atoms or molecules that enter the instrument.",
   "s": "nasa-bsf",
   "to": "/atomic"
  },
  {
   "k": "Radio telescope",
   "q": "By studying the radio waves originating from these sources, astronomers can learn about their composition, structure, and motion.",
   "s": "nasa-tour-ems",
   "to": "/spectral/telescopes"
  }
 ],
 "chain": [
  {
   "step": "Detector",
   "q": "An imaging instrument uses optics such as lenses or mirrors to project an image onto a detector, where it is converted to digital data.",
   "s": "nasa-bsf"
  },
  {
   "step": "Digitising",
   "q": "Landsat 9 improvements include higher radiometric resolution for OLI (14-bit quantization increased from 12-bits for Landsat 8) … Landsat 9 can differentiate 16,384 shades of a given wavelength.",
   "s": "usgs-landsat-9"
  },
  {
   "step": "Onboard computer",
   "q": "Telemetry data from science instruments and engineering subsystems is picked up by the CDS, where it is assembled into packages appropriate to the telemetry frame or packet scheme in use (for example CCSDS).",
   "s": "nasa-bsf"
  },
  {
   "step": "Storage",
   "q": "The storage devices can be commanded to play out their stored data for downlink when DSN resources are available, and then to overwrite the old data with new.",
   "s": "nasa-bsf"
  },
  {
   "step": "Transmitter and antenna",
   "q": "A 20-Watt transmitter using a 47-dBi gain HGA would have an effective power of a megawatt along the highly directional beam.",
   "s": "nasa-bsf"
  },
  {
   "step": "Deep Space Network",
   "q": "The three Deep Space Network complexes are located at Goldstone, near Barstow, California; near Madrid, Spain; and near Canberra, Australia. The strategic placement of these sites permits constant communication with spacecraft as our planet rotates",
   "s": "nasa-dsn"
  },
  {
   "step": "Decoding",
   "q": "The DSN Downlink Tracking & Telemetry subsystem recreates the spacecraft's digital data bit for bit by recognizing the downlinked symbols and decoding them.",
   "s": "nasa-bsf"
  },
  {
   "step": "Processing and archive",
   "q": "All data are processed to at least a Level 1, but most have associated Level 2 (derived geophysical variables) and Level 3 (variables mapped on uniform space-time grid scales) products.",
   "s": "earthdata-processing"
  }
 ],
 "bottleneck": {
  "s": "nasa-new-horizons",
  "q": "The download of the entire set of data collected during the encounter with Pluto and Charon – about 6.25 gigabytes – took over 15 months and was officially completed at 21:48 UT on Oct. 25, 2016. Such a lengthy period was necessary because the spacecraft was roughly 4.5 light-hours from Earth and it could only transmit 1-2 kilobits per second.",
  "gb": 6.25
 }
};
writeDataset('datasets/engineering/space.json', data, { dataset: 'space', version: '1.0.0', records: data.fleet.length + data.instruments.length + data.chain.length + 12,
  sources: [{ institution: 'NASA (Science, Glenn, Goddard, Earthdata, DSN), USGS, GPS.gov, DOE', url: 'https://science.nasa.gov/learn/basics-of-space-flight/', license: 'U.S. government works', notes: 'spacecraft facts, instruments, signal chain, rocket and orbit relations, RTGs, link budget' },
    { institution: 'Moulton 1914; Yuen (ed.) 1982, JPL Publication 82-76', url: 'https://ntrs.nasa.gov/citations/19830013955', license: 'public domain / NTRS public use permitted', notes: 'read on page images' },
    { institution: 'NASA 3D Resources (NASA Ames Research Center and contributors)', url: 'https://github.com/nasa/NASA-3D-Resources', license: 'free and without copyright (repository README); NASA media usage guidelines', notes: 'GLB models of 12 fleet craft, copied to public/models/spacecraft' }],
  adapter: 'scripts/ingestion/curated-space.ts', warnings: ['NASA Glenn prints MR = 10 for its own example; the inputs give 9.2.', 'Yuen prints P_R = 3.05e-16 W; its inputs give 3.2e-16 W.', 'Voyager HGA gain: 6.5e4 (48.1 dBi, Yuen) vs 47 dBi (Basics of Space Flight).', 'Hubble altitude 483 km vs 560 km; array power ~5,500 W vs >5,200 W.', 'Landsat 9: 750 vs 740 scenes per day.', 'Voyager power 474 We (1977) → 225 We (2023) is not a steady 4 W/yr, and is below Pu-238 decay alone.', 'Voyager 1 instruments on: four (mission page) vs two (spacecraft status table).', 'Juno launch mass: NSSDCA 1500 kg (unlabelled) vs “four-ton probe” (mission page); none shown.', 'TESS: no launch mass or size on any NASA page read.', 'Pioneer 11 shows the Pioneer 10 model (sister spacecraft).'] });
