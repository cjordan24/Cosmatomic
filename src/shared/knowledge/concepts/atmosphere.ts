import type { Concept } from '../schema';

// T-B3: atmosphere, weather and climate. Written for Voyager (see schema.ts AUTHORSHIP).
// Every number in the text is tied to a source in `sources`; anything else is qualitative on purpose.

const STRUCT = ['atmosphere', 'atmospheric-structure'];
const RAD = ['atmosphere', 'radiation-energy'];
const MOIST = ['atmosphere', 'moisture-clouds'];
const MOTION = ['atmosphere', 'atmospheric-motion'];
const WX = ['atmosphere', 'weather-systems'];

const V = {
  structure: { label: 'Structure of the atmosphere', route: '#/meteorology' },
  coriolis: { label: 'Coriolis turntable', route: '#/meteorology/motion?tab=coriolis' },
  convection: { label: 'Rayleigh convection', route: '#/meteorology/motion?tab=convection' },
  circulation: { label: 'Global winds: highs, lows and the three cells', route: '#/meteorology/motion?tab=circulation' },
  clouds: { label: 'Cloud types', route: '#/meteorology/motion?tab=clouds' },
  rain: { label: 'How rain forms', route: '#/meteorology/motion?tab=rain' },
  humidity: { label: 'Humidity and dew point', route: '#/meteorology/air?tab=humidity' },
  stability: { label: 'Lifted parcel and stability', route: '#/meteorology/air?tab=stability' },
  storms: { label: 'Storm laboratory', route: '#/meteorology/storms' },
  hurricane: { label: 'Storm laboratory: hurricanes', route: '#/meteorology/storms?storm=hurricane' },
  midlat: { label: 'Storm laboratory: mid-latitude cyclones and fronts', route: '#/meteorology/storms?storm=midlatitude' },
  thunder: { label: 'Storm laboratory: thunderstorms', route: '#/meteorology/storms?storm=thunderstorm' },
  sandbox: { label: 'Environmental sandbox (insolation by latitude and tilt)', route: '#/meteorology/sandbox' },
  budget: { label: 'Earth’s energy budget', route: '#/meteorology/radiation?tab=budget' },
  radiation: { label: 'Sunlight, heat and greenhouse', route: '#/meteorology/radiation' },
  iceages: { label: 'Ice ages and the orbit', route: '#/meteorology/iceages' },
  atlas: { label: 'Earth weather atlas', route: '#/meteorology/atlas' },
};

