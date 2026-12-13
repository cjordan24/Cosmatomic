# Research rules — Voyager Ventures (Cosmatomic) Phase 30: atoms and molecules → the real-world object

You are collecting sourced material for an educational science app whose rule is: **every value and every
quoted sentence is traceable to an accredited source; nothing is invented.** The material feeds a to-scale zoom
(log scale, like the app's universe map): nucleus → atom → bulk sample → the everyday object people know the
element/molecule from.

**"Most common used object" means the DOMINANT END USE** of the element: the largest end-use category by mass
in a US-government source (USGS Mineral Commodity Summaries / Mineral Yearbooks / Critical Mineral profiles,
public domain; also DOE, NIST, NOAA, CDC/ATSDR, NASA, IAEA/NDS). Where no end-use data exists (many rare or
radioactive elements) say so in `note` and give the best sourced use instead, flagged `"basis": "best-sourced-use"`.

## Allowed sources (in order of preference)
1. U.S. Government works (public domain): NIH/NIGMS, NCI SEER Training (training.seer.cancer.gov), NHGRI, NLM/NCBI
   pages written by NCBI staff, NIH NIAMS/NHLBI/NIDDK pages, USDA, NOAA Fisheries. NCBI Bookshelf *books* are
   usually copyrighted by their publishers → numbers only (category 4).
2. Model-organism resources that state an open licence: WormBook / WormAtlas (check the stated licence on the page),
   FlyBase, ZFIN, Xenbase, MGI/JAX, BioNumbers (bionumbers.hms.harvard.edu — **numbers only**, cite the primary paper
   it lists when shown, plus the BioNumbers id). Record the licence exactly as stated.
3. Peer-reviewed open-access articles under CC BY (PLOS, eLife, BMC, Frontiers, PMC open-access subset whose page
   says CC BY). Record the licence exactly as stated.
4. Peer-reviewed papers and textbooks without an open licence: **numeric values with a short quote only** (one
   sentence or one table row), never longer excerpts. Cite the published version (journal, volume, page, DOI).

Not allowed: Wikipedia, blogs, news sites, forums, pet/vet/hobby sites, AI-generated summaries, encyclopedias
(Britannica etc.), university course notes, Q&A sites.
Blocked or refuse bots (do not try): nature.com, science.org, figshare, smithsonian, sciencedirect.com (read the
PMC or publisher open-access copy instead), researchgate. If a page refuses, move to another allowed source;
do not retry.

## What to collect
Per assigned item, produce:
1. **use**: the dominant end use, with the quoted sentence/table row proving it is dominant (percent or rank).
2. **object**: ONE concrete everyday object that embodies that use (e.g. "copper electrical wire", "steel can"),
   the object's quoted size from an allowed source (length/diameter/thickness/mass — whichever the source states;
   a standard e.g. a NIST/ISO coin or wire gauge spec counts), and the source. If no allowed source states a size
   for the object, say so; never estimate it.
3. Optional rungs, only if a source states the size: crystal unit-cell edge, nanoparticle size, typical grain size.
Never compute a size the source does not give; never convert mass/volume to length. Put such ideas in `note`.

## Output
Write ONE JSON file (path given in your task): `{"sources":[...],"entries":[...],"facts":[...]}` with the same
shapes as `research/phase29/RULES.md`, except facts use `"item"` (e.g. `"Z29"` or `"molecule:water"`) instead of
`animal`, `"level"` is one of `use|object|rung|atom|nucleus`, and add `"basis": "dominant-end-use|best-sourced-use|record-sample|quantity-produced"`.
Verify every quote by script (fetch, normalise whitespace/quotes, substring check); drop failures.
Source ids must not collide with `research/phase30/existing-source-ids.txt`. `authorBio` null. Today is 2026-12-13.
Reply with a short summary: counts, items with no sourced object/size, refused hosts, quotes verified/dropped.

## Verbatim excerpts ("encyclopedia entries")
* Copy text **exactly** as it appears in the fetched page — same words, spelling, punctuation. No paraphrase.
* Excerpts are 1–4 sections of 1–4 paragraphs each, every paragraph > 40 characters, no HTML, no image captions.
* If you skip sentences inside a paragraph, put `[…]` where they were and count them in `omittedSentences`.
* Drop sentences that refer to pictures ("this image shows…", "seen here") and count them as omitted.
* Only categories 1–3 may give excerpts. Note the licence as found.
* Verify every excerpt and every fact quote by script after writing (fetch the page, normalise whitespace and
  quotes, check each piece is a substring). Fix or drop anything that fails. Report how many you verified.

## Numeric facts ("facts")
Record the value, unit, the **exact quoted sentence or table row**, the location (section/page/table), and the
source. Give ranges as `[min, max]` and uncertainties when stated. Never compute a size the source does not give
(e.g. don't turn a volume into a diameter) — put any such idea in `note`. If two good sources disagree, record both.

## Output
Write ONE JSON file (path given in your task) with this shape, then reply with a short summary (counts per animal,
organs with no size found, refused hosts, quotes verified / dropped):

```json
{
  "sources": [ { "id": "kebab-id", "kind": "journal-article|book|database|report",
      "citation": "full citation, >20 chars", "title": "...", "authors": "...", "year": 2024,
      "institution": "...", "url": "https://...", "doi": "optional", "license": "as stated",
      "authorBio": null, "usedFor": ["..."] } ],
  "entries": [ { "id": "life-kebab-id", "title": "short topic title", "pageTitle": "title of the source page",
      "url": "https://...", "source": "source id above", "license": "...",
      "citation": "Author/Agency. (Year). Page title. Retrieved 2026-12-13, from URL",
      "sections": [ { "heading": "string or null", "paragraphs": ["verbatim ..."] } ],
      "omittedSentences": 0, "animal": "human|mouse|zebrafish|chicken|xenopus|drosophila|celegans|octopus|general" } ],
  "facts": [ { "id": "kebab", "animal": "zebrafish", "level": "body|organ|tissue|cell",
      "structure": "kebab id, e.g. heart, ventricle, cardiomyocyte, red-blood-cell",
      "parent": "kebab id of the containing structure (organ for a cell; 'body' for an organ)",
      "quantity": "length|width|diameter|thickness|mass|volume|count",
      "value": 1.2, "range": null, "unit": "mm", "uncertainty": null,
      "quote": "exact sentence or table row", "where": "section / page / table", "source": "source id",
      "specimen": "adult female, strain AB … or null", "note": "optional" } ]
}
```
Source ids must not collide with ids already in the app: `research/phase29/existing-source-ids.txt`. If a source
there is the same work (e.g. `nigms-inside-the-cell`, `seer-training`), reuse its id and do not add it again.
`authorBio` stays null. Today is 2026-12-13. Use https URLs.
