# Research rules — Voyager Ventures (Cosmatomic) Phase 27: Production science

You are collecting sourced material for an educational science app whose rule is: **every value and every
quoted sentence is traceable to an accredited source; nothing is invented.**

## Allowed sources (in order of preference)
1. U.S. Government works (public domain): FCC (fcc.gov, incl. consumer guides, reports, OET bulletins), eCFR 47 CFR
   (ecfr.gov), NTIA (ntia.gov), NIST (nist.gov, nvlpubs.nist.gov, incl. Special Publications), NASA (nasa.gov,
   spinoff.nasa.gov, ntrs.nasa.gov), Library of Congress (loc.gov, incl. Sustainability of Digital Formats at
   loc.gov/preservation/digital/formats), National Archives (archives.gov), National Park Service (nps.gov, e.g.
   Conserve O Grams), NOAA, DOE/national labs, U.S. patents (patents.google.com is fine for reading the text).
2. Peer-reviewed open-access articles whose page states a CC BY licence (e.g. MDPI, PLOS, Optica open access,
   IEEE Access OA). Record the licence exactly as stated.
3. Standards bodies (ITU-R / ITU-T recommendations, IETF RFCs, ATSC standards): use these for **numeric
   parameters with short quotes only** (a sentence or a table row), never long excerpts.

Not allowed: Wikipedia, blogs, vendor marketing pages, news sites, forums, AI-generated summaries.
Blocked/refuses bots (don't try): nature.com, journals.ametsoc.org, figshare, smithsonian, ipcc.ch.
If a page refuses, move to another allowed source; do not retry.

## Verbatim excerpts ("encyclopedia entries")
* Copy text **exactly** as it appears in the fetched page — same words, spelling, punctuation. No paraphrase.
* Excerpts are 1–4 sections of 1–4 paragraphs each, every paragraph > 40 characters, no HTML.
* If you skip sentences inside a paragraph, put `[…]` where they were and count them in `omittedSentences`.
* Remove references to pictures ("see image below") by omitting that sentence (count it).
* Only use excerpts from category 1 or 2 sources (public domain or CC BY). Note the licence as found.
* Keep the section headings the source uses (or null).

## Numeric facts ("facts")
For every number the app could show, record: the value, unit, the exact quoted sentence or table row it comes
from, the location (section/page/table), and the source URL. Formulas: record exactly as given and where.

## Output
Write ONE JSON file (path given in your task) with this shape, then reply with a short summary
(counts, any refused hosts, anything you could not source):

```json
{
  "sources": [ { "id": "kebab-id", "kind": "journal-article|book|database|standard|software|report",
      "citation": "full citation, >20 chars", "title": "...", "authors": "...", "year": 2024,
      "institution": "...", "url": "https://...", "doi": "optional", "license": "as stated",
      "authorBio": null, "usedFor": ["..."] } ],
  "entries": [ { "id": "prod-kebab-id", "title": "short topic title", "pageTitle": "title of the source page",
      "url": "https://...", "source": "source id above", "license": "...",
      "citation": "Author/Agency. (Year). Page title. Retrieved 2026-12-12, from URL",
      "sections": [ { "heading": "string or null", "paragraphs": ["verbatim ..."] } ],
      "omittedSentences": 0, "topic": "camera|film|wireless|broadcast|internet|video-format|storage|compute|audio|colour" } ],
  "facts": [ { "id": "kebab", "value": 19.39, "unit": "Mb/s", "quote": "exact sentence or table row",
      "where": "section / page / table", "source": "source id", "note": "optional" } ]
}
```
`authorBio` stays null unless you verified a public role/affiliation on an official page.
Today is 2026-12-12. Use https URLs.