export const CONCEPTS: Concept[] = [
  // ───────────────────────────── Structure ─────────────────────────────
  {
    slug: 'atmosphere-layers',
    title: 'Layers of the atmosphere',
    aliases: ['troposphere', 'stratosphere', 'mesosphere', 'thermosphere', 'atmospheric layers'],
    discipline: 'atmosphere',
    taxonomy: [...STRUCT, 'composition-layers'],
    summary: 'The atmosphere is divided by how temperature changes with height: troposphere, stratosphere, mesosphere and thermosphere.',
    levels: {
      foundational: {
        body: [
          'The air around Earth is sorted into layers according to whether it gets colder or warmer as you go up. We live in the lowest layer, the troposphere, where almost all weather happens and the air usually gets colder with height (which is why mountain tops are cold). Above it the stratosphere warms with height because its ozone absorbs sunlight. Higher still come the mesosphere and the thermosphere.',
        ],
      },
      intermediate: {
        body: [
          'The boundaries (“pauses”) are where the greatest changes in temperature and other properties occur: tropopause, stratopause, mesopause. In the standard atmosphere, temperature in the troposphere falls by 6.5 °C per kilometre, from the surface up to 11 km. The warm stratosphere above a cooling troposphere acts as a lid on rising air, which is why thunderstorm tops spread out at the tropopause.',
        ],
      },
      advanced: {
        body: [
          'Where sunlight is absorbed shapes the profile: ozone absorbs ultraviolet in the stratosphere, and the thin thermosphere absorbs high-energy X-rays and ultraviolet, which heats it. Standard atmospheres average temperature profiles over the whole year and globe; a real profile is unlikely ever to match one exactly.',
        ],
      },
    },
    misconceptions: [
      { claim: 'It gets colder all the way up because you move away from the warm ground.', correction: 'Only in the troposphere and mesosphere. The stratosphere and thermosphere warm with height because they absorb the Sun\'s ultraviolet and X-ray energy.' },
    ],
    prerequisites: [],
    related: ['air-pressure', 'lapse-rates', 'greenhouse-effect'],
    simulations: [],
    views: [V.structure],
    terms: ['troposphere', 'stratosphere', 'tropopause'],
    sources: ['ussa-1976', 'nws-glossary', 'noaa-jetstream-layers', 'ucar-scied-layers', 'ucar-scied-altitude',
      'psu-meteo300-temp-profile', 'psu-meteo3-lesson8'],
  },
  {
    slug: 'air-pressure',
    title: 'Air pressure',
    aliases: ['atmospheric pressure', 'barometric pressure', 'sea-level pressure', 'hectopascal', 'millibar'],
    discipline: 'atmosphere',
    taxonomy: [...STRUCT, 'air-pressure'],
    summary: 'Air pressure at the ground is roughly the weight of the air column above each unit area; standard sea-level pressure is 1013.25 hPa and it falls with height.',
    levels: {
      foundational: {
        body: [
          'Air has weight. Air pressure is roughly the weight of all the air above you pressing down on each unit of area. It drops as you climb, because there is less air, and so less weight, above you.',
          'Standard pressure at sea level is 1013.25 hectopascals (hPa, the same as millibars), or 29.92 inches of mercury.',
        ],
      },
      intermediate: {
        body: [
          'Air thins with height: half of the atmosphere’s molecules lie below about 5.6 km. Weather stations at different heights reduce their readings to the value they would have at sea level, so that maps compare weather, not altitude. Lines of equal sea-level pressure (isobars) then reveal highs and lows.',
        ],
      },
      advanced: {
        body: [
          'In a resting atmosphere the upward and downward pressure forces on each parcel of air balance its weight (hydrostatic balance). Combined with the ideal-gas law this gives a roughly exponential fall of pressure with height.',
        ],
      },
    },
    equations: [
      {
        expr: 'dp/dz = −ρ·g', name: 'Hydrostatic balance',
        variables: [
          { symbol: 'p', meaning: 'air pressure', unit: 'Pa' },
          { symbol: 'z', meaning: 'height', unit: 'm' },
          { symbol: 'ρ', meaning: 'air density', unit: 'kg m⁻³' },
          { symbol: 'g', meaning: 'gravitational acceleration', unit: 'm s⁻²' },
        ],
        validity: 'Holds to a good approximation for nearly all air, though the forces are not always in hydrostatic balance.',
      },
    ],
    misconceptions: [
      { claim: 'Air pressure only pushes downward.', correction: 'Air molecules move in all directions, so air pressure is exerted in all directions, even upward.' },
    ],
    prerequisites: [],
    related: ['pressure-gradient-force', 'atmosphere-layers', 'highs-and-lows'],
    simulations: ['ideal-gas'],
    views: [V.structure],
    terms: ['isobar', 'hectopascal'],
    sources: ['noaa-jetstream-air-pressure', 'ussa-1976', 'psu-meteo3-lesson6', 'psu-meteo300-lesson2'],
  },

  // ───────────────────────────── Motion ─────────────────────────────
  {
    slug: 'pressure-gradient-force',
    title: 'Pressure-gradient force',
    aliases: ['pressure gradient', 'PGF', 'why wind blows'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'pressure-wind'],
    summary: 'Differences in air pressure push air from high toward low pressure; the closer the isobars, the stronger the push.',
    levels: {
      foundational: {
        body: [
          'Wind starts because air pressure is not the same everywhere. Air is pushed from where pressure is higher toward where it is lower, as when air rushes out of a balloon. On a weather map, where the lines of equal pressure (isobars) are packed close together, the push is strong and winds are strong.',
        ],
      },
      intermediate: {
        body: [
          'The pressure-gradient force acts at right angles to the isobars, from high to low. Its strength depends on the pressure gradient: how much the pressure changes over a given distance. On its own it would drive air straight across the isobars, but on a rotating Earth the Coriolis effect turns moving air, and away from the ground the wind ends up blowing nearly along the isobars.',
        ],
      },
      advanced: {
        body: [
          'Per unit mass the force is −(1/ρ)∇p. Horizontal pressure gradients are small, often a tiny fraction of a millibar per mile, yet where isobars are tightly packed they drive strong winds.',
        ],
      },
    },
    equations: [
      {
        expr: 'a = −(1/ρ)·∇p', name: 'Pressure-gradient acceleration',
        variables: [
          { symbol: 'a', meaning: 'acceleration of an air parcel due to pressure differences', unit: 'm s⁻²' },
          { symbol: 'ρ', meaning: 'air density', unit: 'kg m⁻³' },
          { symbol: '∇p', meaning: 'pressure gradient (change of pressure per unit distance)', unit: 'Pa m⁻¹' },
        ],
        validity: 'A term of the momentum equation; the minus sign means the force moves air from high toward low pressure.',
      },
    ],
    misconceptions: [
      { claim: 'Wind blows straight from high to low pressure.', correction: 'Only at the very start, before the Coriolis force has turned the moving air. Earth’s rotation turns the flow until, above the friction layer, it runs nearly parallel to the isobars.' },
    ],
    prerequisites: ['air-pressure'],
    related: ['coriolis-effect', 'geostrophic-wind', 'highs-and-lows'],
    simulations: ['geostrophic-wind'],
    views: [V.circulation],
    terms: ['isobar', 'pressure-gradient'],
    sources: ['nws-zhu-winds', 'psu-meteo3-lesson6', 'psu-meteo300-lesson10'],
  },
  {
    slug: 'coriolis-effect',
    title: 'Coriolis effect',
    aliases: ['Coriolis force', 'Coriolis deflection', 'Coriolis parameter'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'coriolis-geostrophic'],
    summary: 'Seen from the rotating Earth, moving air and water are deflected to the right in the Northern Hemisphere and to the left in the Southern.',
    levels: {
      foundational: {
        body: [
          'Earth spins, and we spin with it. Something moving over long distances, like wind or an ocean current, appears to curve when watched from the spinning ground, even though nothing pushes it sideways. Try rolling a ball across a turning playground roundabout: it goes straight, but to the people riding it the path looks curved. On Earth the curve is to the right in the Northern Hemisphere and to the left in the Southern.',
        ],
      },
      intermediate: {
        body: [
          'The Coriolis effect is an apparent force that appears because we describe motion relative to a rotating Earth. It acts at right angles to the motion (to the right in the Northern Hemisphere), so it turns the moving air. It is zero at the equator and grows toward the poles, with speed and with travel time, which is why it matters for winds that travel far for long periods but not for small, quick motions.',
        ],
      },
      advanced: {
        body: [
          'For horizontal motion the deflecting acceleration is 2Ωv·sin φ, written using the Coriolis parameter f = 2Ω sin φ. A parcel acted on only by this force moves in an “inertial circle” of radius v/f. The effect dominates when the Rossby number, a parcel’s acceleration divided by the Coriolis force, is much less than 1.',
        ],
      },
    },
    equations: [
      {
        expr: 'a = 2Ω·v·sin φ = f·v', name: 'Coriolis acceleration (horizontal)',
        variables: [
          { symbol: 'a', meaning: 'sideways (Coriolis) acceleration', unit: 'm s⁻²' },
          { symbol: 'Ω', meaning: 'Earth’s rotation rate', unit: 'rad s⁻¹' },
          { symbol: 'v', meaning: 'horizontal speed relative to the ground', unit: 'm s⁻¹' },
          { symbol: 'φ', meaning: 'latitude' },
          { symbol: 'f', meaning: 'Coriolis parameter 2Ω sin φ', unit: 's⁻¹' },
        ],
        validity: 'Horizontal component for horizontal motion; vertical-motion terms are neglected.',
      },
      {
        expr: 'Ro = V / (f·R)', name: 'Rossby number',
        variables: [
          { symbol: 'V', meaning: 'wind speed', unit: 'm s⁻¹' },
          { symbol: 'f', meaning: 'Coriolis parameter', unit: 's⁻¹' },
          { symbol: 'R', meaning: 'radius of curvature of the flow', unit: 'm' },
        ],
        validity: 'Ro ≪ 1: the Coriolis force balances the pressure-gradient force (geostrophic balance). Ro ≫ 1: the Coriolis force is negligible, as in very small-scale motions.',
      },
    ],
    analogy: { text: 'A ball rolled across a turning roundabout looks curved to riders.', limits: 'Unlike on a roundabout, on Earth the effect depends on latitude: it is zero at the equator and grows toward the poles.' },
    misconceptions: [
      { claim: 'The Coriolis effect decides which way a sink or toilet drains.', correction: 'In a sink the speed is too slow and the time too short for Coriolis to show; the basin’s design or leftover swirl from filling sets the direction.' },
      { claim: 'Coriolis is a real push that speeds air up.', correction: 'It is an apparent force that cannot cause motion; acting at right angles to the motion, it only turns the air.' },
    ],
    prerequisites: [],
    related: ['geostrophic-wind', 'pressure-gradient-force', 'global-circulation-cells', 'tropical-cyclones'],
    simulations: ['coriolis', 'geostrophic-wind'],
    views: [V.coriolis],
    terms: ['coriolis-parameter'],
    sources: ['noaa-nos-coriolis', 'humphreys-1920', 'psu-meteo3-lesson6', 'psu-meteo300-lesson10'],
  },
  {
    slug: 'geostrophic-wind',
    title: 'Geostrophic wind',
    aliases: ['geostrophic balance', 'geostrophic flow', 'Buys Ballot’s law', 'Buys Ballot law'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'coriolis-geostrophic'],
    summary: 'Above the friction layer, the pressure-gradient force and the Coriolis effect balance, so the wind blows parallel to the isobars.',
    levels: {
      foundational: {
        body: [
          'High above the ground, wind does not blow straight from high to low pressure. The push toward low pressure is balanced by Earth’s turning effect, so the air ends up flowing along the lines of equal pressure. In the Northern Hemisphere, with your back to the wind, low pressure is on your left.',
        ],
      },
      intermediate: {
        body: [
          'Geostrophic balance means two forces cancel: the pressure-gradient force (toward low pressure) and the Coriolis force (at right angles to the motion). The resulting wind runs parallel to the isobars, faster where they are closer together. Near the surface, friction slows the wind, which weakens the Coriolis force, so the flow crosses the isobars at an angle toward low pressure.',
        ],
        steps: [
          'Air starts moving toward low pressure.',
          'Coriolis turns it (right in the Northern Hemisphere) more as it speeds up.',
          'It settles where the Coriolis force exactly opposes the pressure-gradient force: flow along the isobars.',
          'Near the ground, friction slows it and tips it back across the isobars toward low pressure.',
        ],
      },
      advanced: {
        body: [
          'The geostrophic speed is the pressure gradient divided by ρf. It is a good approximation for straight flow well above the surface (small Rossby number), but not in the friction layer or in curved flow, where the gradient wind differs from it.',
        ],
      },
    },
    equations: [
      {
        expr: 'V_g = (1/(ρ·f))·|∂p/∂n|', name: 'Geostrophic wind speed',
        variables: [
          { symbol: 'V_g', meaning: 'geostrophic wind speed', unit: 'm s⁻¹' },
          { symbol: 'ρ', meaning: 'air density', unit: 'kg m⁻³' },
          { symbol: 'f', meaning: 'Coriolis parameter 2Ω sin φ', unit: 's⁻¹' },
          { symbol: '∂p/∂n', meaning: 'pressure change per distance in the n direction, at right angles to the wind and toward its left', unit: 'Pa m⁻¹' },
        ],
        validity: 'Straight flow well above the surface, where friction does not matter.',
      },
    ],
    analogy: { text: 'A skier traversing across a slope rather than heading straight downhill.', limits: 'The skier chooses the path; the wind is held on its path by a force balance, and with friction it does drift across the isobars toward low pressure.' },
    misconceptions: [
      { claim: 'Winds blow directly into low-pressure centres.', correction: 'Aloft they circle the low along the isobars; only near the surface does friction let them spiral inward at an angle.' },
    ],
    prerequisites: ['pressure-gradient-force', 'coriolis-effect'],
    related: ['highs-and-lows', 'jet-stream'],
    simulations: ['geostrophic-wind'],
    views: [V.circulation, V.coriolis],
    terms: ['geostrophic-balance', 'isobar'],
    sources: ['nws-zhu-winds', 'psu-meteo3-lesson6', 'psu-meteo300-lesson10'],
  },
  {
    slug: 'highs-and-lows',
    title: 'Highs, lows and surface winds',
    aliases: ['high pressure', 'low pressure', 'anticyclone', 'depression', 'cyclonic circulation'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'pressure-wind'],
    summary: 'Air circulates around low and high pressure centres; near the surface it spirals into lows (rising, cloudy) and out of highs (sinking, fair).',
    levels: {
      foundational: {
        body: [
          'Weather maps show highs and lows: a low marks an air column that weighs less than the columns around it, a high a column on the heavy side. Around a low, near the ground, air spirals inward and rises; the uplifted air cools, clouds form, and it might rain or snow. Around a high, air sinks and spreads out; sinking air warms and dries, which tends to clear clouds and bring dry, bright weather. Think of a low as a slow drain where air gathers and is pushed up.',
        ],
      },
      intermediate: {
        body: [
          'In the Northern Hemisphere surface winds blow counterclockwise around lows and clockwise around highs. Surface friction makes the wind cross the isobars, converging into lows and diverging out of highs. Converging air must go up, diverging air is replaced from above, which links surface pressure patterns to vertical motion and cloud.',
        ],
      },
      advanced: {
        body: [
          'Above the boundary layer, turbulent drag is not generally important and geostrophic and gradient flows describe the wind well. In the boundary layer, turbulent drag (usually called friction) opposes the wind; because the Coriolis force depends on wind speed, the slowed wind is turned across the isobars toward low pressure, typically at about 30°.',
          'Mass conservation ties this to vertical motion. Density at a given height changes little with time, so the flow is nearly non-divergent and horizontal convergence must be balanced by vertical stretching (equation below). Vertical velocity is close to zero at the ground and at the tropopause, so surface convergence into a low goes with rising air and divergence aloft, and surface divergence out of a high goes with sinking air and convergence aloft.',
          'Rising air does not by itself lower surface pressure, because that air is still in the column. A low deepens only while divergence aloft removes more mass than low-level convergence adds; a high strengthens while convergence aloft exceeds surface divergence. Composites of surface analysis, satellite and radar show the result: precipitation mainly with lows, and highs largely free of significant cloud.',
        ],
      },
    },
    equations: [
      {
        expr: '∂w/∂z = −∇H·U_H', name: 'Continuity: horizontal divergence and vertical motion',
        variables: [
          { symbol: 'w', meaning: 'vertical velocity (positive upward)', unit: 'm s⁻¹' },
          { symbol: 'z', meaning: 'height', unit: 'm' },
          { symbol: '∇H·U_H', meaning: 'horizontal divergence of the wind (negative = convergence)', unit: 's⁻¹' },
        ],
        validity: 'From mass conservation, assuming the density at each height does not change with time (which Penn State notes is a good approximation), and w ≈ 0 at the ground and the tropopause.',
      },
    ],
    analogy: { text: 'A low is like a drain where air gathers and is forced upward.', limits: 'A drain pulls water down; in a low, converging air cannot go down, so it goes up.' },
    misconceptions: [
      { claim: 'High pressure means hot weather.', correction: 'Highs usually mean sinking air that warms as it descends, so clouds evaporate and skies become clear.' },
    ],
    prerequisites: ['geostrophic-wind'],
    related: ['mid-latitude-cyclones', 'weather-fronts', 'global-circulation-cells'],
    simulations: ['geostrophic-wind'],
    views: [V.circulation],
    terms: ['isobar', 'anticyclone'],
    sources: ['nws-zhu-winds', 'nws-glossary', 'psu-meteo300-friction', 'psu-meteo300-divergence', 'psu-meteo3-highs-lows-traffic'],
  },
  {
    slug: 'global-circulation-cells',
    title: 'Global circulation: Hadley, Ferrel and polar cells',
    aliases: ['three-cell model', 'Hadley cell', 'Ferrel cell', 'polar cell', 'trade winds', 'westerlies', 'prevailing winds'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'global-circulation'],
    summary: 'Uneven heating plus Earth’s rotation organise the planet’s winds into three circulation cells per hemisphere, giving trade winds and westerlies.',
    levels: {
      foundational: {
        body: [
          'The tropics get more sunshine than the poles. Warm air rises near the equator, spreads toward the poles high up, sinks again in the subtropics, and flows back toward the equator near the ground. Earth’s spin turns these flows into the trade winds of the tropics and the westerly winds of the mid-latitudes. Deserts cluster where the air sinks.',
        ],
      },
      intermediate: {
        body: [
          'The textbook three-cell model has, in each hemisphere, a Hadley cell (tropics), a Ferrel cell (mid-latitudes) and a polar cell. Rising branches bring cloud and rain (the equatorial rain belt); sinking branches bring dry, high-pressure belts (the subtropical highs). Coriolis turns the equatorward surface flow of the Hadley cell into the easterly trade winds, and the poleward surface flow of the Ferrel cell into the westerlies.',
        ],
      },
      advanced: {
        body: [
          'The model is a simplification: the Hadley and polar cells are driven directly by temperature differences, while the Ferrel cell is thermally indirect and exists because of the cells on either side. The zone of strongest sunshine shifts with the seasons, and the uneven spread of land and water breaks the belts into semi-permanent highs and lows.',
        ],
      },
    },
    misconceptions: [
      { claim: 'Air just flows from the hot equator straight to the cold poles at the surface.', correction: 'Rotation prevents a single equator-to-pole cell; the flow breaks into three cells, and at the surface the mid-latitudes have westerlies, not poleward winds.' },
    ],
    prerequisites: ['coriolis-effect', 'atmospheric-convection'],
    related: ['jet-stream', 'highs-and-lows', 'insolation'],
    simulations: ['coriolis'],
    views: [V.circulation, V.atlas],
    terms: ['hadley-cell', 'trade-winds'],
    sources: ['nws-zhu-winds', 'noaa-jetstream-global-circulation', 'psu-meteo7-three-cells'],
  },
  {
    slug: 'jet-stream',
    title: 'Jet streams',
    aliases: ['jet stream', 'polar jet', 'subtropical jet', 'jetstream'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'global-circulation'],
    summary: 'Jet streams are narrow bands of strong westerly wind near the top of the troposphere, along boundaries between warm and cold air.',
    levels: {
      foundational: {
        body: [
          'Jet streams are fast “rivers” of wind high up, typically around 9,100 m (30,000 ft). They mostly blow from west to east and snake north and south along the boundary between cold polar air and warmer air. Flights from the West Coast to the East Coast of the U.S. are often quicker than the return trip because the jet stream gives them a tailwind.',
        ],
      },
      intermediate: {
        body: [
          'Each hemisphere has a polar jet, roughly between 50° and 60° latitude, and a subtropical jet near 30°. Jets are strongest in winter, when the boundaries between hot and cold air are most pronounced, and they “follow the Sun”, moving poleward in spring and toward the equator in autumn. Their west-to-east flow is why weather systems tend to move from west to east across the middle latitudes.',
          'Why they are westerly: air moving poleward keeps its eastward momentum while the ground under it moves more slowly, so relative to the ground it races eastward (a Coriolis effect).',
        ],
      },
      advanced: {
        body: [
          'In geostrophic balance, the wind increases with height where there is a horizontal temperature gradient (thermal wind). Strong horizontal temperature contrasts therefore produce the strongest upper-level winds, around 30° and 50°–60° latitude. Simplification: the thermal-wind relation is a balance statement; the jet’s actual shape comes from complex interactions of pressure systems, warm and cold air and the seasons.',
        ],
      },
    },
    equations: [
      {
        expr: '∂u_g/∂ln p = (R/f)·(∂T/∂y)_p', name: 'Thermal wind (zonal component, pressure coordinates)',
        variables: [
          { symbol: 'u_g', meaning: 'west-to-east geostrophic wind', unit: 'm s⁻¹' },
          { symbol: 'p', meaning: 'pressure', unit: 'Pa' },
          { symbol: 'R', meaning: 'gas constant for dry air', unit: 'J kg⁻¹ K⁻¹' },
          { symbol: 'f', meaning: 'Coriolis parameter', unit: 's⁻¹' },
          { symbol: 'T', meaning: 'absolute temperature', unit: 'K' },
          { symbol: 'y', meaning: 'northward distance', unit: 'm' },
        ],
        validity: 'Geostrophic and hydrostatic balance (large-scale flow in the free atmosphere); the thermal wind blows with cold air on its left in the Northern Hemisphere.',
      },
    ],
    misconceptions: [
      { claim: 'There is one jet stream that stays in one place.', correction: 'There are polar and subtropical jets in each hemisphere; they meander, split at times and shift with the seasons.' },
    ],
    openQuestions: ['How a warming Arctic affects the waviness of the polar jet is an active research question with conflicting results.'],
    prerequisites: ['geostrophic-wind', 'global-circulation-cells'],
    related: ['thermal-wind', 'weather-fronts', 'mid-latitude-cyclones'],
    simulations: ['jet-stream'],
    views: [V.circulation],
    terms: ['jet-core'],
    sources: ['noaa-jetstream-jet-stream', 'nws-zhu-winds', 'psu-meteo300-thermal-wind', 'psu-meteo300-lesson10',
      'psu-meteo300-lesson2', 'psu-meteo3-upper-air', 'nsidc-ask-sea-ice-weather'],
  },
  {
    slug: 'thermal-wind',
    title: 'Thermal wind',
    aliases: ['thermal wind balance', 'thermal wind relation', 'vertical wind shear'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'global-circulation'],
    summary: 'Where temperature changes across a region, the geostrophic wind must change with height; that difference between two levels is the thermal wind.',
    levels: {
      foundational: {
        body: [
          'Cold air is denser than warm air, so any given air pressure is found at a lower altitude over cold regions than over warm ones. The tropics are warmer than the poles, so at any fixed height the pressure is higher toward the tropics. That pressure difference pushes air toward the poles, and Earth’s rotation turns it to the right in the Northern Hemisphere, so in mid-latitudes the upper winds blow mostly from the west.',
          'Where the temperature contrast is greatest, the winds aloft are strongest: jet streams follow the boundaries between hot and cold air, and they are strongest in winter, when those boundaries are sharpest.',
        ],
      },
      intermediate: {
        body: [
          'The thermal wind is not really a wind; it is the difference between the geostrophic winds at two heights (the upper one minus the lower one). It blows parallel to the thickness lines of the layer, which mark its average temperature, with cold air on the left in the Northern Hemisphere; in the Southern Hemisphere the warm air is on the left. The closer together the thickness lines, the stronger the thermal wind.',
          'If the geostrophic wind turns counterclockwise with height (backing), cold air is being carried in; if it turns clockwise (veering), warm air is being carried in.',
        ],
      },
      advanced: {
        body: [
          'Combining geostrophic balance, the hydrostatic equation and the ideal gas law gives the thermal wind equations below, written with pressure as the vertical coordinate. They hold where the geostrophic and hydrostatic approximations are valid, which is the case for large-scale flow in the free atmosphere.',
          'Their power is that temperature measurements alone, which are relatively easy to make, give the change of the horizontal wind with height.',
        ],
      },
    },
    equations: [
      {
        expr: '∂u_g/∂ln p = (R/f)·(∂T/∂y)_p ;  ∂v_g/∂ln p = −(R/f)·(∂T/∂x)_p', name: 'Thermal wind equations (pressure coordinates)',
        variables: [
          { symbol: 'u_g, v_g', meaning: 'eastward and northward components of the geostrophic wind', unit: 'm s⁻¹' },
          { symbol: 'p', meaning: 'pressure (vertical coordinate)', unit: 'Pa' },
          { symbol: 'R', meaning: 'gas constant for air in the ideal gas law', unit: 'J kg⁻¹ K⁻¹' },
          { symbol: 'f', meaning: 'Coriolis parameter', unit: 's⁻¹' },
          { symbol: 'T', meaning: 'temperature', unit: 'K' },
          { symbol: 'x, y', meaning: 'eastward and northward distance on a pressure surface', unit: 'm' },
        ],
        validity: 'Geostrophic and hydrostatic approximations valid: large-scale flow in the free atmosphere.',
      },
    ],
    misconceptions: [
      { claim: 'The thermal wind is a wind caused by heating, like a sea breeze.', correction: 'It is not really a wind: it is the difference between the geostrophic winds at two heights, set by the horizontal temperature gradient.' },
    ],
    prerequisites: ['geostrophic-wind', 'air-pressure'],
    related: ['jet-stream', 'weather-fronts', 'global-circulation-cells'],
    simulations: ['jet-stream'],
    views: [V.circulation],
    terms: ['geostrophic-balance'],
    sources: ['psu-meteo300-thermal-wind', 'nws-glossary-thermal-wind', 'noaa-jetstream-constant-pressure', 'noaa-jetstream-jet-stream', 'psu-meteo300-lesson2', 'psu-meteo300-lesson10'],
  },
  {
    slug: 'atmospheric-convection',
    title: 'Convection in the atmosphere',
    aliases: ['convection', 'thermals', 'Rayleigh–Bénard convection', 'convection cells'],
    discipline: 'atmosphere',
    taxonomy: [...MOTION, 'convection'],
    summary: 'Convection is heat carried by moving fluid: warm, less dense air rises and cooler air sinks, building thermals, cumulus clouds and storms.',
    levels: {
      foundational: {
        body: [
          'Convection is heat being carried by the movement of a fluid. In the kitchen, convection shows up as the circulation that develops in a pot of boiling liquid. Air does the same. Sun-warmed ground heats the air above it, forming a bubble of air warmer than its surroundings, and the bubble rises. If it rises high enough, it forms puffy cumulus clouds.',
        ],
      },
      intermediate: {
        body: [
          'Rising air expands and cools. Whether convection keeps going depends on stability: if a rising bubble stays warmer than its surroundings it keeps rising. Condensing water vapour releases latent heat, which slows the cooling of rising air and helps it stay buoyant for longer. Large convection currents, covering large parts of the Earth, are responsible for many weather patterns in the troposphere.',
        ],
      },
      advanced: {
        body: [
          'In a fluid layer heated from below, convection begins when the Rayleigh number reaches a critical value of 1708. In the atmosphere, meteorologists judge whether air will keep rising by comparing rising parcels with the environmental lapse rate.',
        ],
      },
    },
    equations: [
      {
        expr: 'Ra = g·α·ΔT·d³ / (ν·κ)', name: 'Rayleigh number',
        variables: [
          { symbol: 'g', meaning: 'gravitational acceleration', unit: 'm s⁻²' },
          { symbol: 'α', meaning: 'thermal expansion coefficient', unit: 'K⁻¹' },
          { symbol: 'ΔT', meaning: 'temperature difference across the layer', unit: 'K' },
          { symbol: 'd', meaning: 'layer depth', unit: 'm' },
          { symbol: 'ν', meaning: 'kinematic viscosity', unit: 'm² s⁻¹' },
          { symbol: 'κ', meaning: 'thermal diffusivity', unit: 'm² s⁻¹' },
        ],
        validity: 'Onset at Ra_c = 1708 for a fluid layer heated from below (laboratory Rayleigh–Bénard set-up).',
      },
    ],
    misconceptions: [
      { claim: 'Heat rises.', correction: 'Warm air rises because it is less dense than the cooler air around it, which makes it buoyant; the air moves and carries the heat with it. Heat also moves by conduction and by radiation.' },
    ],
    prerequisites: [],
    related: ['air-parcel', 'atmospheric-stability', 'thunderstorms', 'cloud-formation'],
    simulations: ['parcel-lifting'],
    views: [V.convection],
    terms: ['thermal-column'],
    sources: ['rayleigh-1916', 'koschmieder-1988', 'noaa-jetstream-heat-transfer', 'psu-meteo3-lesson8',
      'umd-trend-rayleigh-benard'],
  },

  // ───────────────────────────── Moisture and stability ─────────────────────────────
  {
    slug: 'air-parcel',
    title: 'Air parcels',
    aliases: ['parcel theory', 'air parcel', 'rising parcel', 'adiabatic process'],
    discipline: 'atmosphere',
    taxonomy: [...MOIST, 'humidity-stability'],
    summary: 'An air parcel is an idealised bubble of air that does not mix with its surroundings; rising, its pressure matches the air around it and its temperature changes.',
    levels: {
      foundational: {
        body: [
          'Meteorologists imagine a “parcel”: a bubble of air, like an invisible balloon, that moves up or down without mixing with the air around it. As a parcel rises, the pressure around it falls and its temperature falls through adiabatic expansion. As it sinks it is squeezed and warms.',
        ],
      },
      intermediate: {
        body: [
          'In the adiabatic assumption a parcel exchanges no energy with its surroundings (Q = 0), so its temperature changes adiabatically. Unsaturated parcels cool at the dry adiabatic lapse rate. Once cooled to their dew point, vapour condenses (at the lifting condensation level, roughly cloud base) and the released latent heat slows the cooling. A parcel that becomes cooler than its surroundings is negatively buoyant and slows to a halt.',
        ],
      },
      advanced: {
        body: [
          'Parcel theory applies the first law of thermodynamics with no energy exchange (Q = 0), while the parcel’s pressure adjusts at once to that of its surroundings. With the ideal-gas law this gives Poisson’s relation, T·p^(−Rd/cp) = constant, usually written as the potential temperature θ: the temperature the parcel would have if brought to 1000 hPa. θ is unchanged in dry adiabatic motion; adding hydrostatic balance gives the dry adiabatic lapse rate Γd = g/cp ≈ 9.8 K per km.',
          'Below cloud a rising parcel keeps its water-vapour mixing ratio, so on a thermodynamic diagram its temperature follows a dry adiabat and its dew point a line of constant mixing ratio; where they meet is the lifting condensation level. Above it the parcel follows a moist adiabat, cooling more slowly because condensation releases latent heat.',
          'Simplifications: real updrafts mix with surrounding drier air (entrainment); evaporating cloud drops then cool the mixture and reduce its buoyancy, which pure parcel theory leaves out. A cloud also needs a relative humidity a few tenths of a percent above 100 %, which parcel calculations usually round to 100 %. In practice parcels are lifted on skew-T diagrams plotted from radiosonde soundings of temperature and dew point.',
        ],
      },
    },
    equations: [
      {
        expr: 'θ = T·(p₀/p)^(Rd/cp)', name: 'Potential temperature (Poisson relation)',
        variables: [
          { symbol: 'θ', meaning: 'potential temperature', unit: 'K' },
          { symbol: 'T', meaning: 'parcel temperature', unit: 'K' },
          { symbol: 'p', meaning: 'parcel pressure', unit: 'hPa' },
          { symbol: 'p₀', meaning: 'reference pressure, 1000 hPa', unit: 'hPa' },
          { symbol: 'Rd/cp', meaning: 'gas constant of dry air over its specific heat at constant pressure (0.286)' },
        ],
        validity: 'Adiabatic (no heat exchange) motion of unsaturated air; not conserved once condensation releases latent heat.',
      },
      {
        expr: 'θe ≈ θ + lv·w / cp', name: 'Equivalent potential temperature (approximate)',
        variables: [
          { symbol: 'θe', meaning: 'equivalent potential temperature', unit: 'K' },
          { symbol: 'θ', meaning: 'potential temperature', unit: 'K' },
          { symbol: 'lv', meaning: 'latent heat of vaporisation', unit: 'J kg⁻¹' },
          { symbol: 'w', meaning: 'water-vapour mixing ratio', unit: 'kg kg⁻¹' },
          { symbol: 'cp', meaning: 'specific heat of air at constant pressure', unit: 'J kg⁻¹ K⁻¹' },
        ],
        validity: 'Approximation; θe is conserved when an air parcel undergoes an adiabatic process.',
      },
    ],
    analogy: { text: 'An invisible balloon carried up or down that never trades heat or air with its surroundings.', limits: 'Real rising air mixes with its surroundings (entrainment), which makes real clouds weaker than simple parcel theory predicts.' },
    prerequisites: ['air-pressure'],
    related: ['lapse-rates', 'atmospheric-stability', 'humidity-and-dew-point'],
    simulations: ['parcel-lifting'],
    views: [V.stability],
    terms: ['parcel', 'lifting-condensation-level'],
    sources: ['nws-glossary', 'nws-btv-lcl', 'psu-meteo300-adiabatic', 'psu-meteo300-skewt', 'psu-meteo3-single-cell'],
  },
  {
    slug: 'lapse-rates',
    title: 'Lapse rates',
    aliases: ['lapse rate', 'dry adiabatic lapse rate', 'moist adiabatic lapse rate', 'environmental lapse rate', 'DALR', 'MALR', 'ELR'],
    discipline: 'atmosphere',
    taxonomy: [...MOIST, 'humidity-stability'],
    summary: 'A lapse rate is how fast temperature falls with height: rising dry air cools about 9.8 °C per km; saturated air cools more slowly.',
    levels: {
      foundational: {
        body: [
          'A lapse rate is how quickly temperature drops as you go up. There are two kinds to keep apart. One describes the air that is already there (the environment), measured by weather balloons. The other describes a bubble of air that is rising: dry rising air cools by about 9.8 °C for every kilometre it climbs. Comparing the two tells forecasters whether air will keep rising and build clouds.',
        ],
      },
      intermediate: {
        body: [
          'Dry adiabatic lapse rate (DALR): about 9.8 °C per km, for unsaturated rising or sinking air. Moist (saturated) adiabatic lapse rate: smaller, because condensation releases latent heat; it is not constant but averages about 6 °C per km. Environmental lapse rate: whatever the actual atmosphere has on the day, varying from time to time and place to place. The standard atmosphere uses 6.5 °C per km from the surface to 11 km.',
        ],
      },
      advanced: {
        body: [
          'The DALR follows from the adiabatic (Poisson) relation between temperature and pressure together with hydrostatic balance: Γd = g/cp. The moist rate depends on how much vapour condenses, so it is not constant but varies with the parcel’s temperature and pressure. Environmental lapse rates are usually measured with radiosondes.',
        ],
      },
    },
    equations: [
      {
        expr: 'Γd = −dT/dz = g / cp', name: 'Dry adiabatic lapse rate',
        variables: [
          { symbol: 'Γd', meaning: 'dry adiabatic lapse rate', unit: 'K m⁻¹' },
          { symbol: 'T', meaning: 'parcel temperature', unit: 'K' },
          { symbol: 'z', meaning: 'height', unit: 'm' },
          { symbol: 'g', meaning: 'gravitational acceleration', unit: 'm s⁻²' },
          { symbol: 'cp', meaning: 'specific heat of dry air at constant pressure', unit: 'J kg⁻¹ K⁻¹' },
        ],
        validity: 'Unsaturated air, adiabatic (no heat exchange), hydrostatic environment. NWS gives about 9.8 °C per km.',
      },
    ],
    misconceptions: [
      { claim: 'The lapse rate is a fixed property of the atmosphere.', correction: 'Only the dry adiabatic rate is a constant; even the moist rate depends on temperature and pressure. The environmental lapse rate changes from day to day and even inverts (temperature inversions).' },
    ],
    prerequisites: ['air-parcel'],
    related: ['atmospheric-stability', 'atmosphere-layers'],
    simulations: ['parcel-lifting'],
    views: [V.stability, V.structure],
    terms: ['lapse-rate', 'dry-adiabatic-lapse-rate', 'moist-adiabatic-lapse-rate', 'environmental-lapse-rate', 'temperature-inversion'],
    sources: ['faa-weather-theory', 'ussa-1976', 'humphreys-1920', 'nws-glossary-lapse-rate', 'nws-glossary-inversion',
      'psu-meteo3-lesson8', 'psu-meteo300-lesson2', 'psu-meteo300-temp-profile'],
  },
  {
    slug: 'atmospheric-stability',
    title: 'Atmospheric stability',
    aliases: ['stable air', 'unstable air', 'conditional instability', 'stability'],
    discipline: 'atmosphere',
    taxonomy: [...MOIST, 'humidity-stability'],
    summary: 'Air is unstable when a lifted parcel ends up warmer than its surroundings and keeps rising; stable when it ends up cooler and sinks back.',
    levels: {
      foundational: {
        body: [
          'Stability is about what happens to air that gets a nudge upward. If, after being nudged upward, a parcel is colder and denser than the air around it, it sinks back to where it started: the layer is stable. If it is warmer and lighter than its surroundings, it keeps accelerating upward: the layer is unstable, and thunderstorms need parcels like this. Like a ball in a bowl (stable) versus a ball balanced on a hill (unstable).',
        ],
      },
      intermediate: {
        body: [
          'Compare the environmental lapse rate with the parcel rates. Environment cooling faster than the dry rate: absolutely unstable. Slower than the moist rate: absolutely stable. In between: conditionally unstable, because the fate of a rising parcel depends on whether it cools to the point of net condensation. Inversions are layers where temperature rises with height; a morning inversion forms when night-time radiation loss cools the surface.',
        ],
      },
      advanced: {
        body: [
          'Stability describes the response to a small vertical displacement from equilibrium. A dry parcel lifted by Δz cools along the dry adiabat while the environment cools at its own rate Γenv; the difference in virtual temperature (temperature corrected for humidity) sets the buoyant acceleration B (equation below). If Γenv < Γd, B opposes the displacement and the layer is statically stable; if Γenv > Γd it reinforces it and the layer is unstable. The stability of a layer depends on how the environmental potential temperature changes with height. A displaced stable parcel overshoots and oscillates about its level until friction damps it.',
          'Saturated parcels cool more slowly, at a rate that depends on how much vapour condenses (about 6 °C per km is a typical average), so layers whose lapse rate lies between the moist and dry rates are conditionally unstable. Warming the bottom of a layer or cooling its top steepens its lapse rate and destabilises it. The troposphere always has a capping temperature inversion: the stratosphere.',
          'Skew-T soundings are used to lift a parcel; CAPE is the positive area on a sounding, between the parcel and environmental temperature. Soundings are generally available only twice a day (00Z and 12Z), the weather can change a lot between them, and the wind blows the balloon downstream.',
        ],
      },
    },
    equations: [
      {
        expr: 'B = g·(Γenv − Γd)·Δz / Tv', name: 'Buoyancy of a displaced dry parcel',
        variables: [
          { symbol: 'B', meaning: 'buoyant acceleration of the parcel (positive upward)', unit: 'm s⁻²' },
          { symbol: 'g', meaning: 'gravitational acceleration', unit: 'm s⁻²' },
          { symbol: 'Γenv', meaning: 'environmental lapse rate', unit: 'K m⁻¹' },
          { symbol: 'Γd', meaning: 'dry adiabatic lapse rate (about 9.8 K km⁻¹)', unit: 'K m⁻¹' },
          { symbol: 'Δz', meaning: 'vertical displacement of the parcel', unit: 'm' },
          { symbol: 'Tv', meaning: 'virtual temperature of the environment', unit: 'K' },
        ],
        validity: 'Small displacement of an unsaturated parcel moving adiabatically, with the parcel at the same pressure as a hydrostatic environment. The derivation applies to a dry parcel moving along the dry adiabatic lapse rate.',
      },
    ],
    analogy: { text: 'A ball in a bowl returns when nudged (stable); a ball on a hilltop rolls away (unstable).', limits: 'Unlike a ball, an air parcel\'s stability depends on moisture, because condensation releases energy that offsets some of the cooling as the parcel rises.' },
    prerequisites: ['lapse-rates'],
    related: ['thunderstorms', 'atmospheric-convection', 'cloud-formation'],
    simulations: ['parcel-lifting'],
    views: [V.stability],
    terms: ['environmental-lapse-rate', 'temperature-inversion'],
    sources: ['nws-glossary', 'humphreys-1920', 'psu-meteo300-stability', 'psu-meteo3-stability-test', 'nws-zhu-skewt'],
  },
  {
    slug: 'humidity-and-dew-point',
    title: 'Humidity and dew point',
    aliases: ['relative humidity', 'dew point', 'dewpoint', 'saturation', 'vapour pressure', 'vapor pressure'],
    discipline: 'atmosphere',
    taxonomy: [...MOIST, 'humidity-stability'],
    summary: 'Relative humidity compares the water vapour in air with the amount at saturation at that temperature; the dew point is where the air would saturate.',
    levels: {
      foundational: {
        body: [
          'Air contains water vapour, water in gas form. In warm air, more water vapour is needed before water drops can form than in cold air. Relative humidity, given as a percentage, says how close the air is to saturation. The dew point is the temperature the air would have to cool to for its water vapour to condense; this is why drops form on the cold outside of a cup holding a cold drink.',
        ],
      },
      intermediate: {
        body: [
          'Relative humidity ≈ actual vapour pressure ÷ saturation vapour pressure. Relative humidity falls during a warm afternoon and rises at night even when the amount of water vapour stays the same, because it depends on temperature. The dew point, by contrast, is an absolute measure of the water vapour present, so forecasters use it to judge how muggy the air feels.',
        ],
      },
      advanced: {
        body: [
          'The integrated Clausius–Clapeyron equation below gives saturation vapour pressure over liquid water. Inverting e = e_s(Td) gives the dew point Td. Validity: over liquid water; over ice the same form applies with different constants.',
        ],
      },
    },
    equations: [
      {
        expr: 'e_s = e_so·exp[(6808 K)(1/T_o − 1/T) − 5.09·ln(T/T_o)],  T_o = 273 K, e_so = 6.11 hPa;  RH ≈ e / e_s', name: 'Saturation vapour pressure (Clausius–Clapeyron) and relative humidity',
        variables: [
          { symbol: 'e_s', meaning: 'saturation vapour pressure', unit: 'hPa' },
          { symbol: 'T', meaning: 'air temperature', unit: 'K' },
          { symbol: 'e', meaning: 'actual vapour pressure (e_s evaluated at the dew point)', unit: 'hPa' },
          { symbol: 'RH', meaning: 'relative humidity (fraction; × 100 for %)' },
        ],
        validity: 'Over liquid water; T in kelvin. Ice uses different constants.',
      },
    ],
    misconceptions: [
      { claim: '100 % humidity means it must be raining.', correction: 'Saturation means condensation can start (dew, fog, cloud); cloud drops are much smaller than raindrops and cannot grow large enough to fall by condensation alone.' },
      { claim: 'Low relative humidity in winter means the air is wet but cold.', correction: 'Warming air without adding water vapour widens the gap between temperature and dew point, so its relative humidity falls.' },
    ],
    prerequisites: [],
    related: ['air-parcel', 'cloud-formation'],
    simulations: [],
    views: [V.humidity],
    terms: ['dew-point', 'relative-humidity'],
    sources: ['nws-epz-vapour', 'nws-glossary-relative-humidity', 'psu-meteo3-lesson4', 'psu-meteo300-lesson3',
      'psu-meteo3-lesson8'],
  },
  {
    slug: 'cloud-formation',
    title: 'How clouds form',
    aliases: ['clouds', 'cloud formation', 'condensation', 'cloud types', 'precipitation'],
    discipline: 'atmosphere',
    taxonomy: [...MOIST, 'clouds-precipitation'],
    summary: 'Clouds form when air cools to its dew point, usually by rising, and vapour condenses on tiny particles into droplets or ice crystals.',
    levels: {
      foundational: {
        body: [
          'A cloud is a crowd of tiny water droplets or ice crystals floating in the air. Clouds form when air is cooled enough that its water vapour condenses into droplets or ice crystals. Air usually cools by rising: over a warm patch of ground, up a mountain, or over a wedge of colder air at a front.',
        ],
      },
      intermediate: {
        body: [
          'Lifting mechanisms: convection (heated ground), orographic lift (mountains), frontal lift and convergence into lows. Water vapour condenses onto small particles (condensation nuclei). Cloud droplets are too small to fall; precipitation needs growth, either by droplets colliding and merging (coalescence) or by ice crystals growing at the expense of droplets in mixed clouds (the ice-crystal process).',
        ],
      },
      advanced: {
        body: [
          'A cloud forms only when air becomes supersaturated, with relative humidity slightly above 100 %. Air gets there by radiative cooling or mixing (both at constant pressure) or by adiabatic uplift. Drops form on aerosol particles because two effects compete in the equilibrium vapour pressure over a small solution drop: surface curvature raises it (Kelvin effect, ∝ 1/r) and dissolved solute lowers it (Raoult effect, ∝ 1/r³). Combining them gives each particle a Köhler curve, whose peak is the critical supersaturation, reached at the critical radius for activation into a cloud drop.',
          'Condensation alone yields cloud drops of about 20 µm radius or less, which fall only about 1.3 cm s⁻¹. Precipitation needs faster growth. In warm (all-liquid) clouds, larger drops sweep up smaller ones by collision–coalescence (equation below). In mixed-phase clouds the vapour pressure over supercooled water exceeds that over ice, so ice crystals grow while the drops evaporate (the Bergeron-Findeisen process). Supercooled drops need ice nuclei to freeze until about −40 °C, where they freeze on their own.',
          'Clouds are observed by satellite in reflected visible light and in the 10.2–11.2 µm infrared window, where higher, colder cloud tops emit less and appear brighter. For cloud formed by forced ascent, the lifting condensation level computed from a sounding is a reasonable estimate of cloud base.',
        ],
      },
    },
    equations: [
      {
        expr: 'dm_L/dt = π·(r_L + r_s)²·E_c·(v_L − v_s)·LWC', name: 'Growth by collision–coalescence',
        variables: [
          { symbol: 'm_L', meaning: 'mass of the large falling drop', unit: 'kg' },
          { symbol: 't', meaning: 'time', unit: 's' },
          { symbol: 'r_L, r_s', meaning: 'radii of the large drop and of the small drops it collects', unit: 'm' },
          { symbol: 'E_c', meaning: 'collision–coalescence (collection) efficiency, fraction of the geometric area actually swept' },
          { symbol: 'v_L, v_s', meaning: 'fall speeds of the large and small drops', unit: 'm s⁻¹' },
          { symbol: 'LWC', meaning: 'liquid water content of the cloud', unit: 'kg m⁻³' },
        ],
        validity: 'One large drop falling through a population of smaller, slower drops; E_c is below 1 because small drops can follow the airflow around the large drop.',
      },
    ],
    prerequisites: ['humidity-and-dew-point', 'air-parcel'],
    related: ['atmospheric-stability', 'weather-fronts', 'thunderstorms'],
    simulations: ['parcel-lifting'],
    views: [V.clouds, V.rain],
    terms: ['lifting-condensation-level', 'dew-point'],
    sources: ['nws-zhu-clouds', 'nws-btv-lcl', 'psu-meteo300-supersaturation', 'psu-meteo300-koehler', 'psu-meteo300-collision', 'psu-meteo300-bergeron', 'psu-meteo300-remote-sensing'],
  },

  // ───────────────────────────── Weather systems ─────────────────────────────
  {
    slug: 'air-masses',
    title: 'Air masses',
    aliases: ['air mass', 'maritime polar', 'continental tropical', 'cP', 'mT', 'source region'],
    discipline: 'atmosphere',
    taxonomy: [...WX, 'air-masses-fronts'],
    summary: 'An air mass is a huge body of air with fairly uniform temperature and humidity, set by the region where it formed.',
    levels: {
      foundational: {
        body: [
          'An air mass is a large body of air, several hundred to a couple of thousand miles across, with fairly uniform temperature and humidity. An air mass takes on the character of the surface where it formed: the longer it stays over its source region, the more likely it acquires the properties of the surface below. When a new air mass arrives, the weather changes, like opening a door from a heated room onto a winter street.',
        ],
      },
      intermediate: {
        body: [
          'Air masses are labelled by moisture, c (continental, dry) or m (maritime, moist), and temperature, A (arctic), P (polar) or T (tropical): cP, mP, mT, cT and so on. As they move they are modified: cold, dry arctic air crossing a warm ocean picks up moisture and becomes maritime polar. Where air masses meet, their boundaries are fronts.',
        ],
      },
      advanced: {
        body: [
          'Air masses span several hundred to a couple of thousand miles, with small horizontal gradients of temperature and dew point. To take on the character of a source region the air must stay over it long enough for the surface to modify it, which needs light winds; broad light winds surround surface highs, so high-pressure centres mark the cores of air masses (for example the Siberian high over a source region of continental-Arctic air). Boundaries between air masses therefore lie in troughs of lower pressure.',
          'The wet-bulb potential temperature θw does not change when air rises or sinks adiabatically, so a whole air mass can share nearly one θw value, and an 850 hPa map of θw is one indicator of air masses and the fronts between them. These values change only through diabatic processes, such as a cold air mass warming over warmer land or air cooling by radiation at night, which can take days. Because air masses acquire new attributes as they move, a label such as cP describes where the air came from rather than a fixed state.',
        ],
      },
    },
    prerequisites: [],
    related: ['weather-fronts', 'mid-latitude-cyclones'],
    simulations: ['weather-front'],
    views: [V.midlat],
    terms: ['air-mass'],
    sources: ['noaa-jetstream-air-masses', 'psu-meteo3-fronts-pressure', 'psu-meteo300-skewt'],
  },
  {
    slug: 'weather-fronts',
    title: 'Weather fronts',
    aliases: ['front', 'fronts', 'cold front', 'warm front', 'stationary front', 'occluded front', 'dry line'],
    discipline: 'atmosphere',
    taxonomy: [...WX, 'air-masses-fronts'],
    summary: 'A front is the boundary between air masses: cold fronts are steep with narrow showery bands; warm fronts are gentle with widespread layered cloud.',
    levels: {
      foundational: {
        body: [
          'A front is the boundary where two different air masses meet. At a cold front, cold air undercuts warm air and forces it upward abruptly, which can bring a narrow band of showers and thunderstorms. At a warm front, warm air glides gently up over the retreating cold air, typically giving layered cloud and light but widespread precipitation. A front that is not moving is stationary.',
        ],
      },
      intermediate: {
        body: [
          'Denser cold air always wedges underneath. Cold fronts have steep slopes, so lifting is concentrated: narrow bands of showers and thunderstorms. Warm fronts have gentle slopes, so lifting is spread out: widespread layered clouds and precipitation along and to the north of the front. A dry line separates moist air from dry air, as in the central and southern U.S. Plains. Plains.',
        ],
        steps: [
          'Warm front approaches: high cirrostratus, then lowering altostratus, then nimbostratus with precipitation.',
          'Warm sector: after the warm front passes, temperatures tend to increase and the steady rain typically ends.',
          'Cold front passes: brief heavy showers or storms, wind shift, falling temperature and dew point.',
          'Behind the front: cooler, drier, often clearer air.',
        ],
      },
      advanced: {
        body: [
          'On a surface analysis a front is placed from several signatures together. Fronts lie in pressure troughs, so pressure falls to a minimum as one passes; the wind shifts and converges across it; and temperature and dew point change across a narrow frontal zone (the line on the map is a simplification of that zone). A cold front usually lies just west of a thermal ridge of warmer air. The type is judged from the wind on the cold side: cold air advancing means a cold front, retreating a warm front, and by convention a front moving at less than 5 knots is stationary. Gradients of wet-bulb potential temperature are another indicator of fronts.',
          'Fronts are sloping zones. A cold front is steepest in the lowest few hundred metres, about 1 km of rise per 100 km, relaxing to about 1 in 300 higher up, and its frontal zone can reach about 5 km. A warm front has a fairly uniform slope of about 1 in 300: warm air overruns the cold wedge at several centimetres per second, giving layered cloud and light, widespread precipitation, compared with several to tens of metres per second in thunderstorms along a fast-moving cold front. Fronts with rising air on their cold side are anafronts (all conventional warm and stationary fronts); most cold fronts are katafronts, with sinking air behind them.',
        ],
      },
    },
    misconceptions: [
      { claim: 'Cold air pushes warm air out of the way sideways.', correction: 'At fronts the denser air wedges underneath and lifts the lighter air; that lifting is what makes the clouds and rain.' },
    ],
    prerequisites: ['air-masses'],
    related: ['mid-latitude-cyclones', 'cloud-formation', 'jet-stream'],
    simulations: ['weather-front'],
    views: [V.midlat],
    terms: ['cold-front', 'warm-front', 'stationary-front', 'occluded-front', 'dry-line'],
    sources: ['noaa-jetstream-air-masses', 'psu-meteo3', 'psu-meteo3-fronts-pressure', 'psu-meteo3-cold-fronts', 'psu-meteo3-warm-fronts', 'psu-meteo300-skewt'],
  },
  {
    slug: 'mid-latitude-cyclones',
    title: 'Mid-latitude cyclones',
    aliases: ['extratropical cyclone', 'depression', 'low-pressure system', 'frontal cyclone', 'nor’easter'],
    discipline: 'atmosphere',
    taxonomy: [...WX, 'cyclones'],
    summary: 'Mid-latitude cyclones are low-pressure storms that form on fronts between cold and warm air and drive much of the weather from fall to spring.',
    levels: {
      foundational: {
        body: [
          'Outside the tropics, much of the weather from fall to spring comes from swirling low-pressure storms called mid-latitude cyclones. They form along a front separating warm air to the south from cold air to the north. A low brings a warm front and a cold front, and like other weather systems it usually moves from west to east.',
        ],
      },
      intermediate: {
        body: [
          'The classic life cycle: a wave forms on a front, a warm front and a cold front develop, and finally the faster cold front catches the warm front to form an occlusion as the storm matures and then decays. These storms need strong temperature contrasts between air masses to grow, and they move with the west-to-east flow aloft.',
        ],
        steps: [
          'A kink develops on a stationary front when an upper-level low in the jet stream moves over it.',
          'Pressure falls; cyclonic circulation forms with a warm front and a cold front.',
          'The storm deepens; the cold front advances faster than the warm front.',
          'Occlusion: the warm, moist air is removed from the centre of the low; the storm weakens.',
        ],
      },
      advanced: {
        body: [
          'Two ingredients are needed: an upper-level disturbance that produces divergence aloft, and a surface front with a large temperature gradient. When such a disturbance passes over a stationary front, divergence aloft reduces the weight of the air columns and a weak low forms; the circulation around it turns the front into a warm front east of the low and a cold front west of it.',
          'Growth is a positive feedback. Warm advection ahead of the low and cold advection behind it strengthen the upper-level disturbance, which increases divergence aloft, deepens the low and strengthens the advection further; stronger low-level convergence partly offsets this. Wavy (meridional) jet-stream patterns give stronger divergence aloft and favour stronger cyclones than flat (zonal) patterns. The storm decays when the source of upper divergence moves away and when, at occlusion, the low is separated from the strongest temperature gradients. Along the way it carries warm air poleward and cold air equatorward, reducing the temperature contrast between low and high latitudes.',
          'Most mid-latitude cyclones last from a few days to a little more than a week. On infrared satellite images, a mature storm often shows a characteristic comma-shaped cloud pattern.',
        ],
      },
    },
    misconceptions: [
      { claim: 'A cyclone is always a tropical storm.', correction: '“Cyclone” means any closed circulation turning counter-clockwise in the Northern Hemisphere and clockwise in the Southern. Mid-latitude (extratropical) cyclones are fuelled by temperature contrasts; tropical cyclones by warm ocean water.' },
    ],
    prerequisites: ['weather-fronts', 'highs-and-lows'],
    related: ['jet-stream', 'tropical-cyclones'],
    simulations: ['weather-front'],
    views: [V.midlat],
    terms: ['occluded-front'],
    sources: ['psu-meteo3-midlat-cyclone', 'psu-meteo3-upper-air', 'psu-meteo3-highs-lows-traffic', 'nhc-glossary'],
  },
  {
    slug: 'tropical-cyclones',
    title: 'Tropical cyclones (hurricanes and typhoons)',
    aliases: ['hurricane', 'typhoon', 'tropical cyclone', 'tropical storm', 'cyclone'],
    discipline: 'atmosphere',
    taxonomy: [...WX, 'cyclones'],
    summary: 'Hurricanes, typhoons and tropical cyclones are the same kind of storm: a warm-core low over tropical oceans, named by region once winds reach 74 mph.',
    levels: {
      foundational: {
        body: [
          'A hurricane, a typhoon and a tropical cyclone are the same thing with different names depending on where it forms: “hurricane” in the North Atlantic and central and eastern North Pacific, “typhoon” in the Northwest Pacific, and “tropical cyclone” in the South Pacific and Indian Ocean. It is a huge spinning storm that draws its energy from warm ocean water, with a calm “eye” at the centre and the strongest winds in the ring of storms around it.',
        ],
      },
      intermediate: {
        body: [
          'It earns those names once its maximum sustained winds reach 74 mph or more; weaker systems are tropical depressions and tropical storms. Ingredients include warm ocean water, moist air, weak change of wind with height (low wind shear) and enough distance from the equator for the Coriolis effect to start rotation. Evaporation from the warm sea feeds moist air into thunderstorms; condensation releases latent heat that warms the core and lowers surface pressure, drawing in more air. Storms weaken over land or cool water, which cut off that fuel.',
          'The Saffir–Simpson scale rates hurricanes in categories by sustained wind; much of the danger also comes from storm surge and rain, which the scale does not measure.',
        ],
        steps: [
          'A cluster of thunderstorms forms over warm tropical ocean.',
          'Converging winds and the Coriolis effect start the cluster rotating (tropical depression).',
          'Latent heat warms the core; pressure falls and winds strengthen (tropical storm).',
          'At sustained winds of 74 mph or more it is called a hurricane, typhoon or tropical cyclone; an eye may form.',
          'Over land or cool water the fuel supply is cut and it weakens or becomes extratropical.',
        ],
      },
      advanced: {
        body: [
          'A tropical cyclone can be pictured as a heat engine fuelled by large evaporation from the warm sea. The centre of a tropical cyclone is located using reconnaissance aircraft, satellite, radar or synoptic data.',
        ],
      },
    },
    misconceptions: [
      { claim: 'Hurricanes and typhoons are different kinds of storm.', correction: 'NOAA: the only difference is where the storm occurs.' },
      { claim: 'The hurricane category tells you how dangerous the flooding will be.', correction: 'Categories are based on wind only; storm surge and rainfall are separate hazards.' },
      { claim: 'Hurricanes can form right on the equator.', correction: 'At the equator the Coriolis effect for horizontal motion is zero, so the rotation needed to organise the storm cannot develop there.' },
    ],
    openQuestions: ['Models project more intense hurricane rainfall with warming, but the global number of storms may decrease or stay unchanged; research is ongoing.'],
    prerequisites: ['highs-and-lows', 'coriolis-effect'],
    related: ['thunderstorms', 'mid-latitude-cyclones', 'atmospheric-convection'],
    simulations: [],
    views: [V.hurricane, { label: 'Environmental sandbox: cyclone checklist', route: '#/meteorology/sandbox?tab=region' }],
    terms: ['cyclone-eye', 'eyewall', 'storm-surge'],
    sources: ['noaa-nos-hurricane-typhoon', 'nasa-eo-hurricanes', 'nhc-glossary', 'nhc-sshws', 'psu-meteo3', 'nasa-hurricanes-changing-climate'],
    keywords: ['saffir-simpson', 'eye', 'eyewall', 'storm surge'],
  },
  {
    slug: 'thunderstorms',
    title: 'Thunderstorms',
    aliases: ['thunderstorm', 'cumulonimbus', 'storm cell', 'lightning storm'],
    discipline: 'atmosphere',
    taxonomy: [...WX, 'thunderstorms'],
    summary: 'Thunderstorms tend to form when air parcels turn positively buoyant after an upward nudge; a cell passes through three stages: developing, mature, dissipating.',
    levels: {
      foundational: {
        body: [
          'A thunderstorm cell is a tall storm cloud, often 12 to 18 km deep, that can bring hail, heavy rain, frequent lightning and strong winds. It needs air that keeps rising once nudged (positively buoyant air) and something to give it that first push upward, such as low-level convergence along a cold front. It is a bit like a pot boiling over: once the heat builds, the rising bubbles run away with themselves.',
        ],
      },
      intermediate: {
        body: [
          'Life cycle: in the developing (cumulus) stage, updrafts dominate and the cloud grows. In the mature stage, precipitation drags air down into downdrafts beside the updraft; this is when rain, hail, lightning and gusts are strongest, and the top may spread into an anvil at the tropopause. In the dissipating stage downdrafts take over and cut off the warm, moist inflow.',
        ],
        steps: ['Developing: updrafts build a towering cumulus.', 'Mature: updraft and downdraft side by side; heaviest rain, lightning, gusts.', 'Dissipating: downdrafts dominate and the storm rains itself out.'],
      },
      advanced: {
        body: [
          'Over large areas the atmosphere is usually close to hydrostatic balance, but not over the small areas of strong thunderstorm updrafts, which need positive buoyancy. The energy available is measured by convective available potential energy (CAPE), the positive area on a sounding between the parcel\'s temperature and the environment. Turning all of it into kinetic energy gives an upper limit on updraft speed (equation below). Updrafts accelerate to roughly 10 m/s in the developing (towering cumulus) stage, and the strongest thunderstorm updrafts can be near 100 miles per hour.',
          'A cap (measured in degrees Celsius) has to be broken before storms can form; cap values above 2 indicate convection will not occur within at least the next couple of hours. Layers become less stable when the bottom of the layer is warmed, as by afternoon sun, or the top is cooled. Inside the cloud, entrainment of drier air evaporates drops and reduces buoyancy, and downdrafts form from the drag of falling precipitation and evaporative cooling. Vertical wind shear controls organisation: weak shear gives short-lived single cells, while stronger shear favours longer-lived multicells and supercells.',
          'CAPE and CIN are computed from radiosonde soundings, which are generally launched twice a day (00Z and 12Z), so conditions can change a great deal between soundings.',
        ],
      },
    },
    equations: [
      {
        expr: 'w_max = √(2·CAPE)', name: 'Parcel-theory upper limit on updraft speed',
        variables: [
          { symbol: 'w_max', meaning: 'maximum updraft speed', unit: 'm s⁻¹' },
          { symbol: 'CAPE', meaning: 'convective available potential energy', unit: 'J kg⁻¹' },
        ],
        validity: 'Parcel-theory estimate from a sounding; it does not take water loading or entrainment into account.',
      },
    ],
    prerequisites: ['atmospheric-stability'],
    related: ['atmospheric-convection', 'cloud-formation', 'tropical-cyclones'],
    simulations: ['parcel-lifting'],
    views: [V.thunder],
    terms: ['cumulonimbus'],
    sources: ['nws-spotter-lifecycle', 'nws-glossary', 'nws-zhu-skewt', 'psu-meteo3-stability-test', 'psu-meteo3-stability-clouds', 'psu-meteo3-single-cell', 'psu-meteo3-multicell'],
  },

  // ───────────────────────────── Radiation and seasons ─────────────────────────────
  {
    slug: 'insolation',
    title: 'Insolation (incoming sunlight)',
    aliases: ['solar radiation', 'incoming solar radiation', 'solar constant', 'total solar irradiance', 'sun angle'],
    discipline: 'atmosphere',
    taxonomy: [...RAD, 'seasons-insolation'],
    summary: 'Insolation is the sunlight energy reaching a surface; it depends on the Sun’s angle and day length, so it varies with latitude and season.',
    levels: {
      foundational: {
        body: [
          'Insolation means “incoming solar radiation”: how much sunlight energy reaches a patch of ground. When the Sun is high, its light hits the ground head-on and is concentrated; when the Sun is low, the same light is spread over a larger area. That is why the Sun heats the tropics more than the poles, and why sunlight is stronger at noon than in the early morning.',
        ],
      },
      intermediate: {
        body: [
          'Above the atmosphere, sunlight delivers about 1,360 W per square metre to a surface facing the Sun. Averaged over the whole globe, day and night, the planet receives one quarter of that, about 340 W per square metre. Insolation on a level surface depends on the Sun’s elevation (latitude, season and time of day) and on how long the day is. At high summer latitudes the long days can make daily totals large despite the low Sun.',
        ],
      },
      advanced: {
        body: [
          'At the top of the atmosphere the flux on a horizontal surface is S·cos θz. Integrating over a day gives the daily-mean insolation formula below; it depends on latitude and solar declination (which tracks season) and is used to study the effects of past orbital variations.',
        ],
      },
    },
    equations: [
      {
        expr: 'Q = S·cos θz', name: 'Instantaneous top-of-atmosphere insolation on a horizontal surface',
        variables: [
          { symbol: 'Q', meaning: 'insolation', unit: 'W m⁻²' },
          { symbol: 'S', meaning: 'solar irradiance at Earth’s distance (NASA: about 1,360 W m⁻²)', unit: 'W m⁻²' },
          { symbol: 'θz', meaning: 'solar zenith angle (0 when the Sun is overhead)' },
        ],
        validity: 'Top of atmosphere, Sun above the horizon (Q = 0 otherwise). Clouds and air reduce what reaches the ground.',
      },
      {
        expr: 'Q̄_day = (S/π)·(h₀·sin φ·sin δ + cos φ·cos δ·sin h₀)', name: 'Daily-mean top-of-atmosphere insolation',
        variables: [
          { symbol: 'Q̄_day', meaning: '24-hour average insolation', unit: 'W m⁻²' },
          { symbol: 'S', meaning: 'solar irradiance at the current Earth–Sun distance', unit: 'W m⁻²' },
          { symbol: 'h₀', meaning: 'hour angle of sunset, cos h₀ = −tan φ·tan δ (in radians)' },
          { symbol: 'φ', meaning: 'latitude' },
          { symbol: 'δ', meaning: 'solar declination' },
        ],
        validity: 'Top of atmosphere; poleward of 90° − |δ| there is perpetual daylight in summer and perpetual darkness (Q̄ = 0) in winter.',
      },
    ],
    misconceptions: [
      { claim: 'The equator receives the most sunshine on every day of the year.', correction: 'In the summer hemisphere, more direct sunlight and longer days mean the pole can receive more incoming sunlight than the tropics.' },
    ],
    prerequisites: [],
    related: ['seasons', 'earth-energy-budget', 'milankovitch-cycles', 'global-circulation-cells'],
    simulations: ['seasons'],
    views: [V.sandbox, V.budget],
    terms: ['solar-insolation', 'solar-zenith-angle'],
    sources: ['nasa-earth-energy-budget', 'albany-atm623-insolation', 'nws-glossary-insolation'],
  },
  {
    slug: 'seasons',
    title: 'Seasons',
    aliases: ['why we have seasons', 'axial tilt', 'solstice', 'equinox', 'obliquity'],
    discipline: 'atmosphere',
    taxonomy: [...RAD, 'seasons-insolation'],
    summary: 'Seasons are caused by Earth’s tilted axis, which changes the Sun’s height and day length through the year, not by changes in distance from the Sun.',
    levels: {
      foundational: {
        body: [
          'Earth’s axis is tilted, and it stays pointing the same way in space as Earth travels around the Sun. For part of the year the Northern Hemisphere leans toward the Sun: the Sun rides higher, days are longer, and it is summer there, while the Southern Hemisphere has winter. Half a year later it is the other way round. Distance from the Sun is not the cause: the Northern Hemisphere has winter when Earth is closest to the Sun.',
        ],
      },
      intermediate: {
        body: [
          'The tilt changes two things together: how directly the sunlight arrives (more direct sunlight is more concentrated) and how long the days are. Solstices mark the greatest lean toward or away from the Sun; at the equinoxes neither hemisphere leans toward the Sun and day and night are nearly equal everywhere. The warmest weeks lag the summer solstice because ground and water take time to heat up.',
        ],
      },
      advanced: {
        body: [
          'The solar declination δ swings between about +23.45° and −23.45° over the year; together with latitude it sets the daily insolation (see Insolation). Earth’s slightly oval orbit changes the Earth–Sun distance a little over the year, but this makes little difference to the weather. Over long times Earth’s orbital parameters, including obliquity, vary and change insolation; their values are tabulated for the past 5 million years.',
        ],
      },
    },
    analogy: { text: 'A torch shone straight down makes a small bright spot; tilted, the same light spreads over a larger, dimmer patch.', limits: 'The torch shows the angle effect only. Seasons also depend on day length, which the torch does not capture.' },
    misconceptions: [
      { claim: 'Summer happens because Earth is closer to the Sun.', correction: 'NASA: the Northern Hemisphere has winter when Earth is closest to the Sun, so distance is not the cause; the two hemispheres have opposite seasons.' },
    ],
    prerequisites: ['insolation'],
    related: ['milankovitch-cycles', 'jet-stream'],
    simulations: ['seasons'],
    views: [V.sandbox],
    terms: ['axial-tilt', 'solstice', 'equinox'],
    sources: ['nasa-spaceplace-seasons', 'nasa-earth-energy-budget', 'nws-car-seasons', 'albany-atm623-insolation'],
  },
  {
    slug: 'earth-energy-budget',
    title: 'Earth’s energy budget',
    aliases: ['energy balance', 'radiation budget', 'radiative balance', 'albedo'],
    discipline: 'atmosphere',
    taxonomy: [...RAD, 'energy-balance'],
    summary: 'Earth’s climate is set by the balance between sunlight absorbed and infrared radiation emitted back to space.',
    levels: {
      foundational: {
        body: [
          'Earth is constantly heated by sunlight and constantly cools by giving off invisible infrared heat to space. Like a bathtub with the tap running and the plug out, the water level (temperature) settles where inflow equals outflow. Part of the sunlight is reflected straight back by clouds, ice and bright surfaces and never heats anything at all.',
        ],
      },
      intermediate: {
        body: [
          'Averaged over the globe, incoming sunlight at the top of the atmosphere is one quarter of the roughly 1,360 W m⁻² that a Sun-facing surface receives. The fraction reflected is the albedo. The rest is absorbed by the atmosphere and surface and eventually leaves as infrared. If outgoing infrared falls short of absorbed sunlight (for example because more greenhouse gas absorbs it), the planet gains energy and warms until balance is restored.',
        ],
      },
      advanced: {
        body: [
          'Earth\'s effective temperature, the temperature it appears when viewed from space, is -20 °C.',
          'The natural greenhouse effect raises the surface temperature to about 15 °C on average, more than 30 degrees warmer than it would be without an atmosphere.',
          'Most solar energy is absorbed at the surface, while most heat is radiated back to space by the atmosphere.',
        ],
      },
    },
    equations: [
      {
        expr: '(S/4)·(1 − A) = σ·T_e⁴', name: 'Zero-dimensional energy balance',
        variables: [
          { symbol: 'S', meaning: 'solar irradiance at Earth (NASA: about 1,360 W m⁻²)', unit: 'W m⁻²' },
          { symbol: 'A', meaning: 'planetary albedo (fraction reflected)' },
          { symbol: 'σ', meaning: 'Stefan–Boltzmann constant', unit: 'W m⁻² K⁻⁴' },
          { symbol: 'T_e', meaning: 'effective emitting temperature', unit: 'K' },
        ],
        validity: 'Equilibrium only; treats Earth as a single point with one temperature, with no latitude, longitude or altitude.',
      },
    ],
    analogy: { text: 'A bathtub with the tap on and the plug out settles at a level where inflow equals outflow.', limits: 'Earth\'s outgoing infrared is not a simple outflow: the heat a surface radiates is proportional to the fourth power of its temperature, and clouds and greenhouse gases also change how much heat escapes.' },
    prerequisites: ['insolation'],
    related: ['greenhouse-effect', 'seasons'],
    simulations: [],
    views: [V.budget, V.radiation],
    terms: ['planetary-albedo'],
    sources: ['nasa-earth-energy-budget', 'nasa-glossary', 'psu-meteo469-simple-climate-models'],
  },
  {
    slug: 'greenhouse-effect',
    title: 'The greenhouse effect',
    aliases: ['greenhouse effect', 'greenhouse gases', 'radiative forcing'],
    discipline: 'atmosphere',
    taxonomy: [...RAD, 'greenhouse-effect'],
    summary: 'Greenhouse gases let sunlight through but absorb and re-emit infrared, so Earth’s surface is warmer than it would be without them.',
    levels: {
      foundational: {
        body: [
          'Sunlight passes through the air and warms the ground. The warm ground gives off invisible infrared heat. Some gases in the air, such as water vapour and carbon dioxide, absorb that infrared and radiate it in all directions, so part of it comes back down to the surface and the surface stays warmer than it would otherwise be. The natural greenhouse effect raises Earth\'s average surface temperature to about 15 °C, more than 30 degrees warmer than it would be without an atmosphere; rising greenhouse gas concentrations decrease the heat radiated to space.',
        ],
      },
      intermediate: {
        body: [
          'Water vapour, carbon dioxide, methane and other trace gases are opaque to many wavelengths of thermal infrared; the main gases of air, oxygen and nitrogen, are transparent to it. Heat radiated upward keeps being absorbed by greenhouse gas molecules; at roughly 5-6 km the overlying greenhouse gas concentration is so small that heat can radiate freely to space. The extra energy imbalance from a change is called radiative forcing; for CO₂ it grows roughly with the logarithm of concentration (ΔF = 5.35 ln(C/C₀) W m⁻²).',
        ],
      },
      advanced: {
        body: [
          'Simple layer models show the size of the effect. Balancing absorbed sunlight against σT⁴ emitted from the whole sphere gives an effective radiating temperature of about 255 K (−18 °C) for a solar irradiance of 1361 W m⁻² and albedo 0.294, against an observed mean surface temperature of about 288 K: the greenhouse effect warms the surface by about 33 °C. With no atmosphere the surface would sit at 255 K; under two layers opaque to all infrared it would be about 336 K. The real atmosphere lies in between because it absorbs strongly in some bands and only weakly in “window” bands.',
          'The mechanism is downward infrared emission. Good absorbers of infrared are also good emitters, so the absorbing atmospheric layers radiate infrared back down toward the surface as well as up.',
          'Satellites observe the outgoing infrared directly: in the 10.2–11.2 µm window the cloud-free atmosphere is transparent and the surface and cloud tops are seen, whereas in the 6.5–7.0 µm water-vapour band the radiation reaching space comes from the top of the highest moist layer, at least a kilometre up. Limits: the layer models are flat, radiation-only slabs of uniform temperature with emissivity 1, so they bracket the real surface temperature rather than reproduce it.',
        ],
      },
    },
    equations: [
      {
        expr: 'T_s = [m·(F/4)·(1 − a) / σ]^(1/4)', name: 'Surface temperature in idealised layer models',
        variables: [
          { symbol: 'T_s', meaning: 'surface temperature in radiative equilibrium', unit: 'K' },
          { symbol: 'm', meaning: 'infrared multiplier: 1 for no atmosphere (255 K), 3 for two layers opaque to all infrared (336 K)' },
          { symbol: 'F', meaning: 'solar irradiance (Penn State uses 1361 W m⁻²)', unit: 'W m⁻²' },
          { symbol: 'a', meaning: 'planetary albedo (0.294 in the source)' },
          { symbol: 'σ', meaning: 'Stefan–Boltzmann constant, 5.67 × 10⁻⁸', unit: 'W m⁻² K⁻⁴' },
        ],
        validity: 'Global-mean radiative equilibrium with energy moving only vertically and layers of uniform temperature and emissivity 1. With m = 1 it also gives the effective radiating temperature of the real Earth; the real surface (about 288 K) lies between the two limits.',
      },
      {
        expr: 'ΔF = 5.35·ln(C/C₀)', name: 'CO₂ radiative forcing (simplified expression)',
        variables: [
          { symbol: 'ΔF', meaning: 'radiative forcing', unit: 'W m⁻²' },
          { symbol: 'C', meaning: 'CO₂ concentration', unit: 'ppm' },
          { symbol: 'C₀', meaning: 'reference CO₂ concentration', unit: 'ppm' },
        ],
        validity: 'The radiative forcing due to a given increase in CO2 concentration can be approximated by this expression.',
      },
    ],
    analogy: { text: 'A blanket slows the loss of body heat.', limits: 'Real greenhouses (glass houses) also warm mainly by blocking convection, so the name is itself an imperfect analogy.' },
    misconceptions: [
      { claim: 'The greenhouse effect is caused by the ozone hole.', correction: 'The greenhouse effect involves thermal infrared energy absorbed by gases such as water vapour, carbon dioxide and methane.' },
      { claim: 'Greenhouse gases trap heat by reflecting it back like a mirror.', correction: 'Greenhouse gas molecules absorb thermal infrared energy, and then radiate an increased amount of thermal infrared energy in all directions.' },
    ],
    prerequisites: ['earth-energy-budget'],
    related: ['atmosphere-layers', 'milankovitch-cycles'],
    simulations: [],
    views: [V.radiation, { label: 'Human activities', route: '#/meteorology/human' }],
    terms: ['greenhouse-gas'],
    sources: ['psu-meteo469', 'nasa-earth-energy-budget', 'noaa-aggi', 'psu-meteo300-climate-radiation', 'psu-meteo300-remote-sensing', 'psu-fraser-bad-greenhouse'],
  },
  {
    slug: 'milankovitch-cycles',
    title: 'Milankovitch cycles',
    aliases: ['orbital cycles', 'Milankovitch', 'eccentricity cycle', 'obliquity cycle', 'precession of the equinoxes', 'orbital forcing'],
    discipline: 'atmosphere',
    taxonomy: ['atmosphere', 'climate', 'paleoclimate'],
    summary: 'Slow changes in Earth’s orbit and tilt (about 100,000-, 41,000- and 23,000-year cycles) shift where and when sunlight falls and pace the ice ages.',
    levels: {
      foundational: {
        body: [
          'Earth’s path around the Sun and the tilt of its axis are not perfectly fixed. Over tens of thousands of years the orbit becomes more or less oval, the tilt nods back and forth, and the axis slowly wobbles like a spinning top. These slow rhythms change how much summer sunshine reaches high northern latitudes, and that pacing helps start and end ice ages.',
        ],
      },
      intermediate: {
        body: [
          'Three cycles, with periods given by NASA: eccentricity (how far the orbit departs from a circle), about 100,000 years; obliquity (axial tilt, which has varied between 22.1° and 24.5° over the last million years), about 41,000 years; and precession, about 23,000 years on average. The theory that they drive the timing of glacial–interglacial cycles is well accepted. The cycles redistribute sunlight by latitude and season, while the change in global annual insolation from eccentricity is very small; changes in ice-sheet extent and atmospheric CO2 also played important roles in the temperature changes.',
        ],
      },
      advanced: {
        body: [
          'Milankovitch combined the three cycles into a mathematical model of insolation at the top of the atmosphere by latitude and season. The cycles change the global annual total very little (for eccentricity the change is very small) but move sunlight around: NASA gives variations of up to 25 % in incoming insolation at mid-latitudes. Today Earth receives about 6.8 % more sunlight at perihelion (about 3 January) than at aphelion (about 4 July); at maximum eccentricity the difference is about 23 %. Milankovitch assumed that radiation changes at some latitudes and seasons matter more than others for ice sheets, and judged obliquity most important because it affects summer insolation at high northern latitudes; the relative roles of precession and obliquity are still being studied.',
          'The evidence comes from climate archives. Hays and colleagues (1976) found in deep-sea sediment cores that the cycles match major climate changes over the past 450,000 years, and ice cores from Greenland and Antarctica give strong evidence going back many hundreds of thousands of years. Ice ages came about every 41,000 years between one and three million years ago, then lengthened to about 100,000 years about 800,000 years ago.',
          'Limits: orbital changes alone do not set the size of the swings; NASA notes that changes in ice-sheet extent and in CO₂ (which ranged from about 180 to 280 ppm over glacial cycles) played important roles in the degree of temperature change. Climate models indicate that Milankovitch forcing is overwhelmed once CO₂ exceeds about 350 ppm.',
        ],
      },
    },
    history: [
      { text: 'Milutin Milankovitch proposed, about a century ago, that changes in Earth’s position relative to the Sun drive the beginning and end of glaciations.', source: 'nasa-milankovitch' },
    ],
    misconceptions: [
      { claim: 'Milankovitch cycles explain today’s warming.', correction: 'They act over tens of thousands of years; NASA notes their forcing is overwhelmed once human activity pushes CO₂ above about 350 ppm.' },
    ],
    openQuestions: ['NASA: about 800,000 years ago the ice-age cycle lengthened to about 100,000 years; scientists do not yet have a clear explanation for this transition.'],
    prerequisites: ['seasons', 'insolation'],
    related: ['earth-energy-budget', 'greenhouse-effect'],
    simulations: ['seasons'],
    views: [V.iceages],
    terms: ['axial-tilt'],
    sources: ['nasa-milankovitch', 'nasa-milankovitch-warming', 'berger-loutre-1991'],
  },
];
