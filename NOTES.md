# Pegasus 43 phone page: notes

Working notes for the Nike Pegasus 43 phone page (style HV7521-001), checked
against Web Platform's Slow 4G Mobile Check Profile (owner: Diego Salazar).

Live: https://pegasus-43-phone-pdp.vercel.app (deployed from `main` by Vercel).

## Prompts used

### 1. Page build

> Read `pegasus-43-phone-page-plan.md` and `Pegasus 43 size and stock list.json` in this folder. Build the first version of the Nike Pegasus 43 phone page in Next.js (App Router) with Tailwind CSS, designed for a 375 px wide screen. Follow the plan's measurements.
> Page, top to bottom:
>
> 1. Header (56 px).
> 2. Hero photo area. No photo is supplied, so use a grey placeholder with a fixed 5:4 ratio.
> 3. Shoe name, colorway and price, shown once, read from the first row of the file: Nike Pegasus 43, Black/White-Volt, $140.
> 4. A "Select Size" heading, then the grid of all 26 size buttons in `display_order`.
> 5. A fixed-height status line under the grid.
>
> Size buttons:
>
> * 3 columns, each exactly 109 × 56 px with 8 px gaps. Line 1 is the men's size and line 2 is the women's size (for example "M 10.5" over "W 12"). The name, colorway and price do not repeat on the buttons.
> * Load the stock from the JSON on the server and render all 26 buttons in the server HTML, so nothing is added later.
> * In stock: white with a grey border. Low stock: the same, plus a small amber dot top-right. Sold out (M 3.5, M 10, M 15.5, M 16): greyed with a diagonal strike, still in the grid, using `aria-disabled` and not `disabled`. Selected: black fill, white text.
> * Tapping an in-stock or low-stock size selects it and shows "M 8 / W 9.5 · EU 41" in the status line. Tapping a sold-out size only shows "M 10 / W 11.5 is sold out" and changes nothing else.
> * States change paint only, never size, border width, padding or font weight.
>
> Rules:
>
> * Every section has a fixed height or aspect ratio, so nothing shifts while loading. Use `next/font` for fonts.
> * Tap targets are at least 48 px, and zoom is not disabled.
> * Leave out the overview, tech details, reviews and Add to Bag for now.
>
> Check before finishing: run the page locally, open it at 375 × 667, and confirm all 26 buttons measure 109 × 56 in every state, with exactly 4 sold out and 5 low stock. Then commit it.
> also push to github

### 2. Slow 4G trace

> Use Chrome DevTools MCP to record a performance trace of the Nike Pegasus 43 phone page under Diego's Web Platform Slow 4G Mobile Check Profile. Don't change any code in this step.
> Page: run a production build (`npm run build`, then `npm start`) and trace that, not the dev server, since dev mode distorts timing. If the page is already deployed on Vercel, trace that URL instead.
> Set up the phone exactly like the profile:
>
> * Viewport 375 × 812 CSS px, device pixel ratio 3, mobile on, touch on.
> * Network: Slow 4G with a 150 ms round trip and 1638.4 Kbps. For the real browser throttle, use a request latency of 562.5 ms, download 1474.56 Kbps and upload 675 Kbps.
> * CPU: 4x slowdown.
> * Don't judge the size grid from a desktop or unthrottled trace.
>
> Record: start a trace with a page reload, wait until the page is fully loaded, then stop the trace.
> Report:
>
> 1. Every layout shift, with its time, size and the element that caused it. Say whether the size grid moved at all (the budget is 0 px).
> 2. The top position of `[data-testid="size-grid"]` at first paint and when fully loaded, and whether they match.
> 3. Which of these five `data-testid` elements exist on the page: `size-grid`, `size-button`, `size-button-sold-out`, `main-photo`, `price`. List any that are missing.
> 4. The rendered width and height of every size button, in-stock, low-stock and sold-out, and the smallest side found (the budget minimum is 44 px).
> 5. The Lighthouse mobile performance score under the profile settings (the budget minimum is 90), and the largest-content element.
> 6. A short list of likely causes of any shift, such as an unsized photo, a late font or a late price. Don't fix anything yet.

### 3. Fix

