# Handoff: computing and the AI race on the Engineering page

Updated 25 Dec 2026. **Released at the owner's request** (pull request from `engineering/computing-ai-race`).

- Rollback for voyager-ventures: `npx --yes vercel promote voyager-ventures-rnxaevycy`. For cosmatomic: `cosmatomic-f0lprqw2g`.
- The new production id is the newest entry in `npx --yes vercel ls voyager-ventures --prod`.

## Start here
- Work is in the worktree `../Cosmatomic-computing`, branch `engineering/computing-ai-race`, taken from `origin/main` at `c64ddd1`.
- The owner asked for no deep research: no research agents, no wide searching.

## What was asked
> research computing and engineering within Anthropic parameters and more of this research to the cosmatomic engineering page. This should include recent and up to date information about computing and the current state of the "ai race" all within that engineering page, view the live site for reference: https://voyager-ventures.vercel.app

> This should also explain the various needs and materials of a data center, how large servers like aws operate, and how current machines are built to be optimized for LLMs

"Within Anthropic parameters" was read as: research by the rules (robots.txt, site terms, sourced claims). The owner has not confirmed that reading.

## What was built
| Topic | Address |
| --- | --- |
| What a data centre needs: power, cooling, water, materials, reuse | `#/engineering/datacentres?tab=needs` |
| How a cloud like AWS runs | `#/engineering/datacentres?tab=cloud` |
| Machines built for language models | `#/engineering/chips?tab=llm` |
| Computing and the AI race, dated | `#/engineering/ai?tab=race` |

- Each tab has sourced statements that open to the exact words, a control with a live result, and a 3D view with a flat fallback.
- The Models tab now lists Opus 5.6, Sonnet 5.6 and Gemini Helium. The GPT and Llama rows were not rechecked.
- Views: `src/modes/engineering/now/`. Arithmetic: `src/core/computing/scale.ts`. Scenes: the end of `s9/scenes.ts`.
- Tests: `tests/science/computing-now.test.ts`, `tests/e2e/computing-now.spec.ts`.
- Evidence, gaps and how to check the quotes again: `research/computing-2026-12/README.md`.

## Checks
25 Dec 2026, on the final code unless noted:
- `tsc`, build and `data:validate`: passed. Unit tests: 2,383 of 2,383.
- Quotes: 75 of 75 found on freshly fetched pages.
- Full browser suite, in four parallel parts: 358 passed, 4 skipped on purpose, 1 failed. The failure (phase28, test 148, Universe Map tour) was a 10-second wait running out; it passed when rerun alone.
- After that run the tabs were added to the site index and relationship registry. The 82 browser tests nearest to the change were rerun on that build and passed; the other specs were not.
- Seen by eye at 1440 and 390 px. The test run's screenshots were restored.
- To run browser tests in parallel, use `--shard=1/4` and a separate `--output` folder for each part.

## Where things are in the code
- Routes: `src/App.tsx` (lazy views; the engineering switch is on `path[1]`).
- Menus: `src/ui/TopBar.tsx` (`ENGINEERING_SECTIONS` and the Information, AI and Hardware menus).
- Views: `src/modes/engineering/<section>/`. AI tabs are `AI_TABS` in `ai/AiView.tsx`. Data-centre and chip tabs are `DC_TABS` and `CHIP_TABS`. `systems/SystemsView.tsx` also has a data-centre tab.
- Data: `datasets/engineering/*.json`, written by `scripts/ingestion/curated-*.ts` (which also write the hashed manifest). Do not hand-edit the JSON.
- Sources: `src/shared/sources/sources.ts`. Every cited id must be there, and every dataset needs a source that names it in `datasets`.
- 3D: each tab mounts `<EngS9>`. Scenes are pure functions in `s9/scenes.ts`; the same shapes draw the flat fallback.

## What a new tab or page needs
- A row in `src/modes/engineering/p32coverage.ts`, the route list in `tests/science/phase32-s9-engineering.test.ts`, and the same entry in the same order in `tests/e2e/phase32-stage9.data.json`.
- A new route (not only a tab) also needs `App.tsx`, `TopBar.tsx` and its own Life preset in `src/modes/sim/life/modes/engineering.ts`.
- `tests/e2e/phase16.spec.ts` checks wording on the AI tabs.

## Evidence and fetch rules
- `research/phase31/BRIEF.md`: no sentence without a verbatim quote from a page actually fetched. An error or a nearly empty page is unread, with no work-arounds.
- Tool: `research/expansion/tools/pagetext.py` (`fetch`, `has`); set `PAGETEXT_CACHE`.
- The tool is looser than the news feed's rules. It treats an unreachable robots.txt, or a web page served in its place, as permission, and it ignores groups that name AI crawlers. Apply the stricter reading by hand.
- The tool cannot read PDFs, and LBNL's 2025 report is one. `pdftotext` is installed on this machine.
- Excluded: openai.com, ai.meta.com and llama.com (terms or notices); iea.org (bot wall, seen 28 Nov 2026).

## Owner's decisions (25 Dec 2026)
These apply to this work, over the older rules above where they differ.
1. **Vendor engineering blogs:** those of NVIDIA, Google Cloud and AWS count as sources. Label their claims company-reported. The Phase 31 brief otherwise bans blogs, and other vendors' blogs were not asked about.
2. **Sites that name AI crawlers in robots.txt:** do not skip them, only limit how they are read, as the news feed does. Read here as: their public feed only, never their article or documentation pages.
   - Before fetching from a host, read its robots.txt for AI crawler names (the list is `AI` in `research/news/check-feeds.mjs`). `pagetext.py` does not do this.
   - Checked for every cited host: none names an AI crawler. energystar.gov does (ClaudeBot), so it is not used.
   - A robots.txt that cannot be read is still a refusal.

## Before any release
- `npx tsc -b`, `npm run build`, `npx vitest run` (2,383 with this work), `npm run data:validate`, the browser tests as described in `HANDOFF_NEWS_FEED.md`, and a by-eye pass with `scripts/review/shots.mjs`.
- Ask the owner before each release. The repository is public. A merge to `main` publishes cosmatomic.vercel.app by itself; voyager-ventures is deployed by hand from a fresh clone, never a linked worktree.
