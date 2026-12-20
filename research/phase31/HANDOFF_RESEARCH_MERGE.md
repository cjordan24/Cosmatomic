# Research merge handoff (2026-12-20)

Branch `phase31/research-merge`, worktree `~/Desktop/voyager ventures/Cosmatomic-research`. Batch 2 (`b1dcf6d`) passed the browser suite 168/168 and was pushed on 2026-12-20.

**Released 2026-12-20** at the owner's request: PR #2 merged to `main` (`4a6a825`), then `vercel deploy --prod` from the `Cosmatomic` checkout gave production deployment `voyager-ventures-l5xdfeia4`. Live suite (`playwright.live.config.ts`) 168/168. Rollback target: the previous production deployment `voyager-ventures-lj9ivmsao-lodestar11.vercel.app`. Production deploys are manual from the `main` checkout; the Git-connected Vercel project `cosmatomic` only builds previews. Further pushes or deploys still need the owner's say-so. New work should branch from `main`.

## Owner decisions (2026-12-20)

1. Phase 31 ships first; the research is added afterwards in small increments.
2. The verbatim-quote rule stays. A claim whose source `pagetext.py` cannot read waits for a readable copy.
3. Met CC0 photographs and Bach 2013 Figure 3 (CC BY 3.0, with attribution and a note of changes) may be used. All other publisher figures stay link-only.

## Done

| Commit | What |
|---|---|
| `dc7d345` | Merged `origin/main` (`9475f6e`, spacecraft models and data explorer). Conflicts in `src/App.tsx` and `BUILD_LOG.md` resolved by keeping both sides. |
| `5b12093` | Pilot: `coordinated-universal-time` updated with the 2026 CGPM decision and IERS Bulletin C 72. |
| `ac1ea44` | Ten more claims imported; crosswalk and `MANIFEST.md` updated. |
| `c528cb9` | Top bar: Relationships and Data explorer folded into one Explore menu (browser suite 168/168). |
| `b1dcf6d` | Batch 2: eight claims from open copies (PMC, Scientific Reports, Gutenberg): `psy-suggestion-memory` (Brewin half), `psy-dream-reports` (Wong half), `psy2-lucidity`, `psy2-touch`, `psy2-contrast`, `psy2-culture-learning` (Reindl half), `vv2-spiritual-reports`, `mys2-prometheus-paratext`. 12 older quotes whose pages failed to reload (Gilovich timeouts, Denton near-empty page, Iranica 403) carried. |

Checks run after batch 2: `npm run typecheck` clean, `npm test` 1,557 of 1,557, `gen31.py` 70 concepts / 121 terms / 245 sources and idempotent, no p31 lines removed. Browser suite 168/168 at `b1dcf6d`. Earlier checks: `npm run data:validate` no failures (run after the merge), `npm run build` passes (run after the merge, before the content commits).

## Not finished

1. **Browser suite: fixed in `c528cb9`, 168 of 168 pass (13.7 min).** The 18 failures were the top bar's action icons running past 1440 px after the merge added the Data explorer button beside Phase 31's environment chip. Relationships and Data explorer now share one 🔗 Explore menu (`ExploreMenu` in `src/ui/TopBar.tsx`), and the many-chips search box is 116 px instead of 140. `tests/e2e/phase8.spec.ts` opens the menu before clicking Relationships.
2. **Screenshots.** The browser suite rewrites tracked files under `screenshots/`. After every run: `git checkout -- screenshots`.
3. **Remaining claims.** `research/phase31/in/vv-crosswalk.json` lists every incoming claim with its state: 20 imported, 19 no-import (duplicates), 27 waiting for a readable source, 5 deferred with a reason.
4. **Where to look next for open copies.** Europe PMC's REST search (`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:%22<doi>%22&format=json&resultType=lite`) gives the PMCID; fetch `https://pmc.ncbi.nlm.nih.gov/articles/<PMCID>/` (the old `www.ncbi.nlm.nih.gov/pmc` host is blocked by robots.txt). On 2026-12-20 none of the other waiting DOIs had a PMC copy. `aanda.org` (Planck) and `maya.nmai.si.edu` return 403. Still open: Terhune letter and Luhrmann reply (PMC8364205, PMC8364134) could add the absorption critique to `vv2-spiritual-reports`; Siclari 2017 for the other half of `psy-dream-reports`.

