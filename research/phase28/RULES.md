# Research rules — Voyager Ventures (Cosmatomic) Phase 28: the universe map, from the Sun to the cosmic web

You are collecting sourced material for an educational science app whose rule is: **every value and every
quoted sentence is traceable to an accredited source; nothing is invented.** The material feeds a 3D map that
zooms out from the Solar System through the Milky Way, the Local Group, galaxy clusters and superclusters,
to the most distant galaxies and the cosmic microwave background.

## Allowed sources (in order of preference)
1. U.S. Government works (public domain): NASA (science.nasa.gov, nasa.gov, jpl.nasa.gov,
   imagine.gsfc.nasa.gov, lambda.gsfc.nasa.gov, heasarc, ntrs.nasa.gov), NASA/IPAC NED (ned.ipac.caltech.edu
   — numbers only), NSF NOIRLab press releases (noirlab.edu, CC BY 4.0), NRAO.
2. Releases and pages that state a **CC BY 4.0** licence: ESA/Hubble (esahubble.org), ESA/Webb (esawebb.org),
   ESO (eso.org), NOIRLab. Record the licence exactly as stated on the page or its copyright page.
3. Peer-reviewed open-access articles under CC BY (A&A open access, MNRAS open access, ApJ open-access articles
   whose page says CC BY 4.0). Record the licence exactly as stated.
4. Peer-reviewed papers without an open licence (most ApJ/AJ/MNRAS, arXiv preprints): **numeric values with a
   short quote only** (one sentence or one table row), never longer excerpts. arXiv.org abstract and HTML pages
   are a fine place to read them. Cite the published journal version (journal, volume, page, DOI).

Not allowed: Wikipedia, blogs, news sites, forums, AI-generated summaries, encyclopedias, university course notes.
Blocked or refuse bots (do not try): nature.com, science.org, cds.unistra.fr (use the VizieR mirror
https://vizier.cfa.harvard.edu instead), figshare, smithsonian. hubblesite.org text is © STScI: numbers only.
If a page refuses, move to another allowed source; do not retry.

## Verbatim excerpts ("encyclopedia entries")
* Copy text **exactly** as it appears in the fetched page — same words, spelling, punctuation. No paraphrase.
* Excerpts are 1–4 sections of 1–4 paragraphs each, every paragraph > 40 characters, no HTML, no image captions.
* If you skip sentences inside a paragraph, put `[…]` where they were and count them in `omittedSentences`.
* Drop sentences that refer to pictures ("this image shows…", "seen here") and count them as omitted.
* Only categories 1–3 may give excerpts. Note the licence as found.
* Keep the section headings the source uses (or null).
* Verify every excerpt and quote by script after writing (fetch the page, normalise whitespace and quotes,
  check each paragraph piece between `[…]` is a substring). Fix or drop anything that fails.

## Numeric facts ("facts")
For every number the map could show (distance, redshift, size, mass, angle, position): record the value, the
unit, the exact quoted sentence or table row it comes from, the location (section/page/table), and the source.
Give uncertainties when the source does. If a value is a redshift, keep it a redshift (the app converts it with
its own Planck 2018 cosmology). Sky positions are NOT needed — the app resolves positions via SIMBAD — but do
give the exact SIMBAD-resolvable name of each object (e.g. "NGC 4486", "Abell 1656", "JADES-GS-z14-0").

## Output
Write ONE JSON file (path given in your task) with this shape, then reply with a short summary
(counts, refused hosts, anything you could not source):

```json
{
  "sources": [ { "id": "kebab-id", "kind": "journal-article|book|database|report|web",
      "citation": "full citation, >20 chars", "title": "...", "authors": "...", "year": 2024,
      "institution": "...", "url": "https://...", "doi": "optional", "license": "as stated",
      "authorBio": null, "usedFor": ["..."] } ],
  "entries": [ { "id": "map-kebab-id", "title": "short topic title", "pageTitle": "title of the source page",
      "url": "https://...", "source": "source id above", "license": "...",
      "citation": "Author/Agency. (Year). Page title. Retrieved 2026-12-13, from URL",
      "sections": [ { "heading": "string or null", "paragraphs": ["verbatim ..."] } ],
      "omittedSentences": 0, "topic": "see your task" } ],
  "facts": [ { "id": "kebab", "value": 16.5, "unit": "Mpc", "uncertainty": "±0.1 (stat) ±1.1 (sys) or null",
      "quote": "exact sentence or table row", "where": "section / page / table", "source": "source id",
      "object": "SIMBAD name or null", "note": "optional" } ]
}
```
Source ids must not collide with the ids already in the app: `research/phase28/existing-source-ids.txt`
(if a source there is the same work, reuse its id and say so instead of adding a new one).
`authorBio` stays null. Today is 2026-12-13. Use https URLs.
