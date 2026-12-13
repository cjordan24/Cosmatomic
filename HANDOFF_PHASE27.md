# Handoff — Phase 27: Production science (2026-12-12)

## ▶ RESUME HERE
**State:** Phase 27 adds `#/engineering/production` (menu: Hardware ▾ → Production science) and a fifth encyclopedia
category, *Video, film & broadcast science* (43 verbatim excerpts, lazily loaded with elements and molecules).
Science: 1,220 tests pass. Browser: phase27 tests 145–147 pass; phase7, phase8 and phases 15–19 re-run and pass.
Not yet deployed.

## Built
| Tab | Content | Sources |
|---|---|---|
| `?tab=light` | one pixel (photons, QE, full well, read noise, SNR, dynamic range, ADC), Bayer mosaic; `med=film`: dye layers, 24 fps, gauges, bases | NASA Spinoff 2010/2017, Gounella 2024, Sim & Jun 2026 (CC BY), US 3,971,065, NARA, NPS COG 14/8, 14/9, LoC |
| `?tab=wireless` | spectrum strip, comparison table (AM, FM, ATSC 1.0/3.0, wireless mics, unlicensed links), free-space link budget + Shannon limit | 47 CFR §§15.236, 15.247, 15.407, 73.14, 73.201, 73.310, 73.603, 74.861; FCC OET 99-2, FCC 17-158, 20-51; NTIA; NASA |
| `?tab=internet` | uncompressed vs coded rates (ITU-R parameters, chroma), file sizes, transfer times, BDP, 64 KiB window limit | FCC 24-27, FCC MBA 13, NTIA; RFC 6349, 7323; ITU-R BT.709-6, BT.2020-2; LoC format descriptions |
| `?tab=storage` | HDD diagram + rotational latency (sourced 5000–7200 rpm), flash cell levels, binary prefixes, hours that fit | NIST, NIST SP 800-88 r1/r2, MDPI CC BY reviews, US 4,531,203, NARA, LoC |
| `?tab=compute` | instruction throughput, Amdahl curve, real-time factor vs pixel rate | DOE, LLNL (short quotes), MDPI Chips 2025, Sandia/OSTI |

Files: `src/core/computing/production.ts` (arithmetic), `src/modes/engineering/production/` (view + illustrations),
`scripts/ingestion/curated-production.ts` → `datasets/engineering/production.json` (facts by id) and
`datasets/encyclopedia/production.json`; sources appended to `src/shared/sources/sources.ts`; registry entities
`instrument:production` and `instrument:production-<tab>`. Notes and gaps: `research/SOURCE_NOTES_PHASE27.md`.

## Conventions
Unchanged (HANDOFF_PHASE23.md). To add a production fact: add it to the research JSON with its quote, re-run the ingestion
script, reference it by id (`fv('id')`, `<Q id="id" />`); `production-data.test.ts` fails on any unknown id.
