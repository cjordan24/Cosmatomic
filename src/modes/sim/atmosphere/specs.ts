import type { SimulationSpec } from '@/shared/knowledge/schema';

/**
 * Meteorology simulations (T-C4). Related existing views are linked from inside each view, not rebuilt:
 * Coriolis/convection #/meteorology/motion, parcel lifting #/meteorology/air, staged storms and fronts
 * #/meteorology/storms, insolation sandbox #/meteorology/sandbox.
 */
const NOT_A_FORECAST = 'Educational demonstration, not a forecast: idealised inputs, no observations, no weather-model physics.';

export const SPECS: SimulationSpec[] = [
  {
    slug: 'geostrophic-wind',
    title: 'Pressure gradient + Coriolis: the geostrophic wind',
    discipline: 'atmosphere',
    summary: 'Release an air parcel between straight isobars and watch the Coriolis effect turn it until it blows along the isobars; add friction to see it cross toward low pressure.',
    fidelity: 'quantitative',
    limitations: [
      NOT_A_FORECAST,
      'Straight, evenly spaced isobars and a uniform pressure gradient; real isobars curve, which adds centripetal effects (gradient wind) not modelled here.',
      'One parcel in a horizontal plane; no vertical motion, no pressure change caused by the flow itself.',
      'Friction is a single linear drag k·v. Real surface friction depends on the surface and the wind and usually extends no more than a couple of thousand feet above the ground (NWS).',
      'f = 2Ω sin φ goes to zero at the equator, where the balance does not exist; latitude stops at 5°.',
    ],
    equations: [
      { expr: 'V_g = |∇p| / (ρ·|f|)', name: 'geostrophic wind speed', variables: [
        { symbol: 'V_g', meaning: 'geostrophic wind speed', unit: 'm/s' }, { symbol: '∇p', meaning: 'horizontal pressure gradient', unit: 'Pa/m' },
        { symbol: 'ρ', meaning: 'air density', unit: 'kg/m³' }, { symbol: 'f', meaning: 'Coriolis parameter', unit: 's⁻¹' }],
        validity: 'Away from the equator, above the friction layer, for straight isobars and slowly changing flow.' },
      { expr: 'f = 2Ω·sin φ', name: 'Coriolis parameter', variables: [
        { symbol: 'Ω', meaning: 'Earth’s rotation rate, 2π per sidereal day', unit: 'rad/s' }, { symbol: 'φ', meaning: 'latitude', unit: '°' }] },
      { expr: 'du/dt = −(1/ρ)∂p/∂x + f·v − k·u ;  dv/dt = −(1/ρ)∂p/∂y − f·u − k·v', name: 'parcel momentum (solved exactly)', variables: [
        { symbol: 'u, v', meaning: 'east and north velocity', unit: 'm/s' }, { symbol: 'k', meaning: 'linear friction coefficient', unit: 's⁻¹' }],
        validity: 'Constant gradient and constant f; steady state crosses isobars at atan(k/|f|).' },
    ],
    concepts: ['geostrophic-wind', 'coriolis-effect', 'pressure-gradient-force'],
    keywords: ['geostrophic', 'isobars', 'pressure gradient', 'Coriolis', 'Buys Ballot', 'friction', 'inertial oscillation'],
    sources: ['nws-zhu-winds', 'humphreys-1920', 'noaa-nos-coriolis', 'ussa-1976'],
    load: () => import('./GeostrophicView'),
  },
  {
    slug: 'weather-front',
    title: 'Weather fronts: a cross-section',
    discipline: 'atmosphere',
    summary: 'A slice through a mid-latitude low: warm air glides gently up over cool air at the warm front and is forced up abruptly at the steeper cold front, which can catch up and occlude.',
    fidelity: 'qualitative',
    limitations: [
      NOT_A_FORECAST,
      'Schematic: distances, heights, speeds, slopes and cloud extents are illustrative, not measured; the vertical scale is greatly exaggerated.',
      'Only the relationships are real: cold/cool air stays beneath warm air; the warm-front surface is gentler than the cold-front surface; stratiform cloud ahead of the warm front, a narrow convective band at the cold front; cold fronts usually move faster.',
      'Observer weather follows one worked Northern Hemisphere example (NOAA JetStream); real fronts vary widely and may bring no rain at all.',
      'No moisture, no thermodynamics, no pressure field; only a cold occlusion is drawn.',
    ],
    concepts: ['weather-fronts', 'air-masses', 'mid-latitude-cyclones'],
    keywords: ['cold front', 'warm front', 'occlusion', 'warm sector', 'stratus', 'cumulonimbus', 'frontal passage'],
    sources: ['nws-glossary', 'nws-zhu-winds', 'noaa-jetstream-air-masses', 'noaa-jetstream-wxmaps'],
    load: () => import('./FrontView'),
  },
  {
    slug: 'seasons',
    title: 'Seasons: tilt and sunlight',
    discipline: 'atmosphere',
    summary: 'Seasons come from the tilt of Earth’s axis, not its distance from the Sun: tilt changes the Sun’s noon height and the length of the day, and so the daily sunlight at each latitude.',
    fidelity: 'quantitative',
    limitations: [
      NOT_A_FORECAST,
      'Circular orbit: the Earth–Sun distance is held at its mean, so the roughly 7 % perihelion-to-aphelion change in sunlight (shown as a readout) is left out, and the four seasons are equal in length.',
      'Top-of-atmosphere sunlight only: no clouds, atmosphere, albedo or heat storage, so the warmest and coldest times of year (which lag the solstices) are not modelled.',
      'Day length is geometric (sun as a point, no refraction).',
      'Days are counted from the March equinox, not calendar dates.',
    ],
    equations: [
      { expr: 'sin δ = sin ε · sin(2π d / Y)', name: 'solar declination (circular orbit)', variables: [
        { symbol: 'δ', meaning: 'solar declination (latitude of the overhead Sun)', unit: '°' }, { symbol: 'ε', meaning: 'axial tilt (obliquity)', unit: '°' },
        { symbol: 'd', meaning: 'days after the March equinox', unit: 'd' }, { symbol: 'Y', meaning: 'orbital period', unit: 'd' }] },
      { expr: 'Q = (S₀/π)(h₀ sin φ sin δ + cos φ cos δ sin h₀),  cos h₀ = −tan φ tan δ', name: 'daily-mean insolation (Rose, eq. 7)', variables: [
        { symbol: 'Q', meaning: 'daily-mean top-of-atmosphere insolation', unit: 'W/m²' }, { symbol: 'S₀', meaning: 'total solar irradiance at 1 au', unit: 'W/m²' },
        { symbol: 'h₀', meaning: 'sunrise hour angle', unit: 'rad' }, { symbol: 'φ', meaning: 'latitude', unit: '°' }] },
      { expr: 'N = 24 h · h₀ / π', name: 'day length', variables: [{ symbol: 'N', meaning: 'hours of daylight', unit: 'h' }] },
    ],
    concepts: ['seasons', 'insolation'],
    keywords: ['seasons', 'axial tilt', 'obliquity', 'solstice', 'equinox', 'day length', 'insolation', 'polar day', 'polar night'],
    sources: ['rose-climlab-insolation', 'nasa-gsfc-tsi', 'nssdc-factsheet'],
    load: () => import('./SeasonsView'),
  },
  {
    slug: 'jet-stream',
    title: 'Jet stream: the thermal wind',
    discipline: 'atmosphere',
    summary: 'Why a temperature contrast between warm and cold air makes the west wind grow with height and peak near the tropopause, and why jets are stronger in winter.',
    fidelity: 'qualitative',
    limitations: [
      NOT_A_FORECAST,
      'One uniform temperature gradient through the whole troposphere; real gradients are concentrated in frontal zones and vary with height.',
      'The reversed gradient above the tropopause is an adjustable, illustrative factor, included only so the wind has a maximum there.',
      'Geostrophic (straight-line) balance only: no curvature, no ageostrophic flow, no eddies; the jet’s wandering, waviness and splitting are not modelled.',
      'Preset temperature contrasts are illustrative, not climatological values.',
    ],
    equations: [
      { expr: 'u(p) = u₀ − (R_d / f)·(∂T/∂y)·ln(p₀/p)', name: 'thermal wind (integrated)', variables: [
        { symbol: 'u', meaning: 'eastward (westerly) geostrophic wind', unit: 'm/s' }, { symbol: 'R_d', meaning: 'gas constant for dry air', unit: 'J kg⁻¹ K⁻¹' },
        { symbol: 'f', meaning: 'Coriolis parameter', unit: 's⁻¹' }, { symbol: '∂T/∂y', meaning: 'northward temperature gradient on a pressure surface', unit: 'K/m' },
        { symbol: 'p', meaning: 'pressure', unit: 'Pa' }],
        validity: 'Geostrophic and hydrostatic balance; uniform gradient (a simplification).' },
      { expr: 'Δz = (R_d·T̄ / g)·ln(p₁/p₂)', name: 'hypsometric thickness', variables: [
        { symbol: 'Δz', meaning: 'thickness of the layer between p₁ and p₂', unit: 'm' }, { symbol: 'T̄', meaning: 'layer-mean temperature', unit: 'K' },
        { symbol: 'g', meaning: 'gravitational acceleration', unit: 'm/s²' }] },
    ],
    concepts: ['jet-stream', 'thermal-wind', 'geostrophic-wind'],
    keywords: ['jet stream', 'thermal wind', 'polar jet', 'tropopause', 'westerlies', 'temperature gradient', 'thickness'],
    sources: ['nws-zhu-winds', 'ussa-1976', 'noaa-jetstream-jet-stream'],
    load: () => import('./JetStreamView'),
  },
];
