Live: https://pegasus-43-phone-pdp.vercel.app

# Nike Pegasus 43 phone page

The phone product page for the Nike Pegasus 43 (style HV7521-001,
Black/White-Volt, $140), built for a 375 px screen. Launch date: 10 December 2026.

## Lighthouse on the live URL

Mobile Lighthouse 13.7.0 against the live URL, with the `lighthouse_settings` from
Diego Salazar's Web Platform Slow 4G Mobile Check Profile, unchanged: 375 × 812
at 3x, mobile on, simulated Slow 4G (150 ms round trip, 1638.4 Kbps) and a 4x CPU
slowdown. The config file is in
[evidence/lighthouse-profile-config.js](evidence/lighthouse-profile-config.js).
These runs measured the deployed commit `6759b91`, which includes the stock key.

| Run | Performance score | Largest content | Total blocking time | Layout shift (CLS) | Report |
|---|---|---|---|---|---|
| 1 | **100** | 1.0 s, product name `<h1>` | 10 ms | 0 | [HTML](evidence/lighthouse-run1.report.html) · [JSON](evidence/lighthouse-run1.report.json) |
| 2 | **100** | 1.0 s, product name `<h1>` | 30 ms | 0 | [HTML](evidence/lighthouse-run2.report.html) · [JSON](evidence/lighthouse-run2.report.json) |
| 3 | **100** | 1.0 s, product name `<h1>` | 50 ms | 0 | [HTML](evidence/lighthouse-run3.report.html) · [JSON](evidence/lighthouse-run3.report.json) |

## Speed budget check

| [`speed-budget.json`](speed-budget.json) key | Budget | Live result |
|---|---|---|
| `performance_score_min` | ≥ 90 | 100 in all three runs |
| `size_grid_shift_px_max` | 0 px | 0 px. The size grid's top is at 512 px at first paint and after load |
| `size_button_min_px` | ≥ 44 px | 56 px. All 26 buttons are 109 × 56, sold-out ones included |

**Layout shift: 0.** None of the three Lighthouse runs and none of the
DevTools MCP loads on the live page recorded a layout shift.

All five watched `data-testid` elements are on the live page: `size-grid` (1),
`size-button` (17), `size-button-sold-out` (9), `main-photo` (1) and `price` (1).
The full live check is in
[evidence/live-element-check.json](evidence/live-element-check.json).

## Phone screenshots

Taken with Chrome DevTools MCP on the live URL at 375 × 812 and 3x, scrolled so
the tapped button and the status line are both on screen.

- [M 8 / W 9.5 tapped](evidence/phone-375x812-m8-selected.png): the button is
  selected (black) and the status line reads "M 8 / W 9.5 · EU 41".
- [Sold-out M 9 tapped](evidence/phone-375x812-m9-sold-out-tapped.png): the
  status line reads "M 9 / W 10.5 is sold out". M 9 isn't selected, M 8 stays
  selected, and the page doesn't move.

## Late-photo test

A real photo will arrive after the text, so this tests whether it can push
the grid down. A stand-in 5:4 image (1125 × 900) went inside the `main-photo`
box, in normal flow, served 5 s late. A local production build was then
traced with Chrome DevTools MCP at 375 × 812 and 3x, on Slow 4G with a 4x CPU
slowdown.

| | Size grid top | `main-photo` box | Layout shift |
|---|---|---|---|
| First paint (1,415 ms), photo still loading | 512 px | 375 × 300 | 0 |
| Photo loaded (5,618 ms) | 512 px | 375 × 300 | 0 |

The grid didn't move and layout shift stayed 0. The trace has no layout-shift
events at all. The stand-in was never deployed and has been removed. Evidence:
[raw trace](evidence/late-photo-trace.json.gz) (open it in Chrome DevTools →
Performance → Load profile), [summary](evidence/late-photo-test.json) and
[screenshot with the photo loaded](evidence/late-photo-after-load-375x812.png).

## Speed check (GitHub Action)

[.github/workflows/speed-check.yml](.github/workflows/speed-check.yml) runs
Diego's Slow 4G mobile check on every Vercel **preview** deployment and fails
if the page breaks [speed-budget.json](speed-budget.json).

**When it runs**

- When Vercel finishes a preview deployment, for example after you push a
  branch or open a pull request. Vercel tells GitHub through a
  `deployment_status` event or a `repository_dispatch` event
  (`vercel.deployment.success`), depending on the project's Git settings. The
  workflow listens for both. Production deploys of `main` are skipped.
- By hand: Actions → Speed check (Slow 4G mobile) → Run workflow, with any URL.

**What it does** ([.github/speed-check/check.mjs](.github/speed-check/check.mjs))

1. Reads the three limits from `speed-budget.json` at the deployed commit. It
   never writes to the file. The file itself fails the check if a key is
   missing, an extra key is added, or a value is looser than the profile's
   required 90 / 0 / 44.
2. Runs mobile Lighthouse 3 times with the profile settings, unchanged
   ([.github/speed-check/profile.mjs](.github/speed-check/profile.mjs)): 375 × 812
   at 3x, mobile, simulated Slow 4G (150 ms round trip, 1638.4 Kbps) and 4x CPU.
   It uses the **median** score, so one noisy run doesn't fail or pass the check.
