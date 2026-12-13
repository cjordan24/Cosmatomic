import type { Source } from '@/shared/sources/sources';

/**
 * Wave 5 sources (w5-atmos). Every URL below was opened, after its site's robots.txt, on `verifiedOn`,
 * and `usedFor` records only what the page says. The orchestrator re-fetches each one before the W5 commit.
 */
const V = '2026-12-13';
const US_GOV = 'U.S. government work (public domain)';
const CC = 'CC BY-NC-SA 4.0';
const PSU = 'College of Earth and Mineral Sciences, The Pennsylvania State University';
const M300_BIO = 'The page footer states the course materials were prepared by William H. Brune, College of Earth and Mineral Sciences, The Pennsylvania State University.';
const M3_BIO = 'The page footer states the course materials were prepared by Steve Seman, with original materials by Lee Grenci (retired), College of Earth and Mineral Sciences, The Pennsylvania State University.';

const m300 = (id: string, node: number, title: string, usedFor: string): Source & { verifiedOn: string } => ({
  id, kind: 'book', verifiedOn: V,
  citation: `Brune, W. H. METEO 300: Fundamentals of Atmospheric Science, ${title}. ${PSU}. https://courses.ems.psu.edu/meteo300/node/${node} (accessed 2026-12-13).`,
  title, authors: 'W. H. Brune', year: 'n.d.', institution: PSU,
  url: `https://courses.ems.psu.edu/meteo300/node/${node}`, license: CC, authorBio: M300_BIO, usedFor: [usedFor],
});
const m3 = (id: string, node: number, title: string, usedFor: string): Source & { verifiedOn: string } => ({
  id, kind: 'book', verifiedOn: V,
  citation: `Seman, S. and Grenci, L. METEO 3: Weather Revealed: Introductory Meteorology, “${title}”. ${PSU}. https://courses.ems.psu.edu/meteo3/node/${node} (accessed 2026-12-13).`,
  title, authors: 'S. Seman, L. Grenci', year: 'n.d.', institution: PSU,
  url: `https://courses.ems.psu.edu/meteo3/node/${node}`, license: CC, authorBio: M3_BIO, usedFor: [usedFor],
});

