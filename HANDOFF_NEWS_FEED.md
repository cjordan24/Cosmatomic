# Handoff: science news feed (2026-12-24, released)

Older background: `HANDOFF_TOOLBAR_TIME.md`. How the feed works and its rules: `research/news/README.md`.

## State
- **Released on 2026-12-24 (late evening) at the owner's request.** Pull request #13 merged to `main` as `3dd65a3`, after `main` (with the toolbar fix, #12, and `6a3b11b`) was merged into the branch and re-tested.
- voyager-ventures: `voyager-ventures-cckt50j9x`, deployed from a fresh clone; roll back to `voyager-ventures-boym9afpt`.
- cosmatomic: `cosmatomic-kx2dhzole`, built by itself from the merge; roll back to `cosmatomic-caa14ovac`.
- The work was done in the worktree `../Cosmatomic-news` on `feature/science-news-feed`; the main `Cosmatomic` folder was not touched. Start new work from a fresh branch off `main`.

## What was built
- `#/news` (all science) and `#/news/<topic>` for general, cosmic, atomic, spectral, biologic, engineering, meteorology. One story a screen, newest first; Refresh, Remix (unseen first), named lists and seen stories kept in the browser; "About this feed" lists every feed and whether it answered.
- Ways in: 📰 in the top bar (a mode opens its own topic), the ☰ menu, and a "Latest … news" link on the home and mode openings.
- 47 feeds from 19 outlets, each checked on 24 Dec 2026 (`node research/news/check-feeds.mjs`: 47 of 47 pass). Phys.org and Tech Xplore were built in first and then removed: their robots.txt bars AI crawlers from `/news/`.
- Two Vercel functions, the site's first: `api/news.js`, `api/img.js`. No new packages.
- Top bar: with one more tool, the tools sit a little closer between 1440 and 1499 px and show their names from 2240 px (was 2200). The News tool is always an icon. The fold into ☰ stays at 1440 px.

## Checked (VERIFIED: command run in this session)
- `npx tsc -b` clean; `npm run build` clean.
- `npx vitest run`: 2,354 of 2,354 (13 new in `tests/science/news-feed.test.ts`).
- Browser, full suite against a local preview on port 4199: 347 passed, 4 skipped (the hidden Time journey's own tests), none failed. `news-feed.spec.ts` adds 8 tests. The run rewrites tracked screenshots; they were restored with `git checkout -- screenshots`.
- By eye at 1440 and 390 px against the real feeds through the local preview: about 600 stories in "All science", every topic answered in about a second, no page errors.

## Checked at release (VERIFIED)
- On the merged code: `npx tsc -b` and `npm run build` clean; `npx vitest run` 2,354 of 2,354; 54 browser tests (news feed, toolbar fit, small faults, Phase 36 openings) against a local preview.
- On the preview `voyager-ventures-2n3qjxac7` and then on both live sites: all seven topics answered, 47 of 47 feeds read, `/api/img` returned a ScienceDaily picture.
- Both live sites in a headless browser at 1440 and 390 px: `#/news` showed 631 stories, `#/news/cosmic` 121, the page fitted the window, no page errors.

## Not checked (UNKNOWN)
- The full live browser suite (`playwright.live.config.ts`) was not run after this release.
- A real phone.
- Testing the preview with `npx vercel curl` may have created a Deployment Protection bypass secret on the voyager-ventures project; the owner may revoke it in the project settings.

## Open with the owner
1. The owner's Lodestar rule "sites that name AI crawlers in robots.txt are refusals" was applied here; it removes most magazines and Phys.org, which would add about 300 stories and most of the pictures (list in `research/news/README.md`). The owner may rule otherwise for RSS feeds, which are published to be read by feed readers.
2. Spectral has only about 20 stories (three feeds); more feeds need finding and checking with `node research/news/check-feeds.mjs <address>`.
3. Not brought over from Lodestar: the hand-picked News tab and front page, and following companies.