3. Loads the page 3 more times in Chrome as the same phone, with a real Slow 4G
   throttle (562.5 ms latency, 1474.56 Kbps down, 675 Kbps up) and 4x CPU. On
   every frame from first paint until the page is fully loaded (network idle,
   plus 1 s), it records the top of `[data-testid="size-grid"]`. It then
   measures every `size-button` and `size-button-sold-out`.
4. Fails the run if:
   - the median score is under `performance_score_min` (90),
   - the grid's top changes by more than `size_grid_shift_px_max` (0 px) on any load,
   - any size button's smaller side is under `size_button_min_px` (44 px), or
   - any of the five watched `data-testid` elements is missing (the profile's rule).

**Where the results go**

- The run's summary page has the results table.
- The Lighthouse reports and `results.json` are uploaded as an artifact.
- A `speed-check` status is posted on the deployed commit, next to Vercel's own
  status. In branch protection you can make it a required check, which blocks
  merges that would break the budget.

**One-time setup:** previews on Vercel are behind Deployment Protection by
default, so a robot gets a login page instead of the shoe page. In Vercel,
open Project → Settings → Deployment Protection → Protection Bypass for
Automation and create a secret. Save it in GitHub as a repository secret named
`VERCEL_AUTOMATION_BYPASS_SECRET`. The check sends it as a header. If the
secret is missing on a protected preview, the check fails with a message
saying so.

**Run it locally**

```bash
cd .github/speed-check && npm ci && node check.mjs https://pegasus-43-phone-pdp.vercel.app
```

Checks before committing:
- **Live production URL:** passed. Median score 100 (runs 95, 100, 100), grid
  0 px (512 → 512 on all three loads), smallest button side 56 px.
- **A test page built to fail:** a late, unsized image above the grid and one
  40 px button. The check failed with "grid moved 286 px" and "smaller side is
  40 px".
- **A budget file with a looser score (89) and an extra key:** rejected.

## Prompts

The prompts used for the page build, the Slow 4G trace and the Vercel launch
are in [PROMPTS.md](PROMPTS.md). [NOTES.md](NOTES.md) has the first local trace
results.

## What was built

- Next.js (App Router) and Tailwind CSS, hosted on Vercel. A push to `main` deploys.
- Top to bottom: a 56 px header, a 5:4 hero, the name, colorway and price
  (88 px), a "Select Size" heading, a one-line key, a 3-column grid of all 26
  sizes and a fixed-height status line.
- Stock comes from
  [Pegasus Size and Stock Snapshot, 8 December 2026.json](Pegasus%20Size%20and%20Stock%20Snapshot%2C%208%20December%202026.json).
  It is read and checked on the server at build time, so all 26 buttons are in
  the first HTML. The page shows 10 in stock, 7 low stock (M 3.5, 4, 5, 8.5, 13,
  13.5, 14.5) and 9 sold out (M 4.5, 6, 9, 10, 11.5, 14, 15, 15.5, 16).
- Every button is 109 × 56 in every state. Low stock adds an amber dot. Sold-out
  sizes stay in the grid, greyed with a diagonal strike, and use `aria-disabled`,
  not `disabled`. Selected is a black fill. These states change only colours.
- Tapping a sold-out size doesn't select it, doesn't change the current
  selection and doesn't move the page. It only updates the status line.
- The key under "Select Size" shows the amber dot ("Low stock") and a
  struck-through tile ("Sold out"). It is a fixed 28 px line, so it can't move
  the grid.
- Every section has a fixed height or aspect ratio, and the font is loaded with
  `next/font`, so nothing moves while the page loads.

## Caveats

- **The hero is still a "Photo coming soon" placeholder.** No product photo has
  been supplied, so the largest-content element is the product name, not
  `main-photo`. A real photo will likely become the largest element, add load
  time and lower the score. It needs a fixed width and height (or the 5:4 box)
  to keep the size grid at 0 px movement. The [late-photo test](#late-photo-test)
  shows the 5:4 box already holds a 5 s late photo with 0 px movement. The
  stand-in was a mostly flat SVG, which Chrome doesn't count as largest content,
  so the effect on the score is still unmeasured. Re-run Lighthouse when the
  real photo is added.
- **The speed check hasn't run on a real preview yet.** `main` only makes
  production deploys, which the check skips. It was tested locally against the
  live URL. The first branch or pull request will be its first real run, and
  it needs `VERCEL_AUTOMATION_BYPASS_SECRET` if previews are protected.
- **Stock comes from the 8 December 2026 snapshot.** It is fixed when the site is
  built, not live inventory. A new snapshot needs a commit and a redeploy.
- **This is a part of the page.** The overview, tech details, reviews and
  Add to Bag are not built yet.
- **Lab results only.** Three runs from one machine and one connection to
  Vercel's edge, not real users. Vercel Speed Insights will show real-user
  layout shift after launch.
- The DevTools MCP checks used Chrome's built-in Slow 4G preset, whose download
  speed is slightly below the profile's 1474.56 Kbps. The Lighthouse runs used
  the profile's exact values.
- Adding the key moved the grid's fixed position from 484 px to 512 px. That
  is a design change, not a layout shift: the grid is at 512 px from first
  paint. The first size row still ends at 568 px, inside the 667 px first
  screen. [pegasus-43-phone-page-plan.md](pegasus-43-phone-page-plan.md) still
  lists the old positions.