## How to import one more claim (repeat for each)

1. Pick a claim in `vv-crosswalk.json` whose state starts with `waiting` or `pending`. Find a readable HTML copy of its source (PubMed Central is the usual place). Not allowed: PDFs, Wikipedia, and the hosts listed in `research/phase31/BRIEF.md`.
2. Fetch it: `PAGETEXT_CACHE=<new empty folder> python3 -I research/expansion/tools/pagetext.py fetch "<url>"`. If it prints `ERROR`, the page counts as unread: stop and try another copy.
3. In the `R*.json` file that holds the target concept, append one item to `evidence` (or `history`) with `status`, `text`, `caveat`, `ref` (the incoming claim id) and `cite` (source id plus a verbatim quote, one unbroken span copied from the fetched text). Every number, date and name in `text` must appear in a quote. Add the source to that file's `sources` with a new id in the local style (`author-year-topic`). If the source is already listed under `sources` in the crosswalk, use that local id and add no new source.
4. Write the file back with `json.dumps(d, indent=1, ensure_ascii=False)` and no trailing newline.
5. Verify: `PAGETEXT_CACHE=<new empty folder> python3 -I research/phase31/tools/verify31.py "$PWD" R<n>`. Every new quote must be `ok`.
6. If an older quote that was `ok` now shows `failed:` (the page did not load), do not let it be dropped: restore `ok` for it in `_verify-R<n>.json` and add it to `out/_carried-2026-12-20.json`. Never do this for `not found`.
7. Generate: `python3 -I research/phase31/tools/gen31.py "$PWD"`. It must still print `concepts 70, terms 121`. Run it twice; the second run must change nothing.
8. Check the diff: in `src/shared/knowledge/concepts/p31-*.ts` no line may be removed except to gain a trailing comma.
9. `npm run typecheck` and `npm test`.
10. Set the claim's state to `imported` in the crosswalk and commit.

Never edit the generated files by hand: `src/shared/knowledge/concepts/p31-*.ts`, `glossary/p31.ts`, `sources/p31.ts`, `src/modes/environments/traditions/timelineData.ts`.

## Things that need a decision or more than data entry

- **Blombos and Sulawesi** (`mys-blombos-ochre-marking`, `mys2-sulawesi-minimum`): they belong on the Traditions timeline, but `TimelinePage.tsx` draws a log axis that ends 12,000 years back. Needs an axis change and a test update.
- **Met Museum pages** return HTTP 429 to the fetch tool, so the Egypt items (`mys-gautsoshen-*`, `mys2-horus-healing-belief`, `vv2-water-clock`, `mys2-liver-omen`) wait.
- **Status conflicts** already decided: keep the local eight statuses; the mapping is in the crosswalk under `statusMap`.
- **Planck age** (`time2-cosmic-age`, 13.797 ± 0.023 billion years) should replace the 13.82 figure once a readable copy of Planck 2018 VI is found.
- **Visuals**: all 35 incoming visual proposals are specifications only. None is built.

## Release (only when the owner asks)

Done once on 2026-12-20 (see top). For the next release:

1. Browser suite green on the branch (run it again after more claims are imported).
2. Push the branch; open the Vercel preview; check `#/time`, `#/dimensions`, `#/perception`, `#/traditions`, `#/index/concept/coordinated-universal-time`, `#/explore`, one older route such as `#/cosmic/relativity`, and a 390 px wide window.
3. Production check after release: `npx playwright test --config tests/e2e/playwright.live.config.ts`.
