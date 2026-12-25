# Science news feed (`#/news`)

Live headlines from journals', universities', laboratories' and news outlets' own RSS and Atom feeds: all of science at `#/news`, and one feed per topic at
`#/news/<topic>` (general, cosmic, atomic, spectral, biologic, engineering, meteorology). Brought over from the Lodestar
Network Feed on 24 Dec 2026 at the owner's request.

## What is shown, and what is not
- The outlet's headline, word for word, as a link to its article; the feed's own summary cut to about 240 characters;
  the feed's picture, or the article's share picture (`og:image`), credited and loaded from the outlet's server.
- Never the article body. Nothing is written, rewritten or checked by this site: a headline is news, not one of the
  site's sourced values, and the page says so under "About this feed".
- A story's topic is the section its outlet filed it under, never a keyword guess. A story in two topics is shown once
  under the mode's topic rather than "General science".
- Four kinds of source, shown on each card (`KINDS`; the owner's request, 25 Dec 2026): journals, universities, laboratories and agencies, news outlets.
- Nothing older than 14 days. At most 25 stories a feed, 12 for a journal.
- What is not news is left out by `isNews()` in `api/_feed.js`, in this order:
  1. **the outlet's own filing** (`FILED` in `feeds.js`): MIT, Harvard, Berkeley and Washington only what they label Research, EMBL only Science & Technology, journals that mark item types only papers and reviews, NOAA only its news pages, and not IEEE's member news, C&EN's games, Space.com's film pages or MIT Technology Review's newsletter;
  2. labels and addresses that mean the same everywhere: sponsored, podcast, video, opinion and editorial, picture pages, NASA's `/soma/` archive. Physics Magazine's "Viewpoints" stay: each explains a new paper;
  3. **the form of the headline**, for what no label shows: "– podcast", "Photo of the day", "The 9 wildest … of 2026", "Correction:", and campus notices such as prizes and appointments. Never the subject.
  An odd one still gets through and a real story can be lost. When changing a rule, save the feeds once and read what it drops *and* what it keeps: the first version of these rules dropped "Biggest supermoon of 2026" and an EPFL study, the second would have dropped "12 extreme weather events worse in 2026", "Best of both worlds: …" and an agency's farewell to a spacecraft. ETH labels grants and appointments "Research" too, so that label alone does not let a story in.
- Order (`spread()` in `model.ts`): newest day first; within a day newest first with outlets and kinds mixed.
- The same headline from two outlets (a university's release at Phys.org) is shown once, from whichever had it first. When one outlet uses a headline again, its newest story is shown.
- Headlines are the outlet's, so nothing that carries meaning may be lost in reading them: TeX is written as characters, overlines and roots included (an antineutrino is not a neutrino), and `CO<sub>2</sub>` stays one word.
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
2. the feed answers a plain request with HTTP 200 and dated items;
3. if the feed's site or its article site names AI crawlers in robots.txt, it is read **through its public feed only**: it is never put in `PICTURES`, so its article pages are never opened (the owner's decision, 25 Dec 2026: "Allow RSS feeds only"). The checker marks these `FEED ONLY`, and fails if one is in `PICTURES`.
Nothing is retried and no refusal is worked round. All 93 rows passed on 25 Dec 2026; 44 of them are feed only. A web page in place of a robots.txt (a robot check) counts as not read, never as a robots.txt without rules: Optica and Optics Express were taken out for this on 25 Dec 2026, although their feeds still answered.

Phys.org and Tech Xplore answer HTTP 429 when asked for many feeds many times at once (seen in testing with five pages open at the same moment). Do not test in bursts.

Taken out on 25 Dec 2026: NASA's `science.nasa.gov/feed/` (lists every page it publishes, old archive pages included) and its technology feed, Astronomy Magazine (mostly sky guides), The Scientist, Smithsonian, Universe Today, and ScienceDaily (republishes releases from institutions now read directly).

Sound (25 Dec 2026): the Acoustical Society of America's press releases (`acoustics.org/feed/`, only items it labels "… Press Release"; shown as "Lab or agency", the nearest of the four kinds for a learned society) and Physics World's acoustics section. The society's releases come in bursts around its two meetings a year, and Physics World has an acoustics story every month or two, so between meetings Spectral can again have nothing on sound.

Tried on 24 and 25 Dec 2026 and not used:
- for sound: the Journal of the Acoustical Society of America (`pubs.aip.org/asa/jasa` answers a script with a robot check, 403, so its feed address could not be read from it; the address was not guessed at), `acousticalsociety.org/feed/` (job adverts), Acoustics Today (a magazine issue twice a year, with obituaries and columns).
- for Spectral in place of Optica: Frontiers in Photonics and in Acoustics (newest papers a month old), Physical Review Applied (mostly not about light), Advanced Photonics and Opto-Electronic Advances (no items at the addresses tried).
- robots.txt disallows the feed: New Scientist, Sky & Telescope, Cold Spring Harbor.
- robots.txt or the site refused or could not be read: **Nature** (robots.txt 503 on every try, though its feeds answer), JACS, A&A, IOP, Stanford, Oxford, Johns Hopkins, Columbia, Michigan, Pennsylvania, Toronto, UC Santa Cruz, UCL, Berkeley Lab, Argonne, JPL, PPPL, NOAA Research, USGS, Chemistry World, Symmetry, NIH.
- no feed at the addresses tried: CERN, SLAC, Oak Ridge, Brookhaven, Pacific Northwest, Ames, Max Planck, PSI, DESY, RIKEN, LIGO, HHMI, Allen Institute, ECMWF, Met Office, Cambridge, Imperial, Edinburgh, Manchester, Tokyo, Kyoto, Delft, Chicago, Brown, Duke, Rice, Carnegie Mellon, UC San Francisco, UC Davis.
- readable but mostly campus news, other outlets' articles or out of date: Georgia Tech, Purdue, Wisconsin, Texas, Colorado, Northwestern, Princeton, Cornell, Arizona, Woods Hole, Janelia, UCAR (2018), Salk, Sanger.

Links: on 25 Dec 2026 the two newest links of each outlet whose pages may be opened were opened (one each for UCLA and Illinois, added later). All that answered were live, and where a page gave a date it matched the feed's (one Yale page was four days older). PNAS, BAMS, NOAA and Inside Climate News answered 403 to a script, so theirs are unchecked, as are those of every feed-only outlet: for these only the address is checked (it must be on the outlet's own site).

A feed address that answers 200 with a web page (a robot check, say) is shown as "did not answer (not a feed)", never as a feed with no stories.

Pictures: `api/img.js` opens an article only for outlets in `PICTURES`, and follows a redirect only to another such address; the checker fails if one of them is feed only or if robots.txt disallows its articles. Yale is left out because its stories are spread over many hosts.

## Kept in the reader's browser only
`vv.news.lists` (named lists, whole cards) and `vv.news.seen` (the newest 3,000 addresses seen, for Remix). No accounts.
