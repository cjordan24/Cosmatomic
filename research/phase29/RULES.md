# Research rules — Voyager Ventures (Cosmatomic) Phase 29: the life zoom, from whole animals to their cells

You are collecting sourced material for an educational science app whose rule is: **every value and every
quoted sentence is traceable to an accredited source; nothing is invented.** The material feeds a to-scale zoom
(the same log-scale technique as the app's universe map) that goes, for each of 8 animals:
**whole body → each major organ → a tissue in that organ → its characteristic cell type → (shared chain: nucleus,
organelles, molecules — already in the app)**.
Animals: human (*Homo sapiens*), house mouse (*Mus musculus*), zebrafish (*Danio rerio*), chicken (*Gallus gallus*),
African clawed frog (*Xenopus laevis*), fruit fly (*Drosophila melanogaster*), nematode worm (*Caenorhabditis
elegans*), common octopus (*Octopus vulgaris*).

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

## What to collect (priority order)
For each animal assigned to you:
1. **Body**: adult body length (and mass if stated), with the measure defined (snout–vent, standard length,
   head–body, mantle length…). Note sex/strain/life stage the source gives.
2. **Organs** (aim for 6–12 per animal; whatever that animal actually has): e.g. brain/nervous system, heart (or the
   animal's circulatory pump), liver/hepatopancreas/fat body, kidney/excretory organ (nephridia, Malpighian tubules,
   excretory cell), lungs/gills/tracheae, gut segments, eye, gonad, skin/cuticle, muscle, skeleton where present,
   plus distinctive organs (fly wing, octopus arm/sucker, worm pharynx, swim bladder, crop/gizzard). One linear
   size each (length, width or diameter) — two if given — or mass/volume if no length exists.
3. **Tissue / cell for each organ**: the characteristic cell type (cardiomyocyte, neuron soma, hepatocyte,
   podocyte/nephron, alveolar type I cell, enterocyte, photoreceptor, muscle fibre, osteocyte, oocyte…) with its
   size; plus the animal's **red blood cell / haemocyte** size and whether it is nucleated (fish, frog, chicken
   RBCs are nucleated and oval — give both axes). Also total cell count where a source states it (C. elegans
   adult hermaphrodite 959 somatic nuclei etc.).
4. **Verbatim excerpts**: 3–6 short encyclopedia entries per agent (only from categories 1–3), e.g. "Why the
   zebrafish is a model organism", "The C. elegans cell lineage", "How big is a cell?".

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
