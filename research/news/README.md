# Science news feed (`#/news`)

Live headlines from science outlets' own RSS and Atom feeds: all of science at `#/news`, and one feed per topic at
`#/news/<topic>` (general, cosmic, atomic, spectral, biologic, engineering, meteorology). Brought over from the Lodestar
Network Feed on 24 Dec 2026 at the owner's request.

## What is shown, and what is not
- The outlet's headline, word for word, as a link to its article; the feed's own summary cut to about 240 characters;
  the feed's picture, or the article's share picture (`og:image`), credited and loaded from the outlet's server.
- Never the article body. Nothing is written, rewritten or checked by this site: a headline is news, not one of the
  site's sourced values, and the page says so under "About this feed".
- A story's topic is the section its outlet filed it under, never a keyword guess. A story in two topics is shown once
  under the mode's topic rather than "General science".
- If the live feed cannot be reached the page says so and shows nothing in its place.

## Files
- `src/shared/news/feeds.js` (+ `feeds.d.ts`): topics, outlets, the feed list and the outlets whose pages may be asked for a picture. Plain JavaScript because the page and the functions both read it.
- `api/_feed.js`: reader for RSS, RDF and Atom, no dependencies. `api/news.js`: `/api/news?topic=K`, one topic per call, kept by the CDN for 15 minutes. `api/img.js`: `/api/img?u=<article>`, kept for a week.
- `src/modes/news/`: `model.ts` (merging, remix, lists, validation), `NewsView.tsx`, `news.css`.
- `vite.config.ts` answers `/api/news` and `/api/img` in `npm run dev` and `npm run preview`. A plain static host has no `/api`.
- Tests: `tests/science/news-feed.test.ts` (offline), `tests/e2e/news-feed.spec.ts` (answers `/api` itself; asks no outside site).

## Rules for a feed
Run `node research/news/check-feeds.mjs` (all rows) or `node research/news/check-feeds.mjs <address>` (a candidate). A feed is used only if:
1. the site's robots.txt was read and allows the feed's address for every client;
2. that robots.txt does not turn away AI crawlers by name, from the whole site or any part of it (the owner's rule: such a site is a refusal for every script);
3. the feed answers a plain request with HTTP 200 and dated items.
Nothing is retried and no refusal is worked round. All 47 rows passed on 24 Dec 2026.

Left out on 24 Dec 2026, with the reason:
- robots.txt names AI crawlers: Phys.org and Tech Xplore (barred from `/news/` only; found late, after one article page of each had been asked for a picture: that was a mistake and is not repeated), Science News, Scientific American, Ars Technica, BBC, The New York Times, The Guardian, IEEE Spectrum, Space.com, Live Science, MIT Technology Review, C&EN, SpaceNews, The Conversation, Yale Climate Connections, Copernicus, EurekAlert.
- robots.txt disallows the feed: New Scientist, Sky & Telescope.
- robots.txt or the site could not be read: Nature (503), NPR, APS Physics (403 on articles), Chemistry World (403), Symmetry (403), NIH (403), JPL feed (403), The Engineer (403).
- no working feed found: CERN, NRAO, Optica, SPIE, WMO, ECMWF, UCAR, NOAA Climate.gov, Met Office blog, AAS Nova (600 items a request: too heavy).

Pictures: `api/img.js` opens an article only for outlets in `PICTURES`, each checked the same way. The Scientist and NOAA
answered 403 to that request and are never asked.

## Kept in the reader's browser only
`vv.news.lists` (named lists, whole cards) and `vv.news.seen` (the newest 3,000 addresses seen, for Remix). No accounts.
