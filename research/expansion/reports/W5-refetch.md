# W5 orchestrator re-fetch record (2026-12-13)

Every source added or extended in W5 was re-opened by the orchestrator after the site's robots.txt. Method: `curl` of the page, HTML stripped to text, then a search for distinctive phrases from each `usedFor` line; every miss was read in context. For LibreTexts this was one request every 5 s, honouring robots.txt `Crawl-delay: 5`.
robots.txt: bio.libretexts.org allows /Bookshelves (crawl-delay 5); archive.org disallows only /control/ and /report/.

## User decisions (2026-12-13)
- `johnson-fundamentals-ee`: **kept**. It is Don H. Johnson's own CC BY 1.0 text; LibreTexts' "OpenStax CNX" tag refers to the Rice Connexions program, not an OpenStax textbook.
- `mccarty-2025-cell-size`: **accepted** (Asimov Press, DOI 10.62211/97to-41re).
- `nigms-new-genetics-2010`: **re-read, kept**. The PDF was downloaded from archive.org (6,177,900 B, the size in the item metadata). With no PDF renderer on this machine, its text layer (`thenewgenetics_djvu.txt`) was read instead:
  - p. 8, "Copycat": "Each strand becomes a pattern, or template, for making a new strand, so the two new DNA molecules have one new strand and one old strand";
  - pp. 9–10, "Let's Call It Even": 23 pairs, haploid set of 23, diploid 46.

  Pages were located by the running footers ("8 National Institute…", "10 National Institute…"). SUPPORTED; usedFor updated.

| agent | id | url | verdict |
|---|---|---|---|
| A1 | `kimball-bio-cell-membranes` | Kimball §3.2 | SUPPORTED (page says "7 times") |
| A1 | `kimball-bio-nucleus` | Kimball §3.3 | SUPPORTED |
| A1 | `kimball-bio-ribosomes` | Kimball §3.4 | PARTLY → fixed: the page says "S values are the sedimentation coefficient" and never names Svedberg units; concept text and usedFor reworded |
| A1 | `kimball-bio-endoplasmic-reticulum` | Kimball §3.5 | SUPPORTED |
| A1 | `kimball-bio-calvin-cycle` | Kimball §4.7 | SUPPORTED |
| A1 | `kimball-bio-light-reactions` | Kimball §4.8 | SUPPORTED |
| A1 | `kimball-bio-stem-cells` | Kimball §14.7 | SUPPORTED |
| A1 | `kimball-bio-transcription` | Kimball §6.2 | SUPPORTED |
| A1 | `kimball-bio-translation` | Kimball §6.4 | SUPPORTED |
| A1 | `kimball-bio-ests` | Kimball §6.6 | SUPPORTED |
| A1 ext | `kimball-bio-glycolysis` (§4.4) | usedFor extended | SUPPORTED: 95% in alcohol, drop in pH, approximately 40% to ATP |
| A1 ext | `kimball-bio-membrane-transport` (§3.23) | usedFor extended | SUPPORTED: O₂/CO₂ permeable, not ions or glucose; ~0.5 µm pipette; all-or-none; Neher, Sakmann 1991 |
| A4 | 11 × `psu-meteo300-*` (adiabatic 666, stability 557, skewt 638, supersaturation 624, koehler 678, collision 780, bergeron 781, climate-radiation 647, remote-sensing 648, divergence 726, friction 786) | https://courses.ems.psu.edu/meteo300/node/<n> | SUPPORTED (all phrases found; equations [7-2]/[7-3] with IR multiplier 3 → 336 K read in context) |
| A4 | 10 × `psu-meteo3-*` (highs-lows-traffic 2227, fronts-pressure 2007, cold-fronts 2014, warm-fronts 2015, upper-air 2011, midlat-cyclone 2013, stability-test 2022, stability-clouds 2231, single-cell 2024, multicell 2269) | https://courses.ems.psu.edu/meteo3/node/<n> | SUPPORTED ("100 mph" is "near 100 miles per hour" on the page) |
| A4 | `nws-zhu-skewt` | https://www.weather.gov/source/zhu/ZHU_Training_Page/convective_parameters/skewt/skewtinfo.html | SUPPORTED ("Max upward vertical velocity = (2*CAPE)^1/2, does not take into consideration water loading, entrainment") |
| A4 req | `noaa-jetstream-air-masses` (existing) | https://www.noaa.gov/jetstream/synoptic/air-masses | curl 403 (bot block); WebFetch 200, page updated 2023-06-05: definition, source regions, c/m + A/P/T, fronts, dry line, modification. SUPPORTED |

robots.txt: courses.ems.psu.edu blocks only /core, /profiles, admin, search and user paths; weather.gov 404 (no rules).

