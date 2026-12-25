/**
 * Science news feed: the list of RSS and Atom feeds behind #/news. Plain JavaScript because two readers share it:
 * the page (through feeds.d.ts) and the Vercel function api/news.js.
 *
 * Sources are of four kinds (the owner's choice, 25 Dec 2026): scientific journals, major universities, laboratories and
 * agencies, and established news outlets.
 * A story's topic is the section its outlet filed it under, never a keyword guess.
 *
 * Rules for a row (see research/news/README.md; check with `node research/news/check-feeds.mjs`):
 *   - the site's robots.txt was read and allows the feed's address for every client;
 *   - the feed answers with HTTP 200 and dated items;
 *   - a site whose robots.txt turns away AI crawlers by name is read through its public feed only: never put it in
 *     PICTURES, so that its article pages are never opened (the owner's decision, 25 Dec 2026).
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

/** what sort of source an outlet is: shown on every card */
export const KINDS = { journal: 'Journal', university: 'University', lab: 'Lab or agency', media: 'News' };

/** outlet key -> [name, pattern its article links must match, kind] */
export const OUTLETS = {
  science: ['Science', /^https:\/\/www\.science\.org\/doi\//, 'journal'],
  sciadv: ['Science Advances', /^https:\/\/www\.science\.org\/doi\//, 'journal'],
  scirobotics: ['Science Robotics', /^https:\/\/www\.science\.org\/doi\//, 'journal'],
  pnas: ['PNAS', /^https:\/\/www\.pnas\.org\//, 'journal'],
  prl: ['Physical Review Letters', /^https:\/\/link\.aps\.org\//, 'journal'],
  prx: ['Physical Review X', /^https:\/\/link\.aps\.org\//, 'journal'],
  cell: ['Cell', /^https:\/\/www\.cell\.com\//, 'journal'],
  currentbiology: ['Current Biology', /^https:\/\/www\.cell\.com\//, 'journal'],
  joule: ['Joule', /^https:\/\/www\.cell\.com\//, 'journal'],
  elife: ['eLife', /^https:\/\/elifesciences\.org\//, 'journal'],
  plosbiology: ['PLOS Biology', /^https:\/\/journals\.plos\.org\//, 'journal'],
  plosclimate: ['PLOS Climate', /^https:\/\/journals\.plos\.org\//, 'journal'],
  grl: ['Geophysical Research Letters', /^https:\/\/agupubs\.onlinelibrary\.wiley\.com\//, 'journal'],
  acp: ['Atmospheric Chemistry and Physics', /^https:\/\/doi\.org\/10\.5194\//, 'journal'],
  bams: ['Bulletin of the American Meteorological Society', /^https:\/\/journals\.ametsoc\.org\//, 'journal'],

  mit: ['MIT News', /^https:\/\/news\.mit\.edu\//, 'university'],
  caltech: ['Caltech', /^https:\/\/www\.caltech\.edu\//, 'university'],
  harvard: ['Harvard Gazette', /^https:\/\/news\.harvard\.edu\//, 'university'],
  berkeley: ['UC Berkeley', /^https:\/\/([a-z]+\.)?berkeley\.edu\//, 'university'],
  yale: ['Yale', /^https:\/\/([a-z]+\.)+yale\.edu\//, 'university'],
  eth: ['ETH Zurich', /^https:\/\/ethz\.ch\//, 'university'],
  epfl: ['EPFL', /^https:\/\/actu\.epfl\.ch\//, 'university'],
  washington: ['University of Washington', /^https:\/\/www\.washington\.edu\//, 'university'],
  ucla: ['UCLA', /^https:\/\/newsroom\.ucla\.edu\//, 'university'],
  illinois: ['University of Illinois', /^https:\/\/news\.illinois\.edu\//, 'university'],

  nasa: ['NASA', /^https:\/\/(www|science)\.nasa\.gov\//, 'lab'],
  esa: ['European Space Agency', /^https:\/\/www\.esa\.int\//, 'lab'],
  eso: ['European Southern Observatory', /^https:\/\/www\.eso\.org\//, 'lab'],
  noirlab: ['NOIRLab', /^https:\/\/noirlab\.edu\//, 'lab'],
  esahubble: ['ESA/Hubble', /^https:\/\/esahubble\.org\//, 'lab'],
  alma: ['ALMA Observatory', /^https:\/\/www\.almaobservatory\.org\//, 'lab'],
  fermilab: ['Fermilab', /^https:\/\/news\.fnal\.gov\//, 'lab'],
  nist: ['NIST', /^https:\/\/www\.nist\.gov\//, 'lab'],
  asa: ['Acoustical Society of America', /^https:\/\/acoustics\.org\//, 'lab'], // a learned society: its releases on work shown at its meetings
  nsf: ['U.S. National Science Foundation', /^https:\/\/www\.nsf\.gov\//, 'lab'],
  noaa: ['NOAA', /^https:\/\/www\.noaa\.gov\//, 'lab'],
  scripps: ['Scripps Institution of Oceanography', /^https:\/\/scripps\.ucsd\.edu\//, 'lab'],
  embl: ['EMBL', /^https:\/\/www\.embl\.org\//, 'lab'],
  wyss: ['Wyss Institute', /^https:\/\/wyss\.harvard\.edu\//, 'lab'],

  bbc: ['BBC News', /^https:\/\/www\.bbc\.(co\.uk|com)\//, 'media'],
  nyt: ['The New York Times', /^https:\/\/www\.nytimes\.com\//, 'media'],
  guardian: ['The Guardian', /^https:\/\/www\.theguardian\.com\//, 'media'],
  npr: ['NPR', /^https:\/\/www\.npr\.org\//, 'media'],
  nbc: ['NBC News', /^https:\/\/www\.nbcnews\.com\//, 'media'],
  cbs: ['CBS News', /^https:\/\/www\.cbsnews\.com\//, 'media'],
  cbc: ['CBC News', /^https:\/\/www\.cbc\.ca\//, 'media'],
  washpost: ['The Washington Post', /^https:\/\/www\.washingtonpost\.com\//, 'media'],
  wired: ['WIRED', /^https:\/\/www\.wired\.com\//, 'media'],
  ars: ['Ars Technica', /^https:\/\/arstechnica\.com\//, 'media'],
  sciencemag: ['Science magazine news', /^https:\/\/www\.science\.org\/content\//, 'media'],
  sciam: ['Scientific American', /^https:\/\/www\.scientificamerican\.com\//, 'media'],
  sciencenews: ['Science News', /^https:\/\/www\.sciencenews\.org\//, 'media'],
  quanta: ['Quanta Magazine', /^https:\/\/www\.quantamagazine\.org\//, 'media'],
  techreview: ['MIT Technology Review', /^https:\/\/www\.technologyreview\.com\//, 'media'],
  ieee: ['IEEE Spectrum', /^https:\/\/spectrum\.ieee\.org\//, 'media'],
  spacecom: ['Space.com', /^https:\/\/www\.space\.com\//, 'media'],
  physorg: ['Phys.org', /^https:\/\/phys\.org\//, 'media'],
  techxplore: ['Tech Xplore', /^https:\/\/techxplore\.com\//, 'media'],
  physicsmag: ['Physics Magazine (APS)', /^https:\/\/link\.aps\.org\//, 'media'],
  physicsworld: ['Physics World', /^https:\/\/physicsworld\.com\//, 'media'],
  cen: ['Chemical & Engineering News', /^https:\/\/cen\.acs\.org\//, 'media'],
  eos: ['Eos', /^https:\/\/eos\.org\//, 'media'],
  carbonbrief: ['Carbon Brief', /^https:\/\/www\.carbonbrief\.org\//, 'media'],
  insideclimate: ['Inside Climate News', /^https:\/\/insideclimatenews\.org\//, 'media'],

  // no longer read (25 Dec 2026); kept so that stories a reader has already saved still open
  sciencedaily: ['ScienceDaily', /^https:\/\/www\.sciencedaily\.com\//, 'media'],
  smithsonian: ['Smithsonian Magazine', /^https:\/\/www\.smithsonianmag\.com\//, 'media'],
  universetoday: ['Universe Today', /^https:\/\/www\.universetoday\.com\//, 'media'],
  astronomy: ['Astronomy Magazine', /^https:\/\/www\.astronomy\.com\//, 'media'],
  thescientist: ['The Scientist', /^https:\/\/www\.the-scientist\.com\//, 'media'],
};

/**
 * What counts as news at an outlet whose feed mixes it with other things, by the outlet's own filing and not by our reading
 * of the story: `only` must match one of the labels (categories) the feed gives it, `not` must match none of them, `from`
 * must match its address and `skip` must not.
 */
export const FILED = {
  // journals that mark each item's type: papers and reviews, not the front matter
  science: { only: /^(Research Article|Report|Review)$/ },
  sciadv: { only: /^(Research Article|Review)$/ },
  scirobotics: { only: /^(Research Article|Review)$/ },
  cell: { only: /^(Article|Short article|Report|Resource|Review)$/ }, // Cell Press: the "online now" feeds; an issue's own feed gives weeks-old dates
  currentbiology: { only: /^(Article|Report|Review)$/ },
  joule: { only: /^(Article|Report|Resource|Review)$/ },
  grl: { only: /^Research Letter$/ },
  mit: { only: /^Research$/ },
  harvard: { only: /^Research$/ },
  berkeley: { only: /^Research$/, not: /^(Awards|Campus )/ },
  washington: { only: /^Research$/, not: /^News roundups$/ },
  eth: { only: /^News$/, not: /^(People|Society & Institution|Teaching & Learning|Honours and prizes|Funding)$/ },
  ucla: { from: /^\/releases\// },
  illinois: { not: /^(Campus News|Honors|Behind the Scenes|Expert Viewpoints)$/ },
  embl: { only: /^Science & Technology$/ },
  wyss: { only: /^Press Releases$/ },
  noaa: { from: /^\/news(-release)?\// },
  physicsworld: { not: /^(Careers|Quiz)$/ },
  asa: { only: /Press Release$/ }, // "191st Press Release": the meeting's number comes first
  ieee: { not: /^(Type-ti|Ieee-.*)$/i }, // "The Institute": IEEE's news for its own members
  techreview: { not: /^The Download$/, skip: /\/book-review/ },
  eos: { not: /^Eos en Español$/ }, // translations of stories already in the feed
  cen: { skip: /^\/(games|acs-news)\// },
  spacecom: { skip: /^\/entertainment\// },
  cbc: { skip: /^\/(radio|news\/entertainment)\// },
  nyt: { skip: /\/(theater|movies|arts|crosswords)\// },
};

/**
 * Outlets whose feed carries no picture and whose article pages may be asked for their share picture (og:image) by
 * api/img.js: robots.txt allows the article for every client and names no AI crawler, and a plain request was answered.
 */
export const PICTURES = ['nsf', 'nasa', 'esa', 'physicsworld', 'nist', 'fermilab', 'carbonbrief', 'eth', 'epfl', 'washington', 'ucla', 'illinois', 'alma', 'embl', 'wyss', 'scripps', 'asa'];

const etoc = (jc) => `https://www.science.org/action/showFeed?type=etoc&feed=rss&jc=${jc}`;
/** [outlet, feed address, topic] */
export const FEEDS = [
  ['science', etoc('science'), 'general'],
  ['sciadv', etoc('sciadv'), 'general'],
  ['pnas', 'https://www.pnas.org/action/showFeed?type=etoc&feed=rss&jc=pnas', 'general'],
  ['mit', 'https://news.mit.edu/rss/research', 'general'],
  ['caltech', 'https://www.caltech.edu/about/news/rss', 'general'],
  ['harvard', 'https://news.harvard.edu/gazette/section/science-technology/feed/', 'general'],
  ['berkeley', 'https://news.berkeley.edu/category/research/feed/', 'general'],
  ['yale', 'https://news.yale.edu/topics/science-technology/rss', 'general'],
  ['eth', 'https://ethz.ch/en/news-and-events/eth-news/news/_jcr_content.feed', 'general'],
  ['epfl', 'https://actu.epfl.ch/feeds/rss/mediacom/en/', 'general'],
  ['washington', 'https://www.washington.edu/news/category/science/feed/', 'general'],
  ['ucla', 'https://newsroom.ucla.edu/rss.xml', 'general'],
  ['illinois', 'https://news.illinois.edu/feed/', 'general'],
  ['nsf', 'https://www.nsf.gov/rss/rss_www_news.xml', 'general'],
  ['bbc', 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', 'general'],
  ['nyt', 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml', 'general'],
  ['guardian', 'https://www.theguardian.com/science/rss', 'general'],
  ['npr', 'https://feeds.npr.org/1007/rss.xml', 'general'],
  ['nbc', 'https://feeds.nbcnews.com/nbcnews/public/science', 'general'],
  ['cbs', 'https://www.cbsnews.com/latest/rss/science', 'general'],
  ['cbc', 'https://www.cbc.ca/webfeed/rss/rss-technology', 'general'],
  ['washpost', 'https://feeds.washingtonpost.com/rss/national/health-science', 'general'],
  ['wired', 'https://www.wired.com/feed/category/science/latest/rss', 'general'],
  ['ars', 'https://feeds.arstechnica.com/arstechnica/science', 'general'],
  ['sciencemag', 'https://www.science.org/rss/news_current.xml', 'general'],
  ['sciam', 'https://www.scientificamerican.com/platform/syndication/rss/', 'general'],
  ['sciencenews', 'https://www.sciencenews.org/feed', 'general'],
  ['quanta', 'https://www.quantamagazine.org/feed/', 'general'],

  ['nasa', 'https://www.nasa.gov/news-release/feed/', 'cosmic'],
  ['esa', 'https://www.esa.int/rssfeed/Our_Activities/Space_Science', 'cosmic'],
  ['eso', 'https://www.eso.org/public/news/feed/', 'cosmic'],
  ['noirlab', 'https://noirlab.edu/public/news/feed/', 'cosmic'],
  ['esahubble', 'https://esahubble.org/news/feed/', 'cosmic'],
  ['alma', 'https://www.almaobservatory.org/en/feed/', 'cosmic'],
  ['mit', 'https://news.mit.edu/rss/topic/astrophysics', 'cosmic'],
  ['nyt', 'https://rss.nytimes.com/services/xml/rss/nyt/Space.xml', 'cosmic'],
  ['guardian', 'https://www.theguardian.com/science/space/rss', 'cosmic'],
  ['npr', 'https://feeds.npr.org/1026/rss.xml', 'cosmic'],
  ['cbs', 'https://www.cbsnews.com/latest/rss/space', 'cosmic'],
  ['spacecom', 'https://www.space.com/feeds.xml', 'cosmic'],
  ['physorg', 'https://phys.org/rss-feed/space-news/', 'cosmic'],

  ['prl', 'https://feeds.aps.org/rss/recent/prl.xml', 'atomic'],
  ['prx', 'https://feeds.aps.org/rss/recent/prx.xml', 'atomic'],
  ['physicsmag', 'https://feeds.aps.org/rss/recent/physics.xml', 'atomic'],
  ['mit', 'https://news.mit.edu/rss/topic/physics', 'atomic'],
  ['mit', 'https://news.mit.edu/rss/topic/chemistry', 'atomic'],
  ['fermilab', 'https://news.fnal.gov/feed/', 'atomic'],
  ['nist', 'https://www.nist.gov/news-events/news/rss.xml', 'atomic'],
  ['physicsworld', 'https://physicsworld.com/feed/', 'atomic'],
  ['cen', 'https://cen.acs.org/feeds/rss/latestnews.xml', 'atomic'],
  ['sciencenews', 'https://www.sciencenews.org/topic/physics/feed', 'atomic'],
  ['physorg', 'https://phys.org/rss-feed/physics-news/', 'atomic'],
  ['physorg', 'https://phys.org/rss-feed/chemistry-news/', 'atomic'],

  ['prl', 'https://feeds.aps.org/rss/tocsec/PRL-AtomicMolecularandOpticalPhysics.xml', 'spectral'], // the journal's own section on light, atoms and molecules
  ['mit', 'https://news.mit.edu/rss/topic/photonics', 'spectral'],
  ['physicsworld', 'https://physicsworld.com/c/optics-photonics/feed/', 'spectral'],
  ['physorg', 'https://phys.org/rss-feed/physics-news/optics-photonics/', 'spectral'],
  ['asa', 'https://acoustics.org/feed/', 'spectral'], // sound: busiest around the society's two meetings a year
  ['physicsworld', 'https://physicsworld.com/c/acoustics/feed/', 'spectral'], // sound: a story every month or two

  ['cell', 'https://www.cell.com/cell/inpress.rss', 'biologic'],
  ['currentbiology', 'https://www.cell.com/current-biology/inpress.rss', 'biologic'],
  ['elife', 'https://elifesciences.org/rss/recent.xml', 'biologic'],
  ['plosbiology', 'https://journals.plos.org/plosbiology/feed/atom', 'biologic'],
  ['mit', 'https://news.mit.edu/rss/topic/biology', 'biologic'],
  ['embl', 'https://www.embl.org/news/feed/', 'biologic'],
  ['wyss', 'https://wyss.harvard.edu/feed/', 'biologic'],
  ['guardian', 'https://www.theguardian.com/science/biology/rss', 'biologic'],
  ['sciencenews', 'https://www.sciencenews.org/topic/life/feed', 'biologic'],
  ['quanta', 'https://www.quantamagazine.org/biology/feed/', 'biologic'],
  ['physorg', 'https://phys.org/rss-feed/biology-news/', 'biologic'],

  ['scirobotics', etoc('scirobotics'), 'engineering'],
  ['joule', 'https://www.cell.com/joule/inpress.rss', 'engineering'],
  ['mit', 'https://news.mit.edu/rss/school/engineering', 'engineering'],
  ['mit', 'https://news.mit.edu/rss/topic/computers', 'engineering'],
  ['ieee', 'https://spectrum.ieee.org/feeds/feed.rss', 'engineering'],
  ['techreview', 'https://www.technologyreview.com/feed/', 'engineering'],
  ['techxplore', 'https://techxplore.com/rss-feed/', 'engineering'],
  ['techxplore', 'https://techxplore.com/rss-feed/robotics-news/', 'engineering'],

  ['grl', 'https://agupubs.onlinelibrary.wiley.com/feed/19448007/most-recent', 'meteorology'],
  ['acp', 'https://acp.copernicus.org/articles/xml/rss2_0.xml', 'meteorology'],
  ['bams', 'https://journals.ametsoc.org/journalissuetocrss/journals/bams/bams-overview.xml', 'meteorology'],
  ['plosclimate', 'https://journals.plos.org/climate/feed/atom', 'meteorology'],
  ['mit', 'https://news.mit.edu/rss/topic/climate-change', 'meteorology'],
  ['noaa', 'https://www.noaa.gov/rss.xml', 'meteorology'],
  ['nasa', 'https://www.nasa.gov/earth/feed/', 'meteorology'],
  ['scripps', 'https://scripps.ucsd.edu/news/feed', 'meteorology'],
  ['nyt', 'https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml', 'meteorology'],
  ['guardian', 'https://www.theguardian.com/world/extreme-weather/rss', 'meteorology'],
  ['npr', 'https://feeds.npr.org/1167/rss.xml', 'meteorology'],
  ['eos', 'https://eos.org/feed', 'meteorology'],
  ['carbonbrief', 'https://www.carbonbrief.org/feed/', 'meteorology'],
  ['insideclimate', 'https://insideclimatenews.org/feed/', 'meteorology'],
  ['physorg', 'https://phys.org/rss-feed/earth-news/', 'meteorology'],
];
