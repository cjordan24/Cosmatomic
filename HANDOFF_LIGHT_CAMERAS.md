# Handoff: cameras in the Light section (`#/spectral/camera`)

Written 2026-12-25. The owner lifted the hold the same day ("Resume without deep research"). **Built and tested. The owner approved the merge and deploy on 25 Dec 2026;** see Release below. A merge to `main` publishes cosmatomic.vercel.app by itself.

## The request (owner's words)
"Add much greater death on the light section of cossmatomic and give more visuals that describe the different ways light warps with glass and other camera tools for the camera sensor, or what works on film cameras"

Read as (not confirmed with the owner): much greater **depth** in Cosmatomic's Spectral → Light section, with more pictures of how glass and camera tools bend light on its way to a sensor or to film.

## Where
Worktree `../Cosmatomic-light`, branch `spectral/light-cameras`, off `origin/main` `c64ddd1`, upstream unset.

| Part | File |
|---|---|
| Physics, with source pages in the header | `src/core/physics/optics/camera.ts` |
| Page and twelve tabs | `src/modes/spectral/camera/` (`CameraView`, `LensTabs`, `LightTabs`, `shared`, `camera.css`) |
| 3D scenes | `src/modes/spectral/s9/cameraBuilders.ts` |
| Tests | `tests/science/camera.test.ts`, `tests/science/phase32-s9-spectral.test.ts`, `tests/e2e/camera.spec.ts` |
| Models, limits, log | `SCIENTIFIC_MODELS.md` §45a, `KNOWN_LIMITATIONS.md` (Cameras), `BUILD_LOG.md` (last entry) |

Also registered in: `App.tsx`, `TopBar.tsx`, `navItems.ts`, `taxonomy.ts`, `registry.ts`, `sources.ts` (four new sources), `p32coverage.ts`, `phase32-stage9.data.json`, Life preset `spectral-camera`.

## Sources
No new research was done. The page uses sources already on the site plus four new entries: Southall 1918, Derr 1906, Mees 1921, and the Royal Swedish Academy's 2009 background text. The old books were read in the scans' text layers, not on the page images. What was left out for want of a source is in `KNOWN_LIMITATIONS.md`.

## Checks
All on 25 Dec 2026, on this worktree:
- `npx tsc -b`, `npm run build` and `npm run data:validate` clean.
- Unit tests: 2,396 of 2,396 with the machine quiet. In a later run beside the browser suite, one speed limit in `phase32-cosmic.test.ts` failed; that file passed alone afterwards.
- Browser tests: 355 of 360 passed, 4 skipped (`time-journey.spec.ts`), 1 failed (`phase32.spec.ts:625`, Traditions). That one passed 3 of 3 when run alone, so it is put down to load from four workers.
- All twelve tabs looked at by eye at 1440 px; on phones (390 px) all were checked for overflow and errors, ten by eye. All twelve 3D scenes were looked at in a software renderer. Not tried: a real phone, Safari, a screen reader.
- Quotations checked by script against the book texts. No second reader has checked the page numbers.

## Release (25 Dec 2026, approved by the owner)
Pull request #16, merge commit `0cb4d03`. It was first combined with #15 (Engineering computing and AI) and tested: 2,411 of 2,411 unit tests.

| Site | Live | Roll back to |
|---|---|---|
| voyager-ventures (by hand, fresh clone) | `voyager-ventures-rax0w8xxl` | `voyager-ventures-7ziv0eoos` |
| cosmatomic (from `main`) | `cosmatomic-r4c29th7p` | `cosmatomic-3ivdz8m8y` |

- Both rollback versions keep #15 and lack only the Cameras page. Any later commit on `main` rebuilds cosmatomic under a new id.
- Live browser suite on voyager-ventures: 366 tests, 361 passed, 4 skipped, 1 failed (`phase32.spec.ts:225`, Perception), which passed when run alone against the live site. On cosmatomic only `camera.spec.ts` and `computing-now.spec.ts` were run (9 of 9).
