/**
 * Science news feed: the feed reader (api/_feed.js) and the page's own logic (src/modes/news/model.ts).
 * No request is made here; the feed texts below are written for the test.
 */
import { describe, expect, it } from 'vitest';
import { blurb, isNews, keep, parse, readTopic, untex, MAX_AGE_DAYS, PER_FEED, PER_JOURNAL } from '../../api/_feed.js';
// @ts-expect-error plain JavaScript without types
import img from '../../api/img.js';
import { FEEDS, FILED, KINDS, OUTLETS, PICTURES, TOPICS } from '../../src/shared/news/feeds';
import { ago, day, listText, merge, readLists, readSeen, remix, spread, stories, story, type Story } from '../../src/modes/news/model';

const RSS = `<?xml version="1.0"?><rss xmlns:media="http://search.yahoo.com/mrss/"><channel><title>Feed</title><link>https://eos.org/</link>
<item><title><![CDATA[JWST spots &#039;The Bazaar,&#039; a group of <i>early</i> galaxies]]></title>
<link>https://eos.org/news/2026-12-jwst.html?utm_source=rss&amp;utm_medium=feed#top</link>
<description>&lt;p&gt;Astronomers have found a compact group of five galaxies &amp;amp; more.&lt;/p&gt;</description>
<pubDate>Thu, 24 Dec 2026 12:00:00 GMT</pubDate><media:thumbnail url="https://scx1.b-cdn.net/a.jpg" width="90"/></item>
<item rdf:about="x"><title>Second</title><link>http://eos.org/news/second.html</link><description>${'word '.repeat(80)}</description>
<dc:date>2026-12-23T08:00:00Z</dc:date><enclosure url="https://eos.org/b.mp3" type="audio/mpeg"/><enclosure url="https://eos.org/b.png" type="image/png"/></item>
</channel></rss>`;
const ATOM = `<feed xmlns="http://www.w3.org/2005/Atom"><title>The Scientist</title><link href="https://www.the-scientist.com/"/>
<entry><title type="html"><![CDATA[Top Genetics Stories]]></title><link href="https://www.the-scientist.com/top-genetics-75404"/>
<link rel="enclosure" href="https://cdn.the-scientist.com/a.jpg" type="image/jpg"/><updated>2026-12-24T05:00:00.000Z</updated>
<summary type="html"><![CDATA[Revisit the year&rsquo;s most popular articles.&nbsp;]]></summary></entry></feed>`;
const NOW = Date.parse('2026-12-24T18:00:00Z');

