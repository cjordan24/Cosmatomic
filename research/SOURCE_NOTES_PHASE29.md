# Source notes — Phase 29 (the life zoom: eight animals from body to cells)

Collected 2026-12-13 by three research agents and two gap-fill agents under `research/phase29/RULES.md`; curated by
`scripts/ingestion/curated-life.ts` into `datasets/biology/life-zoom.json` and `datasets/encyclopedia/life.json`.

## Licence policy
* Verbatim excerpts (15): NCI SEER Training (6; U.S. Government work, public domain), NHGRI (2; public domain), the NIGMS
  Biomedical Beat zebrafish scrapbook (1), and CC BY articles (6): Corsi et al. 2015 *C. elegans* primer (CC BY 3.0),
  Miguel-Aliaga et al. 2018 and Jürgens et al. 2024 (*Drosophila*, CC BY 4.0), Hanke & Kelber 2020 (octopus, CC BY),
  Blackburn & Miller 2019 (*Xenopus*, CC BY 4.0). Licences are recorded as stated on each page.
* Papers without an open licence, PubMed abstracts and BioNumbers records: one-sentence or one-table-row numeric quotes
  only. BioNumbers records are cited with their BNID and the primary paper they list.
* WormAtlas ("©Copyright 2026 WormAtlas … All Rights Reserved"), Xenbase, the ZFIN Zebrafish Book and Genetics (GSA)
  papers whose PMC page shows only a GSA copyright: numbers with short quotes only, no excerpts.

## Verification and departures
* Every fact quote and excerpt piece was compared by script with the fetched page (whitespace and quote forms
  normalised). Agents report 74/74 (human), 105/105 (vertebrates), 26/26 (vertebrate gap-fill), 60/60 (invertebrates),
  28/28 (invertebrate gap-fill) quotes verified, none dropped. These counts are the agents' reports; the curation
  script and `tests/science/lifeZoom.test.ts` check structure, ids and sources, not quote text.
* pmc.ncbi.nlm.nih.gov served reCAPTCHA pages, so PMC full texts were read through NCBI E-utilities (`efetch`) and, for
  some articles, Europe PMC full-text XML; the `url` fields still point to the PMC article pages. pubmed.ncbi.nlm.nih.gov
  needs cookies, so abstracts were read through `efetch` too.
* Checked against copies saved earlier the same session (the host stopped answering during the final check): the
  BioNumbers records in `human.json`; Uno & Abé (1988) and Hedrick (2011) PubMed abstracts.
* eLife articles (elifesciences.org answers 406) were checked against their Europe PMC or NCBI copies.
* Superscripts are lost in page text: Sender et al. quote reads "3.0·10 13" (= 3.0 × 10¹³) and the FlyWire neuropil
  volume "0.0175 mm 3"; each fact's note says so.

## Refused or unusable hosts
wormbook.org (403); NCBI Bookshelf (reCAPTCHA; StatPearls and WormBook chapters unusable); elifesciences.org (406);
cm.sc.jax.org and phenome.jax.org (403 after several requests); nih.gov/science/models (Cloudflare 403); OpenStax
(CC BY-NC-SA, text loaded by JavaScript — not used). Europe PMC's API and NCBI E-utilities were intermittently rate-limited.

## Disagreements recorded (both kept; one drawn)
* Human small intestine 600 cm (SEER, drawn) vs 291 cm (Helander & Fändriks 2014).
* Human hepatocyte 15 µm cube edge (BioNumbers/Lodish, drawn) vs 50–100 µm (Marguerat & Bähler 2012).
* *Drosophila* plasmatocyte 10 µm (Lin et al. 2015, drawn) vs 20–35 µm (Sampson & Williams 2012).
* Human body cell count 3.0 × 10¹³ (Sender 2016), 3.72 × 10¹³ (Bianconi 2013), 10¹⁴ (SEER, older estimate).

## Gaps
* *Xenopus*: brain, liver, mesonephros, gut, absolute heart, ovary, neuromast (the organ-mass tables found are images).
* Zebrafish: ovary, absolute swim bladder and testis sizes (testis only as a 13.6 % gonadosomatic index, flagged).
* Octopus: systemic and branchial hearts, gills, digestive gland, ink sac, beak, largest sucker.
* *Drosophila*: wing and thorax length, ovary and testis, salivary-gland cell, fat-body cell, heart length.
* *C. elegans*: nerve-ring diameter, neuron soma, intestinal-cell dimensions, gonad-arm length.
* Human: bladder, adrenal, uterus, femur, muscle-fibre diameter, neuron soma, keratinocyte, villus height, liver lobule.
