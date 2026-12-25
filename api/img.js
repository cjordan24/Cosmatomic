// GET /api/img?u=<article address>: the article's own share picture (its og:image), for feed cards whose feed item carries none.
// Only outlets listed in PICTURES (src/shared/news/feeds.js) are asked, with one plain request; if a page refuses, the card stays
// without a picture. The page is read only as far as the tag, and the CDN keeps the answer for a week, so each article is asked once.
import { OUTLETS, PICTURES, UA, ent } from './_feed.js';

const allowed = (u) => u.length <= 400 && PICTURES.some((o) => OUTLETS[o][1].test(u));

export default async function handler(req, res) {
  const u = new URL(req.url || '/', 'http://x').searchParams.get('u') || '';
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!allowed(u)) { res.statusCode = 400; res.end('{"img":null}'); return; }
  let img = null;
  try {
    const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 8000);
    // a redirect is followed only to an address that may itself be opened, so it can never lead to an outlet we read by feed only
    let at = u, r;
    for (let hop = 0; hop < 4; hop++) {
      r = await fetch(at, { headers: { 'user-agent': UA, accept: 'text/html' }, redirect: 'manual', signal: ac.signal });
      const to = r.status >= 300 && r.status < 400 ? r.headers.get('location') : null;
      if (!to) break;
      at = new URL(to, at).toString();
      if (!allowed(at)) break;
    }
    if (r.ok) {
      const dec = new TextDecoder();
      let html = '';
      for await (const chunk of r.body) {
        html += dec.decode(chunk, { stream: true });
        // the address ends at the quote it began with: an apostrophe inside double quotes is part of it
        const m = html.match(/<meta[^>]+property=["']og:image["'][^>]*?content=(?:"([^"]+)"|'([^']+)')/i) || html.match(/<meta[^>]+?content=(?:"([^"]+)"|'([^']+)')[^>]*property=["']og:image["']/i);
        if (m) { const v = ent(m[1] ?? m[2]); if (/^https:\/\//.test(v)) img = v; break; }
        if (html.length > 4e5 || /<\/head>/i.test(html)) break;
      }
      ac.abort();
    }
    clearTimeout(timer);
  } catch { /* no picture */ }
  res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${img ? 604800 : 3600}`);
  res.statusCode = 200;
  res.end(JSON.stringify({ img }));
}
