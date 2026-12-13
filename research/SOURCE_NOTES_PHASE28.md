# Source notes — Phase 28 (universe map: heliosphere to cosmic web)

Collected 2026-12-13 by three research agents under `research/phase28/RULES.md`; curated by
`scripts/ingestion/curated-cosmos.ts`. Catalogues by `scripts/ingestion/universe-map-deep.ts`.

## Licence policy
* Verbatim excerpts (22): NASA pages (U.S. Government works, public domain) and CC BY 4.0 releases (ESA/Hubble heic0813
  and deep-fields/black-holes pages, ESA/Webb weic2603, NOIRLab noirlab2117 and noirlab2610).
* Journal papers without an open licence and arXiv preprints: one-sentence or one-table-row numeric quotes only.
* Catalogues via the VizieR CfA mirror (CDS terms; the cds.unistra.fr terms page was not fetched because the CDS site
  refuses scripts). SDSS DR16Q: "All SDSS data released in our public data releases are considered in the public domain".
* NED (NASA/IPAC) positions for objects SIMBAD lacks (JADES galaxies, GN-z11, EGSY8p7, SMACS 0723): numbers only.

## Verification and departures
* Every excerpt paragraph and fact quote was compared by script with the fetched page (whitespace and quote forms
  normalised). Reid et al. (2019) Table 2 rows were checked against the arXiv LaTeX source; Bland-Hawthorn & Gerhard
  against the ar5iv render.
* Planck 2018 I Table 2 quotes (CMB dipole) match the PDF text only after dot leaders are removed ("3362 .08±").
* Five JPL Voyager quotes were checked against copies saved earlier the same day, because jpl.nasa.gov began
  returning empty HTTP 202 responses during the final check.
* Voyager 2 mission page lists the heliopause crossing as "Nov 25, 2018"; JPL's 2018 release and NASA's Interstellar
  Mission page say Nov 5, 2018 — the map uses Nov 5 and records the discrepancy.
* NASA states three different Oort Cloud inner edges and Galactic-year lengths (230, 240, 250 million years); all are
  recorded as separate facts.

## Gaps
* No NASA/ESA page states the 46-billion-light-year radius of the observable universe; the app computes it (Planck 2018).
* No redshift-independent distance for Perseus or the Shapley core; no Galactic l, b for the Great Attractor
  (supergalactic coordinates only); GHZ2 and MACS0647-JD unresolved by SIMBAD and NED.
* Harris (2010) globular-cluster edition and Baumgardt & Vasiliev (2021) are not on VizieR; Baumgardt et al. (2019)
  (J/MNRAS/482/5138, 154 clusters) is used.
