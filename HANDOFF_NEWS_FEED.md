# Handoff: science news feed

## Start here: instructions for the next phase (written 2026-12-25)
The second version (better sources) is **released on both live sites** (25 Dec 2026, pull request #14, merge `6e58f7b`).
**Waiting to go out:** the branch `news/sound-and-small-faults` (see "Third change" below): ask the owner, then pull request, preview, release.

1. Start new work from a fresh branch off `origin/main`. Do not touch the main `Cosmatomic` folder or the other worktrees. This repository is **public**, and a merge to
   `main` publishes cosmatomic.vercel.app by itself; voyager-ventures is deployed by hand from a **fresh clone** (never a linked worktree). Ask the owner before each release.
2. Open the live `#/news` once and look at "About this feed" for feeds that did not answer. Run `node research/news/check-feeds.mjs` once; a site that now refuses is taken out, as Optica was.
3. Done on the branch: sound for Spectral, and the six small faults under "Left as they are" below.
4. Next after that: the "Known leftovers" below (obituaries, sky guides and the like that still get through), and the owner's open points.

### Running the browser tests locally
`npm run build`, then `npx vite preview --port 4199 --strictPort` and a temporary `tests/e2e/_tmp.config.ts`:
`import base from './playwright.config'; export default { ...base, webServer: undefined, use: { ...base.use, baseURL: 'http://localhost:4199' } };`
Run it in four parts at once, evened out by the times in the last run's log (`file.spec.ts:line` arguments; about 9 minutes). `--shard=N/4` works too, but shard 3 holds a 7-minute test.
`phase28.spec.ts:24` can fail while four parts run at once: run it again alone.
Afterwards delete the temporary config, `git checkout -- screenshots`, remove the untracked `screenshots/phase-32/` the run creates, and stop the preview by its process id.

## Third change: sound, and six small faults (2026-12-25, branch `news/sound-and-small-faults`, NOT released)
On the branch, off `origin/main` at `c64ddd1`. Waiting for the owner's word before a pull request and a release.
- Live `#/news` asked once before the work: all seven topics answered, 91 of 91 feeds, 816 stories. `check-feeds.mjs`: 91 of 91 passed, none refuses.
- Sound for Spectral: the Acoustical Society of America's press releases (`acoustics.org/feed/`, 10 stories from 15 to 17 Dec, pictures from its article pages) and
  Physics World's acoustics section (nothing in the last 14 days; its newest is 26 Nov). 93 feeds from 64 outlets. Spectral: 6 feeds, 48 stories.
  The journal itself was not found: `pubs.aip.org/asa/jasa` answers a script with a robot check (403), and the feed address was not guessed at.
- The society is shown as "Lab or agency", the nearest of the four kinds. The owner may want a fifth kind ("Society") instead.
- Mended, each with a test that fails without the fix: "Copied" no longer follows to another list; leaving a list returns to the first story; the first card after Remix
  is marked as seen; Escape in the list menu returns the keyboard to the + button; About gives no time of reading when nothing was read; an apostrophe in a share picture's address.

VERIFIED on 25 Dec 2026: `npx tsc -b`, `npm run build`, `npm run data:validate` clean; `npx vitest run` 2,369 of 2,369; `check-feeds.mjs` 93 of 93;
through the local preview the real Spectral feed and `/api/img` for a society article; browser suite against a local preview, four shards at once: 358 tests, 354 passed, 4 skipped, none failed (about 12 minutes);
a society story seen by eye at 1440 and 390 px with its picture, no sideways scrolling, no page errors.
UNKNOWN: not on a preview deployment; a real phone.

## Second version: better sources (2026-12-25, branch `news/better-sources`, released)
The owner reported old archive pages shown as news and asked for university research, labs, journals and major media.
The cause: NASA's `science.nasa.gov/feed/` lists every page it publishes, archive pages included; 7 of its 10 items were such pages.
Owner's decision on sites that name AI crawlers: "Allow RSS feeds only" (read the public feed, never open an article page).
- 91 feeds from 63 outlets: 15 journals, 10 universities, 13 laboratories and agencies, 25 news outlets (was 47 from 19). Each card names the kind.
- 14 days instead of 60. What is not news is left out by the outlets' own labels first, then by the form of the headline.
- Newest day first, sources mixed within a day; the same headline from two outlets shown once; TeX in physics titles written as characters.
- Rules, what was refused and what is still unchecked: `research/news/README.md`.

### Review before the commit (25 Dec 2026)
Three reviewers read the change and a second reader tried to disprove each finding. No blockers. Fixed:
- physics headlines lost overlines and roots (an antineutrino paper read as a neutrino one); money between two dollar signs lost them; `CO<sub>2</sub>` was split; a bare "<" could swallow words;
- the rules dropped real stories ("12 extreme weather events worse in 2026", "Best of both worlds: …", "Watch the universe emerge …", an agency's farewell to a spacecraft) and let through what Physics Magazine labels Opinion;
- on phones the "Add to a list" menu was cut off by a short card;
- a robot check that answers 200 counted as a feed with no stories, and in the checker as a robots.txt without rules;
- `api/img.js` followed a redirect before checking where it led;
- one outlet repeating a headline showed the older story.
Left as they are (all in the first version too): "Copied" stays on the button when another list is opened; "Back to the feed" keeps the scroll position; the first card after Remix is
not marked as seen; Escape in the list menu loses keyboard focus; About says "Read just now" when nothing could be read; an apostrophe in a share picture's address cuts it short.

### Checked, second version
VERIFIED (commands run on 25 Dec 2026, after the review's fixes):
- `npx tsc -b` and `npm run build` clean; `npx vitest run` 2,368 of 2,368; `npm run data:validate` passes.
- Browser suite against a local preview: 357 tests, 353 passed the first time, 4 skipped (the hidden Time journey's own). Four parts evened out by the times of the last run took under 10 minutes.
  After it only `news.css` (the menu's width at 320 px) and the checker changed; the 10 news feed tests were run again and pass.
- `node research/news/check-feeds.mjs`: all 91 feeds pass. Optica's two were taken out: its robots.txt began to answer with a robot check. The section of Physical Review Letters on atomic, molecular and optical physics took their place in Spectral. The other 55 sites' robots.txt were each read again: none was a robot check.
- On saved copies of all feeds, before and after the review's fixes: the one story that left the page is the opinion piece.
- Through the local preview: all seven topics answered, `/api/img` returned a picture for each outlet in `PICTURES` that had a story without one, and refused BBC, NYT, Phys.org and Science addresses (400).
- The headlines each feed really sends were read by eye, both those kept and those dropped: about 770 stories, oldest 11 Dec 2026 (about 535 news, 160 papers, 45 university, 30 laboratory and agency).
- By eye at 1440 and 390 px: no cut cards, no sideways scrolling, no page errors.

### Released (VERIFIED, 25 Dec 2026)
- On the preview `voyager-ventures-b55iq0icv`, all seven topics asked at once: 91 of 91 feeds answered, 763 stories, oldest 11 Dec. `/api/img` returned a UCLA picture and refused Phys.org.
- voyager-ventures: `voyager-ventures-rnxaevycy`; roll back to `voyager-ventures-cckt50j9x`. cosmatomic: `cosmatomic-7kh33m9rv` (the commit of this file rebuilds it with the same code); roll back to `cosmatomic-jgcm3s4yy`.
- Both live sites loaded once each: 763 stories, 91 of 91 feeds, no page errors; `#/news/spectral` at 390 px 38 stories.
- Live browser suite on voyager-ventures: 357 tests, 352 passed, 4 skipped, 1 failed. The one, `phase28.spec.ts:24` (the universe map tour,
  which does not touch the news feed), failed with four parts running at once and then passed 3 of 3 alone against the live site.

### Not checked (UNKNOWN)
- The links of feed-only outlets (44 of the feeds) and of PNAS, BAMS, NOAA and Inside Climate News, which refuse scripts.
- A real phone.

### Known leftovers
- Some items that are not quite science news still get through: obituaries, sky guides ("Starwatch"), charity appeals, a NASA coverage notice,
  "What is optogenetics?", "Yale Ventures' 26 for '26".
- Four feeds had no story to show on 25 Dec, each correctly filtered: Harvard (nothing recent labelled Research), NBC (its one recent item is a video),
  MIT biology (a student award), Fermilab (links to other outlets and a year in review).

### Open with the owner
- Reading the preview may have created a Deployment Protection bypass secret on voyager-ventures; the owner may revoke it in the project settings.
- Nature cannot be used while its robots.txt answers 503. Spectral has 4 feeds and nothing on sound.

# First version (2026-12-24, released)

Older background: `HANDOFF_TOOLBAR_TIME.md`. How the feed works and its rules: `research/news/README.md`.

## State
- **Released on 2026-12-24 (late evening) at the owner's request.** Pull request #13 merged to `main` as `3dd65a3`, after `main` (with the toolbar fix, #12, and `6a3b11b`) was merged into the branch and re-tested.
- voyager-ventures: `voyager-ventures-cckt50j9x`, deployed from a fresh clone; roll back to `voyager-ventures-boym9afpt`.
- cosmatomic: `cosmatomic-kx2dhzole`, built by itself from the merge; roll back to `cosmatomic-caa14ovac`.
- Since then the handoff commit `473b049` rebuilt cosmatomic: it now serves `cosmatomic-jgcm3s4yy` (same code; checked with `vercel inspect` on 25 Dec 2026). voyager-ventures still serves `voyager-ventures-cckt50j9x`.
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
1. Answered on 25 Dec 2026: such sites are read through their RSS feeds only.
2. Spectral is still the thinnest topic (5 feeds, about 45 stories, none on sound).
3. Not brought over from Lodestar: the hand-picked News tab and front page, and following companies.
