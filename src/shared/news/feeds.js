/**
 * Science news feed: the list of RSS and Atom feeds behind #/news. Plain JavaScript because two readers share it:
 * the page (through feeds.d.ts) and the Vercel function api/news.js.
 *
 * A story's topic is the section its outlet filed it under, never a keyword guess.
 * Rules for a row (checked for every row on 24 Dec 2026, see research/news/README.md):
 *   - the site's robots.txt was read and allows the feed's address for every client;
 *   - the site's robots.txt does not turn away AI crawlers by name, from the site or any part of it (the owner's rule:
 *     such a site is a refusal). Phys.org and Tech Xplore were dropped for this: they bar AI crawlers from /news/;
 *   - the feed answered with HTTP 200 and items dated in the last weeks.
 * Add a feed only after checking it the same way with `node research/news/check-feeds.mjs`.
 */

/** topic key -> [short name, what it covers]. `general` is science as a whole; the others are the six modes. */
export const TOPICS = {
  general: ['General science', 'Science as a whole'],
  cosmic: ['Cosmic', 'Astronomy and space'],
  atomic: ['Atomic', 'Physics, chemistry and materials'],
  spectral: ['Spectral', 'Light, optics and sound'],
  biologic: ['Biologic', 'Life sciences'],
  engineering: ['Engineering', 'Engineering and computing'],
  meteorology: ['Meteorology', 'Weather, climate and Earth'],
};