> Make sure these are all in the repo and pushed to GitHub: (1) speed-budget.json at the root containing exactly {"performance_score_min": 90, "size_grid_shift_px_max": 0, "size_button_min_px": 44}; (2) the five data-testid attributes (size-grid, size-button, size-button-sold-out, main-photo, price) with the hero as a fixed 5:4 placeholder; (3) a NOTES.md with the three prompts I used (the page build, the Slow 4G trace, the fix), the trace results (score 100 in all three runs, layout shift 0, no grid movement, largest element was the product name because there's no photo yet), and the caveats (local production build, not Vercel; no real photo yet). Rebuild and re-run the check to confirm all five elements are found. Commit and push.

### 4. Vercel launch and Lighthouse

> Put the Nike Pegasus 43 phone page live on Vercel and record the proof. Update the stock from the 8 December snapshot and confirm 10 in stock, 7 low and 9 sold out. Keep sold-out sizes in the grid at full size with a strike, using aria-disabled; tapping one only updates the status line. Deploy through Vercel and give the live URL. Run mobile Lighthouse three times on the live URL with Diego's profile settings and save the reports. Take a phone screenshot with a size tapped. Write a README with the live URL as the first line. Commit and push.

## Live results on Vercel

Lighthouse 13.7.0, mobile, run three times against
https://pegasus-43-phone-pdp.vercel.app with the profile's `lighthouse_settings`
unchanged. The deployed commit is `6759b91`, with the 8 December 2026 stock and
the "Low stock" / "Sold out" key. The reports are in [evidence/](evidence/).

| Run | Score | Largest content | Blocking time | Layout shift |
|---|---|---|---|---|
| 1 | **100** | 1.0 s, product name `<h1>` | 10 ms | 0 |
| 2 | **100** | 1.0 s, product name `<h1>` | 30 ms | 0 |
| 3 | **100** | 1.0 s, product name `<h1>` | 50 ms | 0 |

- **Size grid:** top at 512 px at first paint and after load, so 0 px movement.
  The key line above the grid moved it from 484 px to 512 px by design. That
  is a fixed position, not a shift during load.
- **All five `data-testid` elements found:** `size-grid` (1), `size-button`
  (17), `size-button-sold-out` (9), `main-photo` (1) and `price` (1).
- **Stock shown:** 10 in stock, 7 low stock with the amber dot, and 9 sold out
  with the strike, `aria-disabled` and full 109 × 56 size.
- **Taps:** tapping M 8 selects it and the status line reads "M 8 / W 9.5 · EU 41".
  Tapping sold-out M 9 only shows "M 9 / W 10.5 is sold out". M 8 stays
  selected and the page doesn't move. Screenshots are in [evidence/](evidence/).

## First local trace results (4 December 2026)

These came before the Vercel launch. They used a local production build and
the original stock list.

Settings: the profile's `lighthouse_settings`, unchanged. Mobile, 375 × 812 CSS px
at 3x, Slow 4G (150 ms round trip, 1638.4 Kbps; 562.5 ms / 1474.56 Kbps /
675 Kbps for the real browser throttle), 4x CPU slowdown.

| Check | Budget | Result |
|---|---|---|
| Lighthouse mobile performance score | ≥ 90 | **100** in all three runs (Lighthouse 13.7.0) |
| Layout shift (CLS) | 0 | **0** in every trace and every Lighthouse run |
| Size grid movement | 0 px | **0 px**. Top at 484 px at first paint and when fully loaded |
| Smallest size-button side | ≥ 44 px | **56 px**. All 26 buttons are 109 × 56, sold-out ones included |
| Largest-content element | n/a | The product name `<h1>` ("Nike Pegasus 43"), because there is no photo yet |

- Lighthouse runs: FCP 0.8 s and LCP 0.8 s in all three runs. TBT 20 to 40 ms.
- DevTools MCP trace: LCP 1,527 ms. The web font swaps in at about 2.1 s, after
  first paint, and moves nothing.
- The first trace found **none** of the five watched `data-testid` elements,
  which fails the launch check on its own. The fix adds them:

| `data-testid` | Element | Count |
|---|---|---|
| `size-grid` | the size grid container | 1 |
| `size-button` | in-stock and low-stock buttons (original stock list) | 22 |
| `size-button-sold-out` | sold-out buttons (original stock list: M 3.5, M 10, M 15.5, M 16) | 4 |
| `main-photo` | the fixed 5:4 hero placeholder (375 × 300) | 1 |
| `price` | the price line ($140) | 1 |

- After the fix, a rebuilt production page was checked again under the same
  settings: all five elements are found, layout shift is still 0, and
  Lighthouse still scores 100.
- `speed-budget.json` at the repo root holds the profile's required values exactly.

## Caveats

- **The first checks were local; the current checks are live.** The first trace
  and Lighthouse runs used `next build` plus `next start` on localhost, before
  the page was on Vercel. The page is now live at
  https://pegasus-43-phone-pdp.vercel.app, and the live runs above replace
  those numbers. The live page still scores 100.
- **Lab results only.** Three runs from one machine, not real users. Vercel
  Speed Insights will show real-user layout shift after launch.
- **Stock comes from the 8 December 2026 snapshot.** It is fixed when the site
  is built, not live inventory. A new snapshot needs a commit and a redeploy.
- **No real photo yet.** The hero is a grey 5:4 "Photo coming soon" placeholder, so the largest
  element is the product name. A real `main-photo` image will likely become
  the largest element, add load time and lower the score. It needs fixed
  `width` and `height` (or the 5:4 box) to keep the size grid at 0 px movement.
- The DevTools MCP trace used Chrome's built-in "Slow 4G" preset. As far as
  we know, its download speed is about 1,440 Kbps, slightly slower than the
  profile's 1474.56. The Lighthouse runs used the profile's exact values.