// courses.ems.psu.edu/robots.txt (read 2026-12-13) disallows only /core/, /profiles/, admin, search and user paths;
// course nodes are allowed. www.weather.gov/robots.txt returns 404 (no restrictions).
export const SOURCES: (Source & { verifiedOn: string })[] = [
  // ── METEO 300 (W. H. Brune) ──
  m300('psu-meteo300-adiabatic', 666, '2.5 Adiabatic Processes: The Path of Least Resistance',
    'adiabatic = no energy exchange (Q = 0); Poisson relation T·p^(−Rd/cp) = constant from the first law and ideal-gas law; Rd/cp = 0.286; potential temperature θ = T(1000/p)^0.286, the temperature a parcel would have at 1000 hPa; parcel pressure quickly adjusts to that of the surrounding air; Γd = g/cp = 9.8 m s⁻² / 1005 J kg⁻¹ K⁻¹ = 9.8 K km⁻¹ from the Poisson relation and the hydrostatic equation'),
  m300('psu-meteo300-stability', 557, '2.6 Stability and Buoyancy',
    'stability as the response to a small vertical displacement from equilibrium; a dry parcel moves along the dry adiabat; buoyancy B = (Tv′ − Tv)g/Tv using virtual temperature; B = (Γenv − Γd)gΔz/Tv: Γenv < Γd statically stable, Γenv > Γd statically unstable; stability set by dθ/dz; parcels overshoot and oscillate until damped; neutral layers; the stratosphere as the troposphere’s capping inversion; tropopause about 16 km in the tropics, about 10 km at high latitudes'),
  m300('psu-meteo300-skewt', 638, '3.5 The Skew-T Diagram: A Wonderful Tool!',
    'skew-T diagrams plot radiosonde temperature and dew point; LCL where the dry adiabat from T meets the constant mixing-ratio line from Td; cloud formation needs RH a few tenths of a percent above 100 %; moist-adiabat lapse rate less than 9.8 K/km because condensation warms the air (about 6 °C/km in the video example); wet-bulb potential temperature θw and equivalent potential temperature θe conserved in adiabatic processes; an 850-mb θw map indicates air masses and fronts; diabatic changes (warming over land, night radiative cooling) can take days; θe ≈ θ + lv·w/cp, about 2.5 K per g/kg; θe gradients indicate fronts; high-θe air tends to be unstable'),
  m300('psu-meteo300-supersaturation', 624, '5.3 How can supersaturation be achieved?',
    'clouds form only when air becomes supersaturated (RH slightly above 100 %); three cooling routes: radiation and mixing (isobaric) and uplift (adiabatic)'),
  m300('psu-meteo300-koehler', 678, '5.6 Koehler Theory',
    'equilibrium vapour pressure over a solution drop combines the curvature (Kelvin, +1/r) and solute (Raoult, −1/r³) effects; the Köhler curve; critical supersaturation at the critical radius for activation'),
  m300('psu-meteo300-collision', 780, '5.8 Did you know most precipitation comes from collision-coalescence?',
    'warm-cloud (liquid only) vs cold-cloud processes; collision–coalescence, riming; terminal velocity from drag balance; growth equation dm_L/dt = π(r_L + r_s)²·E_c·(v_L − v_s)·LWC with collection efficiency E_c (small drops can follow streamlines around the large drop)'),
  m300('psu-meteo300-bergeron', 781, '5.9 An Unusual Way to Make Precipitation in Mixed-Phase Clouds',
    'supercooled liquid needs ice nuclei to freeze, except homogeneous freezing at about −40 °C; vapour pressure over supercooled water exceeds that over ice, so ice grows while drops evaporate (Bergeron–Findeisen process), by vapour diffusion not collision; precipitation-sized particles in about 40 minutes'),
  m300('psu-meteo300-climate-radiation', 647, '7.2 Atmospheric Radiation and Earth’s Climate',
    'radiative equilibrium πR²F(1 − a) = 4πR²σT⁴; T_top = ((F/4)(1 − a)/σ)^(1/4) = 255 K with F = 1361 W m⁻², a = 0.294, σ = 5.67×10⁻⁸; mean surface 288 K; no-atmosphere model 255 K; two-layer infrared-opaque model with IR multiplier 3 gives 336 K; flat model with energy moving only vertically; real atmosphere between because of absorbing bands and windows; downward emission by the troposphere is the greenhouse effect, poorly named because a greenhouse suppresses convection; Kiehl and Trenberth (1997): 81 % gases, 19 % clouds; of gases water vapour 60 %, CO₂ 26 %, O₃/N₂O/CH₄ 14 %; greenhouse warming 33 °C; water-vapour lifetime about 8 days; CO₂ as “control knob” via water-vapour feedback; Kiehl and Trenberth (1997): 81% of the greenhouse effect from gases, 19% from clouds; of the gases 60% water vapour, 26% CO₂, 14% ozone, nitrous oxide and methane; water vapour lifetime about 8 days; Clausius–Clapeyron water-vapour feedback'),
  m300('psu-meteo300-remote-sensing', 648, '7.4 Applications to Remote Sensing',
    'GOES channels: visible 0.55–0.75 μm reflected sunlight; infrared window 10.2–11.2 μm where the cloud-free atmosphere is transparent, colder (higher) cloud tops appear brighter; water-vapour band 6.5–7.0 μm emission from the top of the highest moist layer, at least a kilometre above the surface'),
  m300('psu-meteo300-divergence', 726, '9.5 How is the horizontal divergence/convergence related to vertical motion?',
    'mass conservation with density at each level nearly constant in time gives ∂w/∂z = −∇H·UH; w ≈ 0 at the surface and the tropopause; surface convergence / divergence aloft with rising air over lows, surface divergence / convergence aloft with sinking air over highs; satellite–radar–surface-analysis composites show precipitation with lows and clear highs'),
  m300('psu-meteo300-friction', 786, '10.10 What does turbulent drag do to horizontal boundary layer flow?',
    'turbulent drag (“friction”) in the boundary layer opposes the wind; with the velocity dependence of the Coriolis force the wind crosses isobars toward low pressure, typically at about 30°; above the boundary layer geostrophic and gradient flow are good approximations; the resulting convergence causes uplift and clouds'),
  // ── METEO 3 (S. Seman, L. Grenci) ──
  m3('psu-meteo3-highs-lows-traffic', 2227, 'Controlling Traffic Around Highs and Lows',
    'surface pressure as column weight; convergence into lows and divergence out of highs; rising air does not cause low pressure; lows deepen when divergence aloft exceeds low-level convergence, highs strengthen when convergence aloft exceeds surface divergence; sinking air over highs evaporates clouds'),
  m3('psu-meteo3-fronts-pressure', 2007, 'Fronts and Pressure',
    'air masses several hundred to a couple of thousand miles across with small temperature and dew-point gradients; light winds needed to acquire source-region properties, so highs mark the centres of air masses (Siberian high / continental-Arctic example); fronts lie in troughs with wind shifts and convergence; frontal zone vs line; Findlay, Ohio, cold-front passage: temperature and dew point fall, wind shift, pressure minimum'),
  m3('psu-meteo3-cold-fronts', 2014, 'Cold Fronts',
    'front type judged by winds on the cold side; fronts moving under 5 knots classed stationary; cold-front slope about 1/100 in the lowest several hundred metres relaxing to about 1/300; frontal zone up to about 5 km; thermal ridge ahead; katafronts (most cold fronts) vs anafronts'),
  m3('psu-meteo3-warm-fronts', 2015, 'Warm Fronts and Stationary Fronts',
    'warm-front slope about 1:300; overrunning; all conventional warm and stationary fronts are anafronts; stratiform clouds cirrostratus → altostratus → nimbostratus; ascent several cm/s vs several to tens of m/s in thunderstorms on a fast cold front'),
  m3('psu-meteo3-upper-air', 2011, 'Upper-Air Patterns',
    'jet stream as narrow west-to-east channel of fast winds in the upper troposphere; waves give divergence and convergence aloft; meridional patterns favour stronger mid-latitude cyclones, zonal patterns weaker ones'),
  m3('psu-meteo3-midlat-cyclone', 2013, 'Cooking Up a Mid-Latitude Cyclone',
    'ingredients: upper-level divergence and a surface front; low forms on a stationary front; warm and cold fronts develop; temperature-advection positive feedback; convergence limits intensification; decay when upper divergence moves away and at occlusion; cyclones reduce hemispheric temperature contrasts; lifetimes a few days to a little more than a week; comma-shaped cloud in infrared imagery'),
  m3('psu-meteo3-stability-test', 2022, 'Testing the Stability of the Atmosphere',
    'stable / unstable / neutral parcels; atmosphere close to hydrostatic over large areas but not in strong updrafts (near 100 mph); dry parcels cool about 10 °C/km, moist about 6 °C/km on average (not constant); average environmental rate 6.5 °C/km; conditional instability; warming the bottom or cooling the top of a layer destabilises it; forecasters use vertical profiles of temperature and dew point'),
  m3('psu-meteo3-stability-clouds', 2231, 'Stability, Clouds, and Precipitation',
    'depth of the positively buoyant layer controls cumulus vs congestus vs cumulonimbus; cumulonimbus updrafts can reach near 50 m/s; stable layers give layered cloud'),
  m3('psu-meteo3-single-cell', 2024, 'Single-Cell Thunderstorms',
    'updraft forms as condensation warming adds buoyancy; entrainment of drier air evaporates drops and reduces buoyancy; developing-stage updrafts roughly 10 m/s; downdrafts from precipitation drag and evaporative cooling'),
  m3('psu-meteo3-multicell', 2269, 'Multicell and Supercell Thunderstorms',
    'single cells in weak vertical wind shear; as shear increases storms become multicells (moderate shear) or supercells and last longer'),
  // ── NWS ──
  {
    id: 'nws-zhu-skewt', kind: 'report', verifiedOn: V,
    citation: 'NOAA NWS Weather Forecast Office Houston/Galveston. Training page: Skew-T Parameters and Indices. https://www.weather.gov/source/zhu/ZHU_Training_Page/convective_parameters/skewt/skewtinfo.html (accessed 2026-12-13).',
    title: 'Skew-T Parameters and Indices', authors: 'NOAA NWS WFO Houston/Galveston', year: 'n.d.', institution: 'NOAA National Weather Service',
    url: 'https://www.weather.gov/source/zhu/ZHU_Training_Page/convective_parameters/skewt/skewtinfo.html', license: US_GOV, authorBio: null,
    usedFor: ['CAPE = positive area between parcel and environment on a sounding; LFC at its bottom, EL at its top; maximum updraft (2·CAPE)^1/2 ignoring water loading and entrainment; CAPE raised by low-level warm and moist advection, daytime heating, cooling aloft; CINH as the negative area, overcome by heating or by fronts, dry lines, jet streaks; large cap/CINH prevents storms; indices assume surface parcels; soundings generally twice a day (00Z, 12Z), balloon drifts downstream and takes several minutes to rise'],
  },
];