| agent | id(s) | url | verdict |
|---|---|---|---|
| A3 | `usgs-dynamic-{developing,understanding,hotspots,unanswered}` | https://pubs.usgs.gov/gip/dynamic/<page>.html | SUPPORTED (curl; robots blocks only /archive/) |
| A3 | `nps-{igneous,sedimentary,metamorphic}-rocks` | https://www.nps.gov/subjects/geology/<page>.htm | SUPPORTED |
| A3 | 11 × `psu-geosc10-*` (nodes 2085, 2084, 2090, 2100, 2032, 1816, 2031, 2048, 2047, 2045, 2034) | https://courses.ems.psu.edu/geosc10/node/<n> | SUPPORTED (obduction: "scratches … run out into the Atlantic from Africa, and then out of the Atlantic onto South America") |
| A3 req | `usgs-dynamic-earth` (main Source index) | https://pubs.usgs.gov/gip/dynamic/historical.html | SUPPORTED; extended via USED_FOR_EXTENSIONS: 1912, matching fossils, Glossopteris, coal in Antarctica, glacial deposits in arid Africa, Jeffreys "physically impossible … to plow through the ocean floor without breaking up" |
| A5 | 20 × `hyperphysics-*` (elecur, elevol, resis, ohmmic, miccur, elepow, watcir, watcir3, restmp, movcoil, diod, batbulb, batbulb2, dcex3, hsehld, capac, pplate, dielec, capchg, capeng) | https://hyperphysics.gsu.edu/hbase/<path> | SUPPORTED (no robots.txt, 404). capac: C = Q/V is an image, but the page defines Q and V; pplate: "equal to a Coulomb/Volt" |
| A5 req | `hyperphysics-ohm` (ohmlaw.html) | | SUPPORTED: voltage law and current law on the page; usedFor extended |
| A2 | 9 × `kimball-*` (mendel-monohybrid, linkage-maps, three-point-cross, mutation-causes, mutation-evolution, evolution-adaptation, nitrogen-cycle, synapses, neurons) | Kimball §8.1, 8.4, 8.5, 10.1, 18.5, 18.1, 17.2B, 15.8B, 15.8A | SUPPORTED (−80 mV and −50 mV appear as "−80 mv" and "−50 mv") |
| A2 | `ju-patch-clamp` | https://med.libretexts.org/…/3.02%3A_Patch-Clamp_Electrophysiology | SUPPORTED ("Giga-ohm (GΩ) seal"; "membrane potential (via current-clamp) and its manipulation (via voltage-clamp)"); CC BY 4.0, no OpenStax; med.libretexts robots crawl-delay 5 |
| A2 | `nps-radiometric-age-dating`, `nps-old-dog-in-the-sand-2022` | nps.gov | SUPPORTED |
| A2 req | `kimball-hardy-weinberg` (§18.6) | | SUPPORTED: mutation alone "a minor role … rates are simply too low"; 1–3% Neanderthal introgression; inbreeding "predisposes to homozygosity"; usedFor extended |

**Totals:** 82 new W5 sources (A1 10, A2 12, A3 18, A4 22, A5 20), all re-fetched and SUPPORTED after 1 PARTLY fix (ribosome "Svedberg"); 7 usedFor extensions, all supported. One orchestrator wording error in an extension (Jeffreys) was caught on re-read and corrected. No page mentions OpenStax. Skipped by agents on robots or AI-signal grounds: volcano.si.edu, ncei.noaa.gov /data*, nobelprize.org (403).

**Method limit:** this is a phrase-level check of each usedFor line, plus reading in context every miss and every equation. It does not compare each concept sentence with the page; that comparison is the agents' REPORTED work, except the physics-pair audit table (`W5-physics-pairs.md`, also agent-REPORTED).

## Number check (all 35 W5-rewritten concepts)
Every number in the advanced text and equations of the 32 new advanced levels and the 3 audited physics concepts was searched for in the text of the concept's cited pages (about 100 pages fetched; robots.txt checked first for genome.gov, nigms.nih.gov, science.nasa.gov, gml.noaa.gov, stemcells.nih.gov and training.seer.cancer.gov, none restricting these paths). Not machine-read: NCBI (reCAPTCHA), ncei.noaa.gov /data (robots), doi.org, a publisher product page, archive.org scans, www.usgs.gov (robots.txt 403), noaa.gov/jetstream (403).
Result: every number was found except one. "1,350" (volcanoes) is on https://www.usgs.gov/programs/VHP/about-volcanoes ("about 1,350 potentially active volcanoes worldwide, not counting the volcanoes under the oceans"), and the text matches it; `usgs-about-volcanoes` usedFor was extended. Also checked by hand: greenhouse-effect Kiehl & Trenberth 81/19 and 60/26/14 %, "about 8 days", all verbatim on psu-meteo300 node 647 (usedFor extended).