describe('feed list', () => {
  it('every feed is https, names a known outlet and topic, and is listed once', () => {
    expect(new Set(FEEDS.map((f) => f[1])).size).toBe(FEEDS.length);
    for (const [o, url, k] of FEEDS) { expect(OUTLETS[o], o).toBeDefined(); expect(url).toMatch(/^https:\/\//); expect(TOPICS[k], k).toBeDefined(); }
  });
  it('every topic has at least three feeds from at least three outlets', () => {
    for (const k of Object.keys(TOPICS)) { const f = FEEDS.filter((x) => x[2] === k); expect(f.length, k).toBeGreaterThanOrEqual(3); expect(new Set(f.map((x) => x[0])).size, k).toBeGreaterThanOrEqual(3); }
  });
  it('pictures and filing rules name only outlets in the list', () => { for (const o of [...PICTURES, ...Object.keys(FILED)]) expect(OUTLETS[o], o).toBeDefined(); });
});

describe('what counts as a source and as news', () => {
  const row = (o: string, t: string, u: string, s = '', c: string[] = []) => ({ o, t, u, d: '2026-12-24', ts: NOW, s, img: '', c });
  it('every outlet has a kind, and every topic is fed by research as well as by news', () => {
    for (const [o, x] of Object.entries(OUTLETS)) expect(KINDS[x[2]], o).toBeDefined();
    for (const k of Object.keys(TOPICS)) { const kinds = new Set(FEEDS.filter((f) => f[2] === k).map((f) => OUTLETS[f[0]][2])); expect(kinds.has('media'), k).toBe(true); expect(kinds.has('journal') || kinds.has('lab'), k).toBe(true); }
  });
  it('leaves out archive pages, pictures of the day, corrections, recordings, lists of the year, paid pieces and campus notices', () => {
    for (const x of [
      row('nasa', 'Standard AO Simplification Archive', 'https://science.nasa.gov/researchers/soma/archive/'),
      row('nasa', 'APOD: 2026 December 24 – A Christmas Tree Star Cluster', 'https://science.nasa.gov/image-article/apod/'),
      row('plosbiology', 'Correction: Resistance mutation supply', 'https://journals.plos.org/x'), row('pnas', 'In This Issue', 'https://www.pnas.org/x'),
      row('guardian', 'Time travel is possible. Here’s how – podcast', 'https://www.theguardian.com/x'), row('sciam', 'The 9 wildest animal discoveries of 2026', 'https://www.scientificamerican.com/x'),
      row('ieee', 'Can Microfluidics Cool Data Centers?', 'https://spectrum.ieee.org/x', 'This article is brought to you by The Lee Company.'), row('caltech', 'Caltech Alum Joseph Kim Named Marshall Scholar', 'https://www.caltech.edu/x'),
      row('caltech', 'Caltech Alumnus Yao Luo Wins APS Award for Work in Computational Physics', 'https://www.caltech.edu/x'), row('nyt', 'The 26 Coolest Scientific Achievements of 2026', 'https://www.nytimes.com/2026/12/22/science/x.html'),
      row('bbc', 'Seven of the biggest scientific discoveries this year - and an exclusive reveal', 'https://www.bbc.co.uk/news/articles/x'), row('spacecom', 'Earth glows like Christmas lights | Space photo of the day for Dec. 24, 2026', 'https://www.space.com/x'),
      row('guardian', 'Just say no to drugs in 35mm film canisters | Brief letters', 'https://www.theguardian.com/x'), row('elife', 'Retraction: Error-driven representation learning', 'https://elifesciences.org/x'),
      row('cbc', 'Wildfires, record-breaking rainfall and heat waves: The top 10 weather events of 2026', 'https://www.cbc.ca/news/x'), row('sciencenews', 'We loved meeting these 6 species this year', 'https://www.sciencenews.org/x'),
      row('guardian', 'Best of 2026: The incredible science of the sleeping brain', 'https://www.theguardian.com/x'), row('esa', 'Watch live: Gaia releases its largest-ever goldmine of cosmic data', 'https://www.esa.int/x'),
      row('spacecom', 'Watch the 1st epic trailer for a film', 'https://www.space.com/x'), row('yale', 'Farewell to a gifted networker', 'https://news.yale.edu/x'), row('pnas', 'Correction for Li et al., Design of a biosensor', 'https://www.pnas.org/x'),
      row('nsf', 'Podcast: Lasers so powerful we can’t measure them', 'https://www.nsf.gov/news/x'), row('scripps', 'Scripps Student Spotlight: A Student', 'https://scripps.ucsd.edu/news/x'),
    ]) expect(isNews(x), x.t).toBe(false);
  });
  it('keeps the news', () => {
    for (const x of [
      row('nasa', 'NASA’s Hubble Telescope Spots Host Star Stripping Planet’s Atmosphere', 'https://science.nasa.gov/missions/hubble/x/'), row('sciam', 'In 2026 scientists came the closest yet to creating artificial life', 'https://www.scientificamerican.com/article/x/'),
      row('bbc', 'New species named after its discoverer', 'https://www.bbc.co.uk/news/articles/x'), row('prl', 'Direct Waves are Not a Meaningful Test of Horizon Properties', 'https://link.aps.org/doi/x'),
      // each of these was dropped by an earlier, wider rule
      row('bbc', 'Final and biggest supermoon of 2026 brightens night sky around the world', 'https://www.bbc.co.uk/news/articles/x'), row('sciam', 'A pancreatic cancer drug is one of the biggest breakthroughs of 2026', 'https://www.scientificamerican.com/article/x/'),
      row('epfl', 'Social scoring: Switzerland awards good and bad points', 'https://actu.epfl.ch/news/x'), row('spacecom', 'SpaceX Starship Flight 16 live updates: TOWER CATCH!', 'https://www.space.com/news/live/x'),
      row('sciencemag', 'Retraction of a landmark superconductivity paper shakes the field', 'https://www.science.org/content/article/x'), row('yale', 'New dinosaur species named after a rock star', 'https://news.yale.edu/x'),
      // and these would be by a rule that took the word alone
      row('npr', 'Video games may slow memory loss, study finds', 'https://www.npr.org/x'), row('npr', 'Crossword puzzles beat brain games for older adults', 'https://www.npr.org/x'),
      row('guardian', 'Climate crisis made 12 extreme weather events worse in 2026, scientists find', 'https://www.theguardian.com/x'), row('bbc', 'Two species of butterfly declared extinct in UK this year', 'https://www.bbc.co.uk/news/articles/x'),
      row('physorg', 'Best of both worlds: Hybrid catalyst combines speed and stability', 'https://phys.org/x'), row('physorg', 'Watch a black hole tear apart a star in most detailed simulation yet', 'https://phys.org/x'),
      row('esa', 'Farewell, Gaia! Spacecraft operations come to an end', 'https://www.esa.int/x'), row('nasa', 'NASA’s Webb Telescope Turns 5', 'https://www.nasa.gov/x'),
      row('prl', 'Correction of atmospheric turbulence with a deep neural network', 'https://link.aps.org/x'), row('pnas', 'Retraction of dendritic spines during sleep consolidates memory', 'https://www.pnas.org/x'),
      row('caltech', 'Why some faces are remembered and others are not', 'https://www.caltech.edu/x'), row('ucla', 'How the brain moves its spotlight of attention', 'https://newsroom.ucla.edu/releases/x'),
    ]) expect(isNews(x), x.t).toBe(true);
  });
  it('goes by the outlet’s own labels and sections where it has them', () => {
    const mit = (c: string[]) => row('mit', 'Surfacing the hidden architecture of synapses', 'https://news.mit.edu/2026/x', '', c);
    expect([isNews(mit(['Research', 'Neuroscience'])), isNews(mit(['Profile', 'Faculty'])), isNews(mit([]))]).toEqual([true, false, false]);
    expect(isNews(row('physicsworld', 'Introducing an analytics platform', 'https://physicsworld.com/a/x/', '', ['Radiotherapy', 'Sponsored']))).toBe(false);
    const aps = (label: string) => isNews(row('physicsmag', 'The Hidden Debt of Writing with AI', 'https://link.aps.org/x', '', ['article', label]));
    expect([aps('Opinion'), aps('EDITORIALS AND ANNOUNCEMENTS'), aps('VIEWPOINTS')]).toEqual([false, false, true]); // a Viewpoint there explains a new paper
    expect(isNews(row('noaa', 'Festive fisheries holiday cards', 'https://www.noaa.gov/stories/x'))).toBe(false);
    expect(isNews(row('noaa', 'Strong winter storm to bring arctic blast', 'https://www.noaa.gov/news/x'))).toBe(true);
    const paper = (type: string) => parse('science', `<item><title>A title</title><link>https://www.science.org/doi/abs/10.1126/science.x</link><dc:type>${type}</dc:type><dc:date>2026-12-24T00:00:00Z</dc:date></item>`)[0];
    expect([isNews(paper('Research Article')), isNews(paper('Books et al.'))]).toEqual([true, false]);
    expect(isNews(row('ucla', 'How airborne microplastics could alter clouds', 'https://newsroom.ucla.edu/in-the-news/x'))).toBe(false); // other outlets' articles
  });
  it('reads the labels of RSS and Atom, and does not send them to the page', async () => {
    expect(parse('embl', '<item><title>A</title><link>https://www.embl.org/news/a</link><category><![CDATA[Science &amp; Technology]]></category><category domain="https://x/">Actin</category></item>')[0].c).toEqual(['Science & Technology', 'Actin']);
    expect(parse('eth', '<entry><title>A</title><link href="https://ethz.ch/a"/><category term="Society &amp;amp; Institution"/><category term="News"/></entry>')[0].c).toEqual(['Society & Institution', 'News']);
    const item = `<rss><item><title>A story</title><link>https://eos.org/a</link><pubDate>${new Date().toUTCString()}</pubDate><category>News</category></item></rss>`;
    const r = await readTopic('meteorology', (async (u: string) => new Response(u.includes('eos.org') ? item : '')) as unknown as typeof fetch);
    expect(JSON.parse(JSON.stringify(r.items[0]))).not.toHaveProperty('c');
  });
  it('a feed with nothing in it counts as none, not as a failure', async () => {
    expect(keep([], NOW)).toEqual([]);
    const r = await readTopic('spectral', (async () => new Response('<rss></rss>')) as unknown as typeof fetch);
    expect([...new Set(Object.values(r.feeds))]).toEqual([0]);
    // a page that asks whether we are a robot answers 200 too: that is no answer, and the page must say so
    const page = await readTopic('spectral', (async () => new Response('<html>Just a moment...</html>')) as unknown as typeof fetch);
    expect([...new Set(Object.values(page.feeds))]).toEqual(['not a feed']);
  });
  it('drops a headline repeated in the summary, but not one that is part of its sentence', () => {
    expect(blurb('<title>New outlook predicts floods</title><description>New outlook predicts floods. It covers six months.</description>')).toBe('It covers six months.');
    expect(blurb('<title>The Garden Initiative</title><description>The Garden Initiative introduces a framework.</description>')).toBe('The Garden Initiative introduces a framework.');
    expect(blurb('<title>A</title><description>El Ni&amp;ntilde;o and Universit&amp;auml;t</description>')).toBe('El Niño and Universität');
  });
  it('writes a physics title’s TeX as characters', () => {
    expect(untex('Superconducting Gap in ${(\\mathrm{La},\\mathrm{Pr})}_{3}{\\mathrm{Ni}}_{2}{\\mathrm{O}}_{7}$ Films')).toBe('Superconducting Gap in (La,Pr)₃Ni₂O₇ Films');
    expect(untex('$CPT$ Symmetry at $10^{-3}$ and ${\\ensuremath{\\alpha}}_{s}$')).toBe('CPT Symmetry at 10⁻³ and αs');
    // marks that carry the meaning: an antineutrino is not a neutrino
    expect(untex('Charged-Current ${\\overline{ν}}_{μ}$ Scattering')).toBe('Charged-Current ν\u0304μ Scattering');
    expect(untex('$\\bar{\\nu }$, $\\overline{\\mathrm{B}}$ and $\\tilde{x}^{2}$')).toBe('ν\u0304, B\u0304 and x\u0303²');
    expect(untex('at $\\sqrt{{s}_{\\mathrm{NN}}}=5.36\\text{ }\\text{ }\\mathrm{TeV}$')).toBe('at √sNN=5.36 TeV');
  });
  it('leaves money, a bare less-than sign and joined-up formulas as written', () => {
    for (const t of ['Battery cost falls from $100 to $50', 'A $1 billion plan and $2 billion more']) expect(untex(t)).toBe(t);
    const title = (t: string) => parse('cen', `<item><title>${t}</title></item>`)[0].t;
    expect(title('Airco opens production site for CO&lt;sub&gt;2&lt;/sub&gt;-to-fuels modules')).toBe('Airco opens production site for CO2-to-fuels modules');
    expect(title('Superconductivity at T &lt; 10 K and pressures &gt; 5 GPa')).toBe('Superconductivity at T < 10 K and pressures > 5 GPa');
    expect(title('&lt;p&gt;One&lt;/p&gt;&lt;p&gt;two&lt;/p&gt;')).toBe('One two');
  });
  it('keeps a journal’s abstract, not its authors or citation', () => {
    expect(blurb('<description>Author(s): A. Person&lt;br/&gt;&lt;p&gt;We measure a thing.&lt;/p&gt;&lt;br/&gt;[Phys. Rev. Lett. 137, 260202] Published Wed</description>', true)).toBe('We measure a thing.');
    expect(blurb('<description>Science, Volume 394, Issue 6831, December 2026.</description>', true)).toBe('');
  });
  it('reads the date Science’s news feed writes with spaces, and shows fewer papers than news stories', () => {
    expect(parse('sciencemag', '<item><title>A</title><link>https://www.science.org/content/article/a</link><dc:date>2026-12-24 T02:00:00 Z</dc:date></item>')[0].ts).toBe(Date.parse('2026-12-24T02:00:00Z'));
    expect(keep(Array.from({ length: 40 }, (_, i) => ({ ...row('prl', 'P', `https://link.aps.org/${i}`), ts: NOW - i })), NOW)).toHaveLength(PER_JOURNAL);
  });
});

describe('reading a feed', () => {
  it('reads RSS: the headline as written, a clean link, the date, the summary and the picture', () => {
    const [a, b] = parse('eos', RSS);
    expect(a).toMatchObject({ o: 'eos', t: "JWST spots 'The Bazaar,' a group of early galaxies", u: 'https://eos.org/news/2026-12-jwst.html', d: '2026-12-24', s: 'Astronomers have found a compact group of five galaxies & more.', img: 'https://scx1.b-cdn.net/a.jpg' });
    expect(b.u).toBe('https://eos.org/news/second.html'); // http written by the feed becomes https
    expect(b.d).toBe('2026-12-23');
    expect(b.img).toBe('https://eos.org/b.png'); // the picture, not the sound file
  });
  it('cuts a long summary to about 240 characters at a word', () => {
    const s = parse('eos', RSS)[1].s;
    expect(s.length).toBeLessThanOrEqual(241);
    expect(s.endsWith('word…')).toBe(true);
    expect(blurb('<description>Short one. &lt;p&gt;The post A appeared first on B.&lt;/p&gt;</description>')).toBe('Short one.');
  });
  it('reads Atom', () => {
    expect(parse('thescientist', ATOM)).toEqual([{ o: 'thescientist', t: 'Top Genetics Stories', u: 'https://www.the-scientist.com/top-genetics-75404', d: '2026-12-24', ts: Date.parse('2026-12-24T05:00:00Z'), s: 'Revisit the year’s most popular articles.', img: 'https://cdn.the-scientist.com/a.jpg', c: [] }]);
  });
  it('keeps only dated stories on the outlet’s own site, not from the future, not too old, newest first', () => {
    const row = (u: string, ts: number, t = 'T') => ({ o: 'eos', t, u, d: ts ? new Date(ts).toISOString().slice(0, 10) : '', ts, s: '', img: '' });
    const rows = [row('https://eos.org/old', NOW - (MAX_AGE_DAYS + 1) * 864e5), row('https://eos.org/b', NOW - 2 * 864e5), row('https://evil.example/x', NOW), row('https://eos.org/a', NOW - 864e5),
      row('https://eos.org/future', NOW + 3 * 864e5), row('https://eos.org/undated', 0), row('https://eos.org/untitled', NOW, '')];
    expect(keep(rows, NOW).map((x) => x.u)).toEqual(['https://eos.org/a', 'https://eos.org/b']);
    expect(keep(Array.from({ length: 90 }, (_, i) => row(`https://eos.org/${i}`, NOW - i * 1000)), NOW)).toHaveLength(PER_FEED);
  });
  it('a feed that fails is named and the others are still shown; a story in two of a topic’s feeds is shown once', async () => {
    const xml = RSS.replace(/2026-12-2\dT?[^<]*|Thu, 24 Dec 2026 12:00:00 GMT/g, new Date().toUTCString());
    const fetcher = (async (url: string) => (/eos\.org|carbonbrief/.test(url) ? new Response(xml) : url.includes('nytimes') ? new Response('no', { status: 503 }) : Promise.reject(new Error('timed out')))) as unknown as typeof fetch;
    const r = await readTopic('meteorology', fetcher);
    expect(r.feeds['https://eos.org/feed']).toBe(2);
    expect(r.feeds['https://rss.nytimes.com/services/xml/rss/nyt/Climate.xml']).toBe('HTTP 503');
    expect(r.feeds['https://www.noaa.gov/rss.xml']).toBe('timed out');
    expect(r.items.map((x) => [x.u, x.k]).sort()).toEqual([['https://eos.org/news/2026-12-jwst.html', 'meteorology'], ['https://eos.org/news/second.html', 'meteorology']]);
  });
});

describe('an article’s share picture', () => {
  const ask = async (u: string, pages: Record<string, [number, string]>) => {
    const asked: string[] = [], real = globalThis.fetch;
    globalThis.fetch = (async (a: string) => { asked.push(a); const [status, x] = pages[a]; return status === 200 ? new Response(x) : new Response(null, { status, headers: { location: x } }); }) as unknown as typeof fetch;
    let body = '';
    const res = { statusCode: 0, setHeader() {}, end(b: string) { body = b; } };
    try { await img({ url: `/api/img?u=${encodeURIComponent(u)}` } as never, res as never); } finally { globalThis.fetch = real; }
    return { asked, status: res.statusCode, img: (JSON.parse(body) as { img: string | null }).img };
  };
  const page = '<head><meta property="og:image" content="https://www.nasa.gov/a.jpg"></head>', a = 'https://www.nasa.gov/a';
  it('follows a redirect only to an address that may be opened itself', async () => {
    expect(await ask(a, { [a]: [200, page] })).toEqual({ asked: [a], status: 200, img: 'https://www.nasa.gov/a.jpg' });
    expect(await ask(a, { [a]: [301, '/b'], 'https://www.nasa.gov/b': [200, page] })).toMatchObject({ asked: [a, 'https://www.nasa.gov/b'], img: 'https://www.nasa.gov/a.jpg' });
    expect(await ask(a, { [a]: [302, 'https://phys.org/x'] })).toEqual({ asked: [a], status: 200, img: null }); // read by feed only: never opened
    expect(await ask('https://phys.org/x', {})).toEqual({ asked: [], status: 400, img: null });
  });
  it('reads the address to the quote it began with, in either order of the attributes', async () => {
    const at = async (meta: string) => (await ask(a, { [a]: [200, `<head>${meta}</head>`] })).img;
    expect(await at('<meta property="og:image" content="https://www.nasa.gov/saturn\'s-rings.jpg" />')).toBe("https://www.nasa.gov/saturn's-rings.jpg");
    expect(await at("<meta content='https://www.nasa.gov/a.jpg?x=1&amp;y=2' property='og:image'>")).toBe('https://www.nasa.gov/a.jpg?x=1&y=2');
    expect(await at('<meta property="og:image" content="/a.jpg">')).toBeNull();
  });
});

describe('the page', () => {
  const s = (u: string, ts: number, k: Story['k'] = 'cosmic'): Story => ({ t: `T ${u}`, o: 'eos', u: `https://eos.org/${u}`, d: '2026-12-24', ts, k, s: '', img: '' });
  it('refuses a story it cannot show safely', () => {
    expect(story({ ...s('a', 1) })).not.toBeNull();
    for (const bad of [{ u: 'javascript:alert(1)' }, { u: 'https://evil.example/a' }, { o: 'nobody' }, { t: '' }, { d: 'today' }, { k: 'gossip' }]) expect(story({ ...s('a', 1), ...bad })).toBeNull();
    expect(story({ ...s('a', 1), img: 'http://x/y.jpg' })?.img).toBe('');
    expect(stories('nonsense')).toEqual([]);
  });
  it('merges topics newest first, shows a story once and keeps the narrower topic', () => {
    const m = merge([[s('a', 3, 'general'), s('b', 1, 'general')], [s('a', 3, 'cosmic'), s('c', 2, 'cosmic')]]);
    expect(m.map((x) => [x.u.slice(-1), x.k])).toEqual([['a', 'cosmic'], ['c', 'cosmic'], ['b', 'general']]);
  });
  it('shows a headline passed on by a second outlet once, from the first', () => {
    const t = 'Physicists use light to “see” an atom, without actually illuminating it', a = { ...s('a', 5), t }, b: Story = { ...s('b', 9), o: 'physorg', u: 'https://phys.org/b', t: t.replace(/[“”]/g, "'") };
    expect(merge([[b], [a, s('c', 1)]]).map((x) => x.u.slice(-1))).toEqual(['a', 'c']);
    expect(merge([[{ ...s('a', 5), t: 'Editorial' }, { ...s('b', 9), t: 'Editorial' }]])).toHaveLength(2); // too short to be sure
    // one outlet using a headline again has written a new story: the newest is shown
    expect(merge([[{ ...s('old', 1), t }, { ...s('new', 9), t }]]).map((x) => x.u)).toEqual(['https://eos.org/new']);
  });
  it('mixes outlets and kinds within a day, keeps the newest day first, and loses none', () => {
    const H = 36e5, x = (o: string, n: number, hoursOld: number): Story => { const ts = NOW - hoursOld * H; return { ...s(`${o}${n}`, ts), o, d: new Date(ts).toISOString().slice(0, 10) }; };
    const items = [x('bbc', 1, 0), x('bbc', 2, 0.5), x('bbc', 3, 1), x('bbc', 4, 1.5), x('nyt', 1, 2), x('prl', 1, 5)];
    const got = spread(items);
    expect(got.map((y) => y.o)).toEqual(['bbc', 'nyt', 'prl', 'bbc', 'bbc', 'bbc']);
    expect(new Set(got)).toEqual(new Set(items));
    // sixty stories of today from one outlet still come before yesterday's only paper
    const many = [...Array.from({ length: 60 }, (_, i) => x('bbc', i, i * 0.1)), x('prl', 1, 20)];
    expect(spread(many).at(-1)?.o).toBe('prl');
  });
  it('remix puts unseen stories first and loses none', () => {
    const items = ['a', 'b', 'c', 'd', 'e', 'f'].map((u, i) => s(u, i));
    const seen = new Set([items[0].u, items[3].u]);
    let n = 0;
    const out = remix(items, seen, () => ((n += 0.37) % 1));
    expect(out).toHaveLength(6);
    expect(new Set(out)).toEqual(new Set(items));
    expect(out.slice(4).every((x) => seen.has(x.u))).toBe(true);
    expect(out.slice(0, 4).some((x) => seen.has(x.u))).toBe(false);
  });
  it('writes ages and dates', () => {
    expect([ago(NOW - 30e3, NOW), ago(NOW - 5 * 6e4, NOW), ago(NOW - 3 * 36e5, NOW), ago(NOW - 2 * 864e5, NOW), ago(0, NOW), ago(NOW + 6e4, NOW)]).toEqual(['just now', '5 min ago', '3 h ago', '2 d ago', '', '']);
    expect(day('2026-12-04')).toBe('4 Dec 2026');
  });
  it('reads saved lists and seen stories from storage, whatever is in it', () => {
    expect(readLists(null)).toEqual([{ n: 'Read later', items: [] }]);
    expect(readLists('{broken')).toEqual([{ n: 'Read later', items: [] }]);
    const lists = readLists(JSON.stringify([{ n: 'Space', items: [s('a', 1), { t: 'x', u: 'https://evil.example' }] }, 'junk']));
    expect(lists).toEqual([{ n: 'Space', items: [s('a', 1)] }]);
    expect(listText(lists[0])).toBe('Space\n\nT a\nEos, 24 Dec 2026\nhttps://eos.org/a');
    expect([...readSeen('["https://eos.org/a",5]')]).toEqual(['https://eos.org/a']);
    expect(readSeen('nope').size).toBe(0);
  });
});