/** outlet key -> [name, pattern its article links must match] */
export const OUTLETS = {
  sciencedaily: ['ScienceDaily', /^https:\/\/www\.sciencedaily\.com\//],
  mit: ['MIT News', /^https:\/\/news\.mit\.edu\//],
  quanta: ['Quanta Magazine', /^https:\/\/www\.quantamagazine\.org\//],
  smithsonian: ['Smithsonian Magazine', /^https:\/\/www\.smithsonianmag\.com\//],
  nsf: ['U.S. National Science Foundation', /^https:\/\/www\.nsf\.gov\//],
  nasa: ['NASA', /^https:\/\/(www|science)\.nasa\.gov\//],
  esa: ['European Space Agency', /^https:\/\/www\.esa\.int\//],
  eso: ['European Southern Observatory', /^https:\/\/www\.eso\.org\//],
  noirlab: ['NOIRLab', /^https:\/\/noirlab\.edu\//],
  esahubble: ['ESA/Hubble', /^https:\/\/esahubble\.org\//],
  universetoday: ['Universe Today', /^https:\/\/www\.universetoday\.com\//],
  astronomy: ['Astronomy Magazine', /^https:\/\/www\.astronomy\.com\//],
  physicsworld: ['Physics World', /^https:\/\/physicsworld\.com\//],
  fermilab: ['Fermilab', /^https:\/\/news\.fnal\.gov\//],
  nist: ['NIST', /^https:\/\/www\.nist\.gov\//],
  thescientist: ['The Scientist', /^https:\/\/www\.the-scientist\.com\//],
  eos: ['Eos', /^https:\/\/eos\.org\//],
  noaa: ['NOAA', /^https:\/\/www\.noaa\.gov\//],
  carbonbrief: ['Carbon Brief', /^https:\/\/www\.carbonbrief\.org\//],
};

/**
 * Outlets whose feed carries no picture and whose article pages may be asked for their share picture (og:image) by
 * api/img.js: robots.txt allows the article and a plain request was answered on 24 Dec 2026. The Scientist and NOAA
 * answered 403 to that request, so their pages are never asked; their cards show the feed's picture or none.
 */
export const PICTURES = ['sciencedaily', 'nsf', 'nasa', 'astronomy', 'universetoday', 'esa', 'physicsworld', 'nist', 'fermilab', 'carbonbrief'];

/** [outlet, feed address, topic] */
export const FEEDS = [
  ['sciencedaily', 'https://www.sciencedaily.com/rss/top/science.xml', 'general'],
  ['mit', 'https://news.mit.edu/rss/research', 'general'],
  ['quanta', 'https://www.quantamagazine.org/feed/', 'general'],
  ['smithsonian', 'https://www.smithsonianmag.com/rss/science-nature/', 'general'],
  ['nsf', 'https://www.nsf.gov/rss/rss_www_news.xml', 'general'],

  ['nasa', 'https://science.nasa.gov/feed/', 'cosmic'],
  ['nasa', 'https://www.nasa.gov/news-release/feed/', 'cosmic'],
  ['esa', 'https://www.esa.int/rssfeed/Our_Activities/Space_Science', 'cosmic'],
  ['eso', 'https://www.eso.org/public/news/feed/', 'cosmic'],
  ['noirlab', 'https://noirlab.edu/public/news/feed/', 'cosmic'],
  ['esahubble', 'https://esahubble.org/news/feed/', 'cosmic'],
  ['universetoday', 'https://www.universetoday.com/feed', 'cosmic'],
  ['astronomy', 'https://www.astronomy.com/feed/', 'cosmic'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/space_time.xml', 'cosmic'],
  ['mit', 'https://news.mit.edu/rss/topic/astrophysics', 'cosmic'],

  ['sciencedaily', 'https://www.sciencedaily.com/rss/matter_energy/physics.xml', 'atomic'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/matter_energy/chemistry.xml', 'atomic'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/matter_energy/quantum_physics.xml', 'atomic'],
  ['mit', 'https://news.mit.edu/rss/topic/physics', 'atomic'],
  ['mit', 'https://news.mit.edu/rss/topic/chemistry', 'atomic'],
  ['physicsworld', 'https://physicsworld.com/feed/', 'atomic'],
  ['fermilab', 'https://news.fnal.gov/feed/', 'atomic'],
  ['nist', 'https://www.nist.gov/news-events/news/rss.xml', 'atomic'],

  ['physicsworld', 'https://physicsworld.com/c/optics-photonics/feed/', 'spectral'],
  ['mit', 'https://news.mit.edu/rss/topic/photonics', 'spectral'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/matter_energy/acoustics.xml', 'spectral'],

  ['sciencedaily', 'https://www.sciencedaily.com/rss/plants_animals/biology.xml', 'biologic'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/plants_animals/cell_biology.xml', 'biologic'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/plants_animals.xml', 'biologic'],
  ['thescientist', 'https://www.the-scientist.com/atom/latest', 'biologic'],
  ['mit', 'https://news.mit.edu/rss/topic/biology', 'biologic'],
  ['quanta', 'https://www.quantamagazine.org/biology/feed/', 'biologic'],

  ['mit', 'https://news.mit.edu/rss/school/engineering', 'engineering'],
  ['mit', 'https://news.mit.edu/rss/topic/computers', 'engineering'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/matter_energy/engineering.xml', 'engineering'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/matter_energy/electronics.xml', 'engineering'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/computers_math.xml', 'engineering'],
  ['nasa', 'https://www.nasa.gov/technology/feed/', 'engineering'],

  ['sciencedaily', 'https://www.sciencedaily.com/rss/earth_climate/weather.xml', 'meteorology'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/earth_climate/severe_weather.xml', 'meteorology'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/earth_climate/climate.xml', 'meteorology'],
  ['sciencedaily', 'https://www.sciencedaily.com/rss/earth_climate/atmosphere.xml', 'meteorology'],
  ['eos', 'https://eos.org/feed', 'meteorology'],
  ['noaa', 'https://www.noaa.gov/rss.xml', 'meteorology'],
  ['carbonbrief', 'https://www.carbonbrief.org/feed/', 'meteorology'],
  ['mit', 'https://news.mit.edu/rss/topic/climate-change', 'meteorology'],
  ['nasa', 'https://www.nasa.gov/earth/feed/', 'meteorology'],
];
