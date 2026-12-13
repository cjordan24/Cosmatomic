# SOURCE NOTES — Phase 27: Production science (video, film, broadcast)

Research date: 2026-12-12. Rules: `research/phase27/RULES.md`. Raw research files (sources, verbatim excerpts, facts):
`research/phase27/{imaging,wireless,internet,storage}.json`, compiled into the datasets by `scripts/ingestion/curated-production.ts`.

## What was collected
| File | Sources | Excerpts | Facts | Topics |
|---|---|---|---|---|
| imaging.json | 13 | 11 | 64 | CMOS/CCD sensors, quantum efficiency, noise, dynamic range, Bayer CFA; film emulsions, dye couplers, gauges, bases, nitrate |
| wireless.json | 9 | 9 | 67 | 47 CFR Parts 15, 73, 74; FCC OET 99-2 (8-VSB vs COFDM); FCC 17-158 (ATSC 3.0); FCC 20-51 (6 GHz); NTIA; NASA Spectrum 101 |
| internet.json | 14 | 9 | 60 | FCC 2024 Section 706 Report, FCC MBA 13th report, NTIA broadband technologies; RFC 6349, RFC 7323; ITU-R BT.709-6, BT.2020-2; Library of Congress format descriptions |
| storage.json | 18 | 15 (14 used) | 63 | NIST binary prefixes, NIST SP 800-88 r1/r2, CC BY reviews of HDD, HAMR and 3D NAND, Masuoka patent, NARA and LoC archive media; DOE FLOPS, LLNL Amdahl, CC BY multicore review |

Every excerpt paragraph and fact quote was compared by script with the downloaded page/PDF text (whitespace normalised).

## Licence policy
- **Excerpts** (encyclopedia category "Video, film & broadcast science"): U.S. Government works (FCC, NTIA, NASA, NIST, NARA,
  NPS, Library of Congress, DOE), U.S. patent text, and articles stating CC BY. Test: `tests/science/production-data.test.ts`.
- **Short numeric quotes only**: ITU-R recommendations (© ITU), IETF RFCs (IETF Trust), the Sandia/OSTI manuscript, and the
  LLNL parallel-computing tutorial (contractor-operated laboratory, no licence stated). The LLNL excerpt
  `prod-parallel-computing-amdahl` is excluded in the build script for this reason.
- Library of Congress blog posts (staff authors) carry no licence statement; recorded as U.S. Government works with that caveat.

## Deliberate departures from the page text
- Footnote reference numbers removed from FCC PDF sentences (e.g. "speed.99"); FCC 24-27 para. 118 is joined across a page break.
- PDF word breaks repaired in NASA Spectrum 101 ("Shorte r" → "Shorter").
- ITU-R BT.2020 chroma definitions join a table column header to its cell text (noted per fact).
- NIST prefix tables and LLNL Amdahl formulas are retyped with `^` and `/` for superscripts and stacked fractions (noted in `where`).
- Sentences referring to figures were omitted and counted (`omittedSentences`); the Wikipedia sentence quoted inside two LoC pages was omitted.

## Hosts
- `www.fcc.gov` returned 403 to automated requests (consumer guides unavailable). FCC documents were read from `docs.fcc.gov`,
  `transition.fcc.gov` and `data.fcc.gov` instead.
- ITU-R BT.2100 URL tried returned 404 (BT.709 and BT.2020 cover the parameters used).
- ATSC A/53 PDF is encrypted; the 19.39 Mb/s 8-VSB payload is taken from FCC/OET 99-2.
- No host refused for imaging or storage research.

## Gaps (no allowed source found)
- Spindle speeds other than "between 5000 rpm and 7200 rpm" (the slider is limited to that range).
- Flash program/erase endurance by cell type; NOR vs NAND comparison; SSD/LTO transfer rates; LTO capacities; IBM RAMAC.
- Latent-image formation in silver halide; demosaicing; 35 mm frame dimensions; a plain-language government page on rolling shutter.
- Uncompressed video data rates are not stated by any allowed source; the app computes them from ITU-R parameters (labelled derived).
- The Bayer patent states only that green occupies half the positions; 25 % red / 25 % blue is counted from the layout (labelled).
- A CC BY paper on low-latency wireless video links; OFDM is explained from the FCC OET report instead.
