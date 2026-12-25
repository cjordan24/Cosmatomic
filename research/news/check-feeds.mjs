// Checks every feed in src/shared/news/feeds.js, or the addresses given as arguments, the way a feed must be checked
// before it is added:  node research/news/check-feeds.mjs [https://site/feed.xml ...]
//   1. the site's robots.txt is read; it must allow the feed's address for every client ("*");
//   2. a robots.txt that turns away AI crawlers by name, from the whole site or any part of it, is a refusal for this project (the owner's rule), as is one that cannot be read;
//   3. the feed is asked for once, with the same plain reader name the site function uses; it must answer 200 with dated items.
// One request per feed and one per site, with a pause between. Nothing is retried and no refusal is worked round.
import { FEEDS } from '../../src/shared/news/feeds.js';
import { UA, keep, parse } from '../../api/_feed.js';

const AI = /^(gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic-ai|ccbot|google-extended|perplexitybot|bytespider|applebot-extended|amazonbot|meta-externalagent|cohere-ai)$/i;
const get = (u) => fetch(u, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(15000) });
function groups(txt) {
  const out = []; let cur = null, lastUA = false;
  for (const raw of txt.split(/\r?\n/)) {
    const m = raw.replace(/#.*/, '').trim().match(/^([A-Za-z-]+)\s*:\s*(.*)$/); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'user-agent') { if (!lastUA) { cur = { ua: [], rules: [] }; out.push(cur); } cur.ua.push(v.toLowerCase()); lastUA = true; }
    else { lastUA = false; if ((k === 'allow' || k === 'disallow') && cur) cur.rules.push([k, v]); }
  }
  return out;
}
const rx = (p) => new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`);
/** the longest matching rule of the "*" group wins; allow wins a tie */
function star(gs, path) {
  let best = ['allow', ''];
  for (const g of gs.filter((x) => x.ua.includes('*'))) for (const [k, v] of g.rules) if (v && rx(v).test(path) && (v.length > best[1].length || (v.length === best[1].length && k === 'allow'))) best = [k, v];
  return best;
}
const robots = new Map();
const rows = process.argv.length > 2 ? process.argv.slice(2).map((u) => ['?', u, '?']) : FEEDS;
let bad = 0;
for (const [o, url, topic] of rows) {
  const U = new URL(url);
  if (!robots.has(U.origin)) {
    try { const r = await get(`${U.origin}/robots.txt`); robots.set(U.origin, r.status === 404 ? { gs: [] } : r.ok ? { gs: groups(await r.text()) } : { unread: `HTTP ${r.status}` }); }
    catch (e) { robots.set(U.origin, { unread: String(e.message) }); }
  }
  const rb = robots.get(U.origin);
  let verdict;
  if (rb.unread) verdict = `REFUSED: robots.txt not read (${rb.unread})`;
  else {
    const [k, rule] = star(rb.gs, U.pathname + U.search);
    const ai = [...new Set(rb.gs.filter((g) => g.rules.some(([kk, v]) => kk === 'disallow' && v)).flatMap((g) => g.ua.filter((u) => AI.test(u))))];
    if (k === 'disallow') verdict = `REFUSED: robots.txt disallows ${rule}`;
    else if (ai.length) verdict = `REFUSED: robots.txt turns away ${ai.length} AI crawlers by name`;
    else {
      try {
        const r = await get(url);
        if (!r.ok) verdict = `REFUSED: HTTP ${r.status}`;
        else { const all = parse(o, await r.text()), kept = o === '?' ? all : keep(all); verdict = all.length ? `ok: ${all.length} items, ${kept.length} kept, newest ${all.map((x) => x.d).sort().pop() || 'undated'}, ${all.filter((x) => x.img).length} with a picture` : 'REFUSED: no items'; }
      } catch (e) { verdict = `REFUSED: ${e.message}`; }
    }
  }
  if (!verdict.startsWith('ok')) bad++;
  console.log(`${topic.padEnd(12)} ${url}\n             ${verdict}`);
  await new Promise((r) => setTimeout(r, 400));
}
console.log(`\n${rows.length - bad} of ${rows.length} feeds pass.`);
process.exitCode = bad ? 1 : 0;
