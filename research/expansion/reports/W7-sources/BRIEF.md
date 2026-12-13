# W7 source repair and re-audit: brief for each auditor (2026-12-13)

**Goal:** the concepts in your group were *not* edited in W6 because their cited pages could not back their text (PDFs,
archive.org catalogue records, front pages, the wrong page). Your job is in two parts:
1. **Find readable pages** that support the text, and record them as new sources (or reuse sources already in the index).
2. **Re-audit every sentence** of your concepts against the old and new pages, one verdict per sentence.

Read-only: **you edit no file under `src/`**. You write one JSON report. The orchestrator re-fetches every new page, re-checks
every quote mechanically, and applies the edits.

Work in `/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion`. Never touch the sibling `Cosmatomic` folder.

## Your input
`research/expansion/reports/W7-sources/in/<GROUP>.json`: a list of concepts, each with `sources` (id, title, url, `usedFor`)
and `sentences` (`sid`, `field`, `text`, and `w6` = the W6 verdict and its reason, as a hint about what was wrong).
`research/expansion/reports/W7-sources/in/_existing-sources.json`: every source id already in the project (id, title, url, usedFor).
You may cite an existing source that is not yet on the concept (e.g. `hyperphysics-ohm`), if its page supports the sentence.

## How to read a page (only this tool, for every page you cite)
```
python3 -I /private/tmp/claude-501/s/207238914700/scratchpad/w7tools/pagetext.py fetch <url>          # prints a cache file path; read that file
python3 -I /private/tmp/claude-501/s/207238914700/scratchpad/w7tools/pagetext.py has <url> "<quote>"  # FOUND / NOT-FOUND
```
It checks robots.txt before the first fetch of a site and refuses disallowed pages. It reads HTML text only (no PDFs,
no formula images). You **may use WebSearch** to *find* candidate URLs; you may not use WebFetch, curl or anything else to read
them. A page you cite must have been read with `pagetext.py fetch`.

## Rules for a new source
1. **Reputable and stable:** a university course or department page, a government science agency (NASA, NOAA/NWS, USGS,
   NIST physics reference, NIH/NCBI where readable), a national lab or museum, a learned society, or an established educational
   reference with a named author or institution (HyperPhysics, Kimball's Biology Pages, Penn State METEO e-courses, Paul's Online
   Math Notes, chemguide, physics.info, MIT OCW HTML pages, UCAR/COMET, etc.). No blogs, forums, content farms, AI-written sites,
   vendor marketing, Q&A sites or video pages.
2. **Off-limits, even if a link leads there:** openstax.org and LibreTexts copies of OpenStax books, Wikipedia (any language or
   mirror), education.jlab.org, ams.org, iopscience.iop.org, export.arxiv.org, Springer link PDFs, wiki.cosmos.esa.int,
   kinetics.nist.gov, nap.nationalacademies.org, IUPAC Gold Book, webb.nasa.gov, adsabs /abs and /full, britannica.com.
3. **Readable:** the page text (from `pagetext.py fetch`) must contain the content. No PDF, no catalogue/landing page, no
   front page, no page whose content is only in images. A page that only renders with JavaScript is unreadable here.
4. **The page itself, not its links.** `usedFor` lines record only what *that* page says, in your words, each ≤ 40 words.
5. **Few and good:** prefer one page that covers most of a concept over many fragments. About 1–4 new pages per concept.
6. **Ids:** kebab-case, descriptive, not in `_existing-sources.json` (e.g. `ncbi-alberts-membrane-potential`,
   `noaa-jetstream-layers`). If the same URL is already in the index, reuse its id instead of adding one.

## Verdict for each sentence (one per sid, none skipped)
- **SUPPORTED**: a page (old or new) says it: same meaning, same numbers, same conditions. Give `src` and `quote`: an exact run
  of ≤ 30 words copied from the fetched page text that carries the claim. Prefer a quote that holds the claim's key term.
- **FIX**: part of it is supported, but wording, a number, a condition or a causal claim goes beyond the page. Give `new`: the
  corrected sentence using only what the page supports (plain language, same reading level, about the same length), plus `src`,
  `quote` (for the new text) and `why` (≤ 20 words).
- **DROP**: no readable page you could find supports it and it cannot be repaired. Give `why`.
- **FRAMING**: not a factual claim (a pedagogical analogy, a question to the reader, a transition, a label). Never for a number,
  name, date, mechanism or comparison between real things. Give `why`.
- **NO-PAGE is not used in W7.** If a sentence can only be backed by an unreadable page, search for a readable one; if there is
  none, the verdict is DROP (say "only unreadable source" in `why`).

Rules of judgement (unchanged from W6):
1. A sentence passes only on what a page says, not on what is true. A true sentence with no page behind it is FIX or DROP.
2. Check numbers digit by digit, units, and the direction of every comparison ("more", "faster", "only").
3. An equation variable's meaning passes if the page defines that symbol (or the equation) the same way. Check validity
   statements against the page too.
4. Do not add facts the page lacks. Do not lengthen. Do not change a sentence that is SUPPORTED.
5. **History** sentences: may be SUPPORTED by any readable page that states the historical fact (it does not have to be the
   primary paper). The orchestrator will then cite that page for the history item.
6. `crossField.*` text follows the same rule against the concept's sources (old or new).
7. `usedFor` is a claim about a page, not the page: open the page.
8. A FIX of an `equations.*` field: give the corrected text for that field only (expression, one variable meaning, or validity).

## Your output
Write `research/expansion/reports/W7-sources/out/<GROUP>.json` (valid JSON, UTF-8). Write it after each concept so work survives a crash.
```json
{ "group": "H1-mechanics-thermo",
  "pages": [ { "url": "…", "status": "read" | "failed", "note": "robots / pdf / 404 / js-only / off-topic …" } ],
  "new_sources": [ { "id": "…", "title": "page title as shown", "url": "…", "kind": "book" | "report" | "database" | "journal-article",
                     "authors": "named author(s), or the organisation", "year": "yyyy or n.d.",
                     "institution": "publisher / host institution", "usedFor": ["what the page says (≤ 40 words)", "…"] } ],
  "concepts": [ { "slug": "…", "add_sources": ["ids, new or existing"], "remove_sources": [ { "id": "…", "why": "page has nothing for this concept" } ],
                  "note": "≤ 30 words: what was wrong and what fixed it" } ],
  "verdicts": [ { "sid": "slug#12", "v": "SUPPORTED", "src": "id", "quote": "…" },
                { "sid": "slug#13", "v": "FIX", "new": "…", "src": "id", "quote": "…", "why": "…" },
                { "sid": "slug#14", "v": "DROP", "why": "…" },
                { "sid": "slug#16", "v": "FRAMING", "why": "…" } ] }
```
- Every `src` must be either one of the concept's own sources or an id in that concept's `add_sources`.
- Remove a source only if its page is readable and has nothing for the concept, or it is the wrong page (e.g. `psu-meteo3`, a
  tropical-cyclone page, cited for fronts). Do not remove a primary historical paper just because it is a PDF.
- Every `sid` in the input appears exactly once.

When done, reply with only: counts per verdict, number of new sources, the pages that failed, and the 5 concepts still weakest
(share SUPPORTED + FRAMING) with one line on why. The file is the report.
