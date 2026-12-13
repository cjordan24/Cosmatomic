# W6 prose audit — brief for each auditor (2026-12-13)

Goal: for every sentence of the concept pages in your group, decide whether a page the concept cites says it. Read-only: **you edit no
file under `src/`**. You write one JSON report. The orchestrator applies fixes and re-checks your quotes mechanically.

## Your input
`research/expansion/reports/W6-prose/in/<GROUP>.json`: a list of concepts. Each has `sources` (id, title, url, `usedFor` = what the
index says the page was used for) and `sentences` (`sid`, `field`, `text`). Every sentence of the concept is there: summary, level
bodies and steps, analogy, examples, equations (expression, validity, each variable), misconceptions, history, open questions, crossField.
Work in your Cosmatomic-expansion worktree at `/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion`. Never touch the sibling `Cosmatomic` folder.

## How to read a page (use this tool, do not use anything else for the sources)
```
python3 -I /private/tmp/claude-501/s/515535870044/scratchpad/w6tools/pagetext.py fetch <url>        # prints a cache file path; read that file
python3 -I /private/tmp/claude-501/s/515535870044/scratchpad/w6tools/pagetext.py has <url> "<quote>"  # FOUND / NOT-FOUND (whitespace, case, quote marks normalised)
```
It checks robots.txt before the first fetch of a site and refuses disallowed pages. Pages are cached, so fetching again is free.
It cannot read PDFs and sees only the HTML text (formula images and figures are not text). Do not use curl or any other fetcher,
and do not fetch anything that is not a URL already listed for the concept. **Off-limits, even if a link leads there:** openstax.org and
LibreTexts copies of OpenStax books, Wikipedia, education.jlab.org, ams.org, iopscience.iop.org, export.arxiv.org, Springer link PDFs,
wiki.cosmos.esa.int, kinetics.nist.gov, nap.nationalacademies.org, IUPAC Gold Book, webb.nasa.gov, adsabs /abs and /full. If a source fails (PDF, 403, 404, timeout), say so; do not guess its content.

## Verdict for each sentence (one per sid, none skipped)
- **SUPPORTED**: a cited page of this concept says it (same meaning, same numbers, same conditions). Give `src` (source id) and `quote`: an exact run of ≤ 25 words copied from the fetched page text that carries the claim. The orchestrator will run `has` on every quote; a quote that is not on the page turns your verdict into a failure.
- **FIX**: part of it is supported but wording, a number, a condition or a causal claim goes beyond the page. Give `new`: the corrected sentence, using only what the page supports (plain language, same reading level, same field), plus `src` and `quote` for the new text, plus `why` in ≤ 20 words.
- **DROP**: nothing on any cited page supports it and it cannot be repaired from them. Give `why`.
- **NO-PAGE**: the only page that could support it could not be read (PDF/403/404/formula image). Give `src`, `why`. Do not use this to avoid hard work: try every cited page of the concept first.
- **FRAMING**: not a factual claim: a pedagogical analogy, a question to the reader, a transition ("Here is how it works."), a label. Use sparingly, and never for a number, name, date, mechanism or comparison between real things. Give `why`.

Rules of judgement:
1. A sentence passes only on what the page says, not on what is true. A true sentence with no page behind it is DROP or FIX (the project rule: no claim without a source). Prefer FIX over DROP when a page gives a safe version.
2. Check numbers digit by digit, units, and the direction of every comparison ("more", "faster", "only").
3. A definition of an equation variable passes if the page defines that symbol (or the equation) the same way. Check validity statements ("holds only when…") against the page too.
4. Do not add facts the page lacks to make a sentence "better". Do not lengthen. Do not change a sentence that is SUPPORTED.
5. A sentence cited to `history` must be supported by the source named in its field (`history (cites <id>)`).
6. `crossField.*` text follows the same rule against the sources of its own concept.
7. If a sentence relies on a source's `usedFor` line only, open the page: `usedFor` is a claim about the page, not the page.

## Your output
Write `research/expansion/reports/W6-prose/out/<GROUP>.json` (valid JSON, UTF-8):
```json
{ "group": "G1-physics",
  "pages": [ { "url": "…", "status": "read" | "failed", "note": "…" } ],
  "verdicts": [ { "sid": "slug#12", "v": "SUPPORTED", "src": "id", "quote": "…" },
                { "sid": "slug#13", "v": "FIX", "new": "…", "src": "id", "quote": "…", "why": "…" },
                { "sid": "slug#14", "v": "DROP", "why": "…" },
                { "sid": "slug#15", "v": "NO-PAGE", "src": "id", "why": "…" },
                { "sid": "slug#16", "v": "FRAMING", "why": "…" } ] }
```
Write the file incrementally (after each concept) so work survives a crash. Every `sid` in the input must appear exactly once.
When done, reply with: counts per verdict, the pages that failed, and the 10 most serious FIX/DROP items. Nothing else; the file is the report.
