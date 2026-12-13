import type { GlossaryTerm } from '../schema';

// T-B3: atmosphere glossary. Plain-language definitions written for Voyager; `concept` points to the full page.

const t = (slug: string, term: string, definition: string, concept: string, sources: string[] = [], aliases?: string[]): GlossaryTerm =>
  ({ slug, term, definition, discipline: 'atmosphere', concept, sources, ...(aliases ? { aliases } : {}) });

export const TERMS: GlossaryTerm[] = [
  t('troposphere', 'Troposphere', 'The lowest layer of the atmosphere, where we live and almost all weather happens; temperature usually falls with height.', 'atmosphere-layers', ['nws-glossary', 'ussa-1976']),
  t('stratosphere', 'Stratosphere', 'The layer above the troposphere, where temperature rises with height because ozone absorbs ultraviolet sunlight.', 'atmosphere-layers', ['nws-glossary', 'ussa-1976']),
  t('tropopause', 'Tropopause', 'The boundary between the troposphere and the stratosphere, where temperature stops falling with height.', 'atmosphere-layers', ['nws-glossary']),
  t('isobar', 'Isobar', 'A line on a weather map joining places with the same (sea-level) air pressure.', 'pressure-gradient-force', ['nws-glossary']),
  t('hectopascal', 'Hectopascal (hPa)', 'A unit of pressure equal to 100 pascals and to one millibar. Standard sea-level pressure is 1013.25 hPa.', 'air-pressure', ['noaa-jetstream-air-pressure'], ['millibar', 'mb', 'hPa']),
  t('pressure-gradient', 'Pressure gradient', 'How quickly air pressure changes with distance. Air is pushed from higher toward lower pressure, harder where the gradient is steeper.', 'pressure-gradient-force'),
  t('coriolis-parameter', 'Coriolis parameter', 'f = 2Ω sin φ: twice Earth’s rotation rate times the sine of latitude. It sets how strongly Earth’s rotation turns moving air.', 'coriolis-effect', ['humphreys-1920'], ['f']),
  t('geostrophic-balance', 'Geostrophic balance', 'A balance between the pressure-gradient force and the Coriolis force, which makes winds aloft blow parallel to the isobars.', 'geostrophic-wind', ['nws-zhu-winds']),
  t('anticyclone', 'Anticyclone', 'A high-pressure system, with air circulating clockwise in the Northern Hemisphere (anticlockwise in the Southern) and generally sinking.', 'highs-and-lows', ['nws-glossary'], ['high']),
  t('hadley-cell', 'Hadley cell', 'The tropical overturning circulation: air rises near the equator, moves poleward aloft, sinks in the subtropics and returns at the surface as the trade winds.', 'global-circulation-cells', ['nws-zhu-winds']),
  t('trade-winds', 'Trade winds', 'The steady surface easterly winds of the tropics, blowing from the subtropical highs toward the equator.', 'global-circulation-cells', ['nws-zhu-winds'], ['trades']),
  t('jet-core', 'Jet stream', 'A narrow band of strong wind in the upper troposphere, generally blowing west to east along the boundary between warm and cold air.', 'jet-stream', ['noaa-jetstream-jet-stream'], ['jet']),
  t('thermal-column', 'Thermal', 'A rising column or bubble of air warmed by the ground; birds and gliders use thermals to gain height.', 'atmospheric-convection'),
  t('parcel', 'Air parcel', 'An imaginary bubble of air followed as it rises or sinks, assumed not to mix or exchange heat with the air around it.', 'air-parcel'),
  t('lifting-condensation-level', 'Lifting condensation level (LCL)', 'The height at which a rising parcel cools to its dew point and becomes saturated; an estimate of cloud base.', 'air-parcel', ['nws-btv-lcl'], ['LCL', 'cloud base']),
  t('lapse-rate', 'Lapse rate', 'The rate at which temperature decreases with height.', 'lapse-rates', ['nws-glossary']),
  t('dry-adiabatic-lapse-rate', 'Dry adiabatic lapse rate', 'The rate at which unsaturated rising air cools by expansion: about 9.8 °C per kilometre.', 'lapse-rates', ['nws-glossary'], ['DALR']),
  t('moist-adiabatic-lapse-rate', 'Moist adiabatic lapse rate', 'The slower rate at which saturated rising air cools, because condensing water vapour releases heat; the FAA gives 1.1–2.8 °C per 1,000 ft.', 'lapse-rates', ['faa-weather-theory'], ['saturated adiabatic lapse rate', 'MALR']),
  t('environmental-lapse-rate', 'Environmental lapse rate', 'The actual decrease of temperature with height in the atmosphere at a given place and time, as measured by a weather balloon.', 'lapse-rates', ['nws-glossary'], ['ELR']),
  t('temperature-inversion', 'Temperature inversion', 'A layer in which temperature increases with height; it is very stable and can trap fog, haze and pollution below it.', 'atmospheric-stability', ['nws-glossary'], ['inversion']),
  t('dew-point', 'Dew point', 'The temperature to which air must be cooled, at constant pressure and moisture, to become saturated.', 'humidity-and-dew-point', ['nws-glossary'], ['dewpoint']),
  t('relative-humidity', 'Relative humidity', 'The amount of water vapour in the air compared with the most it could hold at that temperature, as a percentage.', 'humidity-and-dew-point', ['nws-glossary', 'nws-epz-vapour'], ['RH']),
  t('air-mass', 'Air mass', 'A large body of air with generally uniform temperature and humidity, acquired from the region where it formed.', 'air-masses', ['noaa-jetstream-air-masses']),
  t('cold-front', 'Cold front', 'A boundary where colder air is replacing warmer air; it is steep and tends to give narrow bands of showers and thunderstorms.', 'weather-fronts', ['noaa-jetstream-air-masses']),
  t('warm-front', 'Warm front', 'A boundary where warmer air is replacing colder air; it slopes gently and gives broad, layered cloud and precipitation.', 'weather-fronts', ['noaa-jetstream-air-masses']),
  t('stationary-front', 'Stationary front', 'A front between two air masses that is not moving.', 'weather-fronts', ['noaa-jetstream-air-masses']),
  t('occluded-front', 'Occluded front', 'A front formed when a cold front catches up with a warm front, lifting the warm air off the surface.', 'weather-fronts', ['psu-meteo3'], ['occlusion']),
  t('dry-line', 'Dry line', 'A boundary separating moist air from dry air; on the U.S. Plains it separates Gulf moisture from desert air.', 'weather-fronts', ['noaa-jetstream-air-masses'], ['dryline']),
  t('cyclone-eye', 'Eye (of a tropical cyclone)', 'The roughly circular, relatively calm and often clear centre of a strong tropical cyclone.', 'tropical-cyclones', ['nhc-glossary'], ['eye']),
  t('eyewall', 'Eyewall', 'The ring of tall thunderstorms surrounding a tropical cyclone’s eye, where the strongest winds usually occur.', 'tropical-cyclones', ['nhc-glossary']),
  t('storm-surge', 'Storm surge', 'An abnormal rise of sea level pushed ashore by a storm’s winds, above the normal tide.', 'tropical-cyclones', ['nhc-glossary']),
  t('cumulonimbus', 'Cumulonimbus', 'A towering thunderstorm cloud that produces lightning, heavy rain and sometimes hail, often topped by a spreading anvil.', 'thunderstorms', ['nws-glossary'], ['Cb', 'thunderhead']),
  t('solar-insolation', 'Insolation', 'Incoming solar radiation: the sunlight energy received per unit area of a surface.', 'insolation', ['nasa-earth-energy-budget']),
  t('solar-zenith-angle', 'Solar zenith angle', 'The angle between the Sun and the point directly overhead; 0° when the Sun is overhead, 90° at the horizon.', 'insolation'),
  t('axial-tilt', 'Axial tilt (obliquity)', 'The angle between Earth’s spin axis and the perpendicular to its orbital plane; it causes the seasons and varies slowly over time.', 'seasons', ['nasa-spaceplace-seasons', 'nasa-milankovitch'], ['obliquity']),
  t('solstice', 'Solstice', 'Either of the two moments each year when one hemisphere is tilted most toward the Sun, giving its longest (summer) or shortest (winter) day.', 'seasons'),
  t('equinox', 'Equinox', 'Either of the two moments each year when neither hemisphere is tilted toward the Sun, so day and night are nearly equal everywhere.', 'seasons'),
  t('planetary-albedo', 'Albedo', 'The fraction of incoming sunlight that a surface or a whole planet reflects without absorbing.', 'earth-energy-budget', ['nasa-earth-energy-budget']),
  t('greenhouse-gas', 'Greenhouse gas', 'A gas, such as water vapour, carbon dioxide or methane, that absorbs and emits infrared radiation and so warms the lower atmosphere.', 'greenhouse-effect', ['nasa-earth-energy-budget']),
];
