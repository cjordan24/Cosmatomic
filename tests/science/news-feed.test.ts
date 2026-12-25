/**
 * Science news feed: the feed reader (api/_feed.js) and the page's own logic (src/modes/news/model.ts).
 * No request is made here; the feed texts below are written for the test.
 */
import { describe, expect, it } from 'vitest';
import { blurb, keep, parse, readTopic, MAX_AGE_DAYS, PER_FEED } from '../../api/_feed.js';
import { FEEDS, OUTLETS, PICTURES, TOPICS } from '../../src/shared/news/feeds';
import { ago, day, listText, merge, readLists, readSeen, remix, stories, story, type Story } from '../../src/modes/news/model';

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
  it('pictures are asked only of outlets in the list', () => { for (const o of PICTURES) expect(OUTLETS[o], o).toBeDefined(); });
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
    expect(parse('thescientist', ATOM)).toEqual([{ o: 'thescientist', t: 'Top Genetics Stories', u: 'https://www.the-scientist.com/top-genetics-75404', d: '2026-12-24', ts: Date.parse('2026-12-24T05:00:00Z'), s: 'Revisit the year’s most popular articles.', img: 'https://cdn.the-scientist.com/a.jpg' }]);
  });
  it('keeps only dated stories on the outlet’s own site, not from the future, not too old, newest first', () => {
    const row = (u: string, ts: number, t = 'T') => ({ o: 'eos', t, u, d: ts ? new Date(ts).toISOString().slice(0, 10) : '', ts, s: '', img: '' });
    const rows = [row('https://eos.org/old', NOW - (MAX_AGE_DAYS + 1) * 864e5), row('https://eos.org/b', NOW - 2 * 864e5), row('https://evil.example/x', NOW), row('https://eos.org/a', NOW - 864e5),
      row('https://eos.org/future', NOW + 3 * 864e5), row('https://eos.org/undated', 0), row('https://eos.org/untitled', NOW, '')];
    expect(keep(rows, NOW).map((x) => x.u)).toEqual(['https://eos.org/a', 'https://eos.org/b']);
    expect(keep(Array.from({ length: 90 }, (_, i) => row(`https://eos.org/${i}`, NOW - i * 1000)), NOW)).toHaveLength(PER_FEED);
  });
  it('a feed that fails is named and the others are still shown; a story in two feeds is shown once', async () => {
    const xml = RSS.replace(/2026-12-2\dT?[^<]*|Thu, 24 Dec 2026 12:00:00 GMT/g, new Date().toUTCString());
    const fetcher = (async (url: string) => (url.includes('eos.org') ? new Response(xml) : url.includes('sciencedaily') ? new Response('no', { status: 503 }) : Promise.reject(new Error('timed out')))) as unknown as typeof fetch;
    const r = await readTopic('meteorology', fetcher);
    expect(r.feeds['https://eos.org/feed']).toBe(2);
    expect(r.feeds['https://www.sciencedaily.com/rss/earth_climate/weather.xml']).toBe('HTTP 503');
    expect(r.feeds['https://www.noaa.gov/rss.xml']).toBe('timed out');
    expect(r.items.map((x) => x.k)).toEqual(['meteorology', 'meteorology']);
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
