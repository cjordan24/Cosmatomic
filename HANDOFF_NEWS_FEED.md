# Handoff: science news feed (2026-12-24)

Older background: `HANDOFF_TOOLBAR_TIME.md`. How the feed works and its rules: `research/news/README.md`.

## State
- Branch `feature/science-news-feed`, in the worktree `../Cosmatomic-news`, made from `origin/fix/toolbar-cutoff` at `26917ff` (not from `main`), because the News tool sits in the top bar that branch repairs. **Committed (`8ec7920`) and pushed to `origin/feature/science-news-feed` on 2026-12-24 with the owner's word; preview deployment `voyager-ventures-2n3qjxac7` (behind Vercel sign-in). Not merged, not in production.** `origin/fix/toolbar-cutoff` has since moved to `6a3b11b`; this branch does not have that commit. The live sites do not have the feed.
- The main `Cosmatomic` folder was not touched; it had another session's uncommitted work.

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

## Not checked (UNKNOWN)
- VERIFIED on the preview (`npx vercel curl`): all seven topics answered, every feed read (51 of 51 feed requests), and `/api/img` returned a ScienceDaily picture. Before that the note read: the functions have never run on Vercel. `package.json` has `"type": "module"` and the functions are ES modules importing `../src/shared/news/feeds.js`; this should deploy as written, but only a preview deployment proves it. Check `/api/news?topic=cosmic` and `/api/img?u=<a ScienceDaily article>` there first.
- Whether any outlet answers differently to Vercel's servers than to this machine.
- A real phone.

## Open with the owner
1. Push, pull request and preview deployment: each needs the owner's word. Merging to `main` publishes cosmatomic.vercel.app by itself, and `fix/toolbar-cutoff` is still unmerged, so this branch carries its three commits too.
2. The owner's Lodestar rule "sites that name AI crawlers in robots.txt are refusals" was applied here; it removes most magazines and Phys.org, which would add about 300 stories and most of the pictures (list in `research/news/README.md`). The owner may rule otherwise for RSS feeds, which are published to be read by feed readers.
3. Not brought over from Lodestar: the hand-picked News tab and front page, and following companies.
