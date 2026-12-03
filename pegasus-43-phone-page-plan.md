# Phone Shoe Page Plan: Nike Pegasus 43 (HV7521-001)

**Target:** 375 px wide phone, designed against a 375 × 667 viewport (iPhone SE / 8 class).
**Goal:** a runner sees the shoe, the price and her first row of sizes on the first screen, taps her size once, and taps Add to Bag. Cumulative Layout Shift (CLS) is **0.00** while photos and fonts load, even on a slow network.
**Source data:** `Pegasus 43 size and stock list.json` (26 rows, read in full).
**Status:** plan only. No code yet.

All measurements are CSS pixels. Positions are distances from the top of the page with the page scrolled to the top.

---

## 0. What the stock file says

| Fact | Value from the file |
|---|---|
| Product | Nike Pegasus 43, style code HV7521-001 (same on all 26 rows) |
| Colorway | Black/White-Volt (same on all rows) |
| Price | 140.00 on every row (no currency field) |
| Launch date | 2026-12-10 on every row |
| Sizes | **26** (M 3.5 / W 5 to M 16 / W 17.5, in half sizes) |
| In stock | **17** sizes |
| Low stock | **5** sizes: M 4 (4 left), M 9 (3), M 9.5 (2), M 11 (5), M 15 (1) |
| Sold out | **4** sizes: M 3.5, M 10, M 15.5, M 16 |
| Total units | **1,525** (1,510 in normal-stock sizes, 15 in low-stock sizes) |
| Deepest size | M 10.5 / W 12, with 212 units |
| Longest label | 13 characters ("M 10.5 / W 12", "M 15.5 / W 17") |

Checks that passed: `display_order` runs 1 to 26 with no gaps, all 26 SKUs are unique, every women's size equals the men's size + 1.5, and `in_stock` / `stock_quantity` / `stock_status` agree on every row.

### Things in the data that look odd (please confirm)

1. **Sizes are sold out before the shoe launches.** Today is 2026-12-04 and every row says it launches on 2026-12-10, but four sizes are already sold out and five are low. This could be pre-orders, a reserved allocation, or a stale snapshot. It also decides what the Add to Bag button says before 10 December (see §3.6).
2. **The core men's sizes are thin, and the size next to them is the deepest.** M 9 has 3 units, M 9.5 has 2 and M 10 is sold out, yet M 10.5 has 212, the most of any size. Normally stock peaks around M 9 to M 10. This looks like a data or allocation error worth checking before launch.
3. **M 15 has 1 unit, but M 14.5 has 14.** That's possible, but it's the only low-stock size at the big end.
4. **The low-stock threshold isn't in the file.** Low-stock rows hold 1 to 5 units, and the smallest in-stock row holds 14. So the cut-off is somewhere from 6 to 13, and the rule should come from the source system, not be guessed in the page.
5. **There's no currency.** `140.00` is assumed to be USD because the sizes are US sizes. The page will show **$140**.
6. **The types are mixed.** `size_eu` is a string ("35.5"), but the US sizes and the price are numbers. That's harmless, but the build-time schema (§5.1) should pin each type.
7. **The women's range runs to W 17.5.** That's correct arithmetically (M + 1.5), but very large women's sizes are unusual on charts. Check that the W labels are meant to show at the top of the range.
8. **Some content is missing.** The file has no image URLs, no width (regular or wide), no reviews or rating, and no tech copy. The plan reserves space for all of them, but the content has to come from somewhere else.
9. **It may have no reviews yet.** Before 10 December the shoe probably has zero reviews, so the reviews section needs a fixed-height empty state (§2.7).

The EU steps are uneven (37.5, then 40, then 42, then 44, then 47, each after a 1.0 jump). That matches Nike's standard conversion chart, so it isn't flagged as an error.

---

## 1. First screen at 375 × 667

Order, top to bottom: header, hero photo, shoe name and price, size buttons, Add to Bag pinned to the bottom.

```
 y=0   ┌──────────────────────────────┐
       │ Header (56)                  │
 y=56  ├──────────────────────────────┤
       │                              │
       │ Hero photo 375 × 300 (5:4)   │
       │                              │
 y=356 ├──────────────────────────────┤
       │ Name / colorway / price (88) │
 y=444 ├──────────────────────────────┤
       │ "Select Size" · Size Guide   │ (40)
 y=484 ├─────────┬─────────┬──────────┤
       │ M 3.5   │ M 4     │ M 4.5    │ size row 1 (56)
 y=540 └─────────┴─────────┴──────────┘
 y=548   row 2 starts (partly behind bar, a hint to scroll)
 y=579 ┌══════════════════════════════┐ ← fixed bar top
       │ status line (20)             │
       │ [        Add to Bag       ]  │ (48)
 y=667 └══════════════════════════════┘
```

| # | Block | Top (y) | Bottom (y) | Height | Notes |
|---|---|---|---|---|---|
| 1 | Header | 0 | 56 | 56 | Scrolls away (not sticky), so it doesn't take viewport space. Logo on the left; search and bag icons are 48 × 48 hit areas. |
| 2 | Hero photo | 56 | 356 | 300 | Full width, `aspect-ratio: 5 / 4` (375 × 300). |
| 3 | Name and price | 356 | 444 | 88 | 16 top padding, then name 28, colorway 20, price 24. |
| 4 | Size header row | 444 | 484 | 40 | "Select Size" on the left, "Size Guide" link on the right (48 px tall hit area overlapping the padding). |
| 5 | **Size row 1** | **484** | **540** | 56 | M 3.5 / M 4 / M 4.5. **Fully visible, 39 px clear of the bar.** |
| 6 | Size row 2 (partial) | 548 | 604 | 56 | Its top 31 px shows above the bar on purpose, as a cue that more sizes are below. |
| 7 | Add to Bag bar | 579 | 667 | 88 | `position: fixed; bottom: 0`. Holds 8 padding, status line 20, gap 4, button 48 and 8 padding. |

**Check:** the bar starts at 579 and the first size row ends at 540, which leaves 39 px of margin. ✅

The page body gets `padding-bottom: 88px + safe-area inset` so the end of the page is never hidden under the bar.

> ⚠️ **A real-device caveat to decide on.** 667 is the layout viewport. In mobile Safari on an iPhone SE, the toolbars visible at first load leave only about 550 px of visible height, so the bar would sit at about 462 and cover size row 1 until the toolbars collapse. Options: (a) accept it, since the spec targets 375 × 667; (b) use a 16:10 hero (375 × 234). That moves row 1 to 418 to 474, which still works at about 550 px. The table above follows the brief (option a). Option b changes only one number (the hero ratio) and moves everything below it up by 66.

---

## 2. Fixed size for every section (the zero-shift contract)

Rule: **every box's height is known from CSS before any photo, font or script arrives.** No block's height may depend on a network response, a font's metrics or JavaScript running.

### Full page map (all accordions closed)

| Section | Top | Bottom | Height | How the height is locked |
|---|---|---|---|---|
| Header | 0 | 56 | 56 | `height: 56px` |
| Hero photo | 56 | 356 | 300 | `aspect-ratio: 5/4` wrapper, image `object-fit: cover`, grey `#F5F5F5` placeholder background |
| Name and price | 356 | 444 | 88 | `height: 88px`; every line has a px `line-height` and `white-space: nowrap; overflow: hidden; text-overflow: ellipsis` |
| Size header | 444 | 484 | 40 | `height: 40px` |
| Size grid (26) | 484 | 1052 | 568 | 9 rows × 56 + 8 gaps × 8 (§3) |
| Spacer | 1052 | 1076 | 24 | |
| Overview | 1076 | 1276 | 200 | `height: 200px`: 24 padding + heading 28 + 12 gap + **5 lines × 24 = 120** + 16. Copy is capped at 5 lines (about 45 to 50 words) with `line-clamp: 5` as a safety net. |
| Tech details heading | 1276 | 1332 | 56 | `height: 56px` |
| Tech details, 6 collapsed sections | 1332 | 1668 | 336 | 6 × 56 px summary rows; the divider is inside the 56 (`box-sizing: border-box`) |
| Reviews summary | 1668 | 1788 | 120 | Heading, star row and count, each with a fixed line height |
| Review cards (3) | 1788 | 2340 | 552 | 3 cards × 176, with 2 gaps × 12. Body clamped to 4 lines. |
| "See all reviews" | 2340 | 2436 | 96 | 24 + button 48 + 24 |
| Bottom padding under bar | 2436 | 2524 | 88 | The same as the bar height |
| **Page total** | | **2524** | | |

### 2.1 Hero photo
- The wrapper is `aspect-ratio: 5 / 4; width: 100%`, which gives 375 × 300. The `<img>` also carries `width="750" height="600"` (2× source).
- Use Next.js `<Image priority sizes="100vw">` so the hero gets `fetchpriority="high"` and a preload hint. That's the LCP element.
- If more photos are added, they go in a horizontal scroll-snap strip **inside the same 375 × 300 box**. The dot indicator is absolutely positioned inside the photo (no extra height).
- No fade-in that changes size. A colour placeholder and a blur placeholder are both fine, because they're paint only.

### 2.2 Name and price (88 px)
| Line | Font / line-height | Height | Content (from the file) |
|---|---|---|---|
| top padding | | 16 | |
| Name | 22 / 28, 600 | 28 | Nike Pegasus 43 |
| Colorway | 14 / 20 | 20 | Black/White-Volt |
| Price | 16 / 24, 600 | 24 | $140 |

Each line is one line only (`nowrap` + ellipsis), so a fallback font that's wider can't wrap onto a second line.

### 2.3 Fonts
- Load the brand font with `next/font` (self-hosted, preloaded). It generates a fallback `@font-face` with `size-adjust`, `ascent-override` and `descent-override`, so fallback text takes the same space as the real font.
- `font-display: swap` plus that metric-matched fallback.
- **Belt and braces:** every text container already has a fixed px height and a fixed line count (§2.2, §2.4, §2.7), so even an imperfect metric match can only change glyphs inside a box, never the box.
- Only one or two font weights (400 and 600), both preloaded. A late third weight is a classic source of shift.

### 2.4 Overview (200 px)
- One heading ("Overview") and one paragraph of at most 5 lines at 16/24 on a 343 px line (about 9 to 10 words per line, so about 45 to 50 words).
- The copy itself is to be supplied. It isn't in the stock file.

### 2.5 Tech details: about 900 words in 6 collapsible sections
Rendered on the server as native `<details>` / `<summary>` elements (no JavaScript needed, crawlable, accessible). **All start closed**, and no script ever opens one on load.

| # | Section (suggested; titles to be confirmed with the product team) | Words | Estimated open height* |
|---|---|---|---|
| 1 | Cushioning and midsole | ~170 | ~480 |
| 2 | Upper and fit | ~170 | ~480 |
| 3 | Outsole and traction | ~140 | ~410 |
| 4 | Ride and use (road, daily training) | ~140 | ~410 |
| 5 | Sizing and fit advice | ~120 | ~360 |
| 6 | Product details (style HV7521-001, colorway Black/White-Volt, care) | ~160 | ~460 |
| | **Total** | **~900** | |

\* Open height ≈ words ÷ 9.5 per line × 24 px + 32 px padding. Collapsed height is **always 56 px**.

Why opening one is still 0.00 CLS: the browser leaves out any shift that happens within 500 ms of a tap (`hadRecentInput`), so a tap-to-expand doesn't count. The shift we have to prevent is anything that opens **without** a tap. Rules:
- Don't open a section by default from client state after hydration.
- Don't use `hidden="until-found"` or open-on-hash behaviour on first load.
- Expanding a section must not move content **above** it. It doesn't, because only content below moves.

### 2.6 Size grid (568 px)
See §3. The grid's height is fixed by rows and gaps and never depends on stock state.

### 2.7 Reviews
- **Rendered on the server**, with the review count known at render time. There's no client-side fetch that inserts cards later.
- Summary 120 px: "Reviews (N)" heading 28, star row 24 (stars drawn as inline SVG with fixed `width`/`height`), average and count 20, plus padding.
- Cards: exactly **176 px** each. Reviewer and date line 20, stars 16, title 24 (one line, ellipsis), body 4 lines × 24 = 96 (clamped), plus padding. "Read more" opens the review in a full-screen dialog (an overlay, so nothing moves).
- **0 reviews (likely before 10 December):** the server renders a fixed **120 px** empty-state box ("No reviews yet") in place of the cards. That's decided before the first paint, so there's no shift.
- "See all reviews" goes to another page or loads more cards below on tap. Because it follows a tap, it's excluded from CLS, and it only adds content below.
- Reviewer photos, if any: fixed 64 × 64 thumbnails with width and height attributes, loaded lazily.

### 2.8 Things that commonly break CLS, and are banned here
- Cookie or consent banner: must be a `position: fixed` overlay, never inserted into the page flow.
- Promo strips or "free shipping" bars: only in a reserved fixed-height slot, or not at all.
- Bag-count badge: absolutely positioned on the icon, so a change in the count is paint only.
- "Added to bag" feedback goes in the status line (§3.5), not a banner that's inserted.
- Client-only rendering of the size grid (for example `useEffect` then render) isn't allowed. All 26 buttons are in the server HTML at their final size.

---

## 3. Size buttons (all 26)

### 3.1 Geometry
- Content width: 375 − 2 × 16 padding = **343 px**.
- **3 columns**, 8 px gaps: (343 − 16) ÷ 3 = **109 px** wide.
- Every button is **109 × 56**, with `box-sizing: border-box` and a 1 px border that's always present.
- 26 buttons make 9 rows (8 full rows + a last row of 2). Height = 9 × 56 + 8 × 8 = **568 px**.
- Label on two lines, centred: line 1 is the men's size, 15/20 weight 600 ("M 10.5"); line 2 is the women's size, 13/16 ("W 12"). That's 36 px of text in a 56 px box. The full "M 10.5 / W 12" is in `aria-label`, with the EU size added.
- Order follows `display_order` 1 to 26.

### 3.2 Grid by row (status from the file)

| Row | Col 1 | Col 2 | Col 3 |
|---|---|---|---|
| 1 | M 3.5 / W 5 — **SOLD OUT** | M 4 / W 5.5 — **LOW (4)** | M 4.5 / W 6 |
| 2 | M 5 / W 6.5 | M 5.5 / W 7 | M 6 / W 7.5 |
| 3 | M 6.5 / W 8 | M 7 / W 8.5 | M 7.5 / W 9 |
| 4 | M 8 / W 9.5 | M 8.5 / W 10 | M 9 / W 10.5 — **LOW (3)** |
| 5 | M 9.5 / W 11 — **LOW (2)** | M 10 / W 11.5 — **SOLD OUT** | M 10.5 / W 12 |
| 6 | M 11 / W 12.5 — **LOW (5)** | M 11.5 / W 13 | M 12 / W 13.5 |
| 7 | M 12.5 / W 14 | M 13 / W 14.5 | M 13.5 / W 15 |
| 8 | M 14 / W 15.5 | M 14.5 / W 16 | M 15 / W 16.5 — **LOW (1)** |
| 9 | M 15.5 / W 17 — **SOLD OUT** | M 16 / W 17.5 — **SOLD OUT** | *(empty cell)* |

### 3.3 States: paint only, never size

Every state uses the **same** box: 109 × 56, 1 px border, same padding, same font size and **same font weight**. A heavier weight changes text width, so it's banned even though the box is fixed. Only the properties in the table change.

| State | Background | Border colour | Text | Extra paint | Tappable? | ARIA |
|---|---|---|---|---|---|---|
| Default (in stock) | white | grey `#CACACB` | black | none | yes | `aria-pressed="false"` |
| Low stock | white | grey | black | 6 × 6 dot, **absolutely positioned** top-right (6 px inset) | yes | label ends ", low stock" |
| Selected | black | black | white | `box-shadow: inset 0 0 0 1px` (looks like a 2 px border with no size change) | yes | `aria-pressed="true"` |
| Selected + low stock | black | black | white | dot stays (light colour on black) | yes | both |
| Sold out | `#F5F5F5` | light grey | grey `#9E9EA0` | **diagonal strike** drawn as a `linear-gradient` background (bottom-left to top-right, 1 px line) | yes, but only updates the status line | `aria-disabled="true"`, label ends ", sold out" |
| Pressed (`:active`) | 5% darker | same | same | none | | |
| Keyboard focus | same | same | same | `outline: 2px; outline-offset: 2px` (outlines never affect layout) | | |

Hard rules:
- No `transform: scale` on press, no border-width change, no padding change, no adding or removing a text node (such as a "Low" badge that appears). The dot and the strike are background or absolutely positioned paint.
- Sold-out uses `aria-disabled`, **not** the `disabled` attribute, so it can still be tapped and focused and can explain itself.
- An automated check (§5.4) compares `getBoundingClientRect()` for all 26 buttons in every state. All must equal 109 × 56 at the same x and y.

### 3.4 Tap behaviour
| Tap on | Effect |
|---|---|
| In-stock or low-stock size | Becomes selected (the previous one is cleared). The status line updates. Add to Bag uses this SKU. |
| Sold-out size | **Only** the status line updates. The selection doesn't change, Add to Bag doesn't change, and there's no modal, no shake and no insertion. |
| Add to Bag with no size | Status line: "Select a size first". The grid flashes its outline (paint only). |

### 3.5 Status line: fixed 20 px, inside the fixed bar
It lives in the pinned bar (y 587 to 607 on the first screen), so it's visible wherever the runner is scrolled when she taps a size in row 8.
- `height: 20px; font: 13px/20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; aria-live="polite"`.
- Text never wraps and the bar never grows. The longest message is about 40 characters, which is under 343 px at 13 px.

| Situation | Message |
|---|---|
| Nothing selected | Select a size |
| In-stock selected | M 8 / W 9.5 · EU 41 |
| Low-stock selected | M 9 / W 10.5 · EU 42.5 · Low stock |
| Sold-out tapped | M 10 / W 11.5 is sold out |
| Added | Added to bag · M 8 / W 9.5 |

Low stock shows "Low stock", not the exact count. Counts from a snapshot go stale fast. Showing "Only 3 left" instead is a product decision (open question).

### 3.6 Add to Bag button
- 343 × 48, full width inside the bar. The label can change ("Add to Bag", "Adding…", "Added ✓") but the box can't. The text is centred and nothing changes width.
- **Before 2026-12-10:** the label needs a decision. "Available 10 Dec" (disabled look, same box) or "Pre-order"? See odd-data item 1.

---

## 4. Touch rules

| Rule | Value | Why |
|---|---|---|
| Minimum target | **48 × 48 px** for every tappable element (sizes are 109 × 56, Add to Bag 343 × 48, header icons 48 × 48, accordion rows 343 × 56) | Meets Android/Material 48 dp, Apple 44 pt and WCAG 2.5.5 (AAA, 44) |
| Spacing between targets | **8 px** minimum gap between size buttons, so the centres are 117 px apart horizontally and 64 px vertically | A thumb's contact patch (about 10 mm, ≈ 38 px) can't land on two buttons |
| One tap selects | Selection happens on `click`; there are no hover-only states and no long press | Works on the first tap on iOS (no "hover first" tap) |
| No tap delay | `touch-action: manipulation` on buttons and on the grid | Removes the double-tap-to-zoom wait, so a single tap responds at once |
| No need to pinch-zoom | Size labels are at least 13 px and primary text at least 15 px; nothing is smaller than 12 px; the layout is exactly 375 wide with no horizontal overflow | The runner can read and tap her size at 1× |
| Zoom stays **allowed** | Viewport: `width=device-width, initial-scale=1`. **No** `user-scalable=no`, **no** `maximum-scale=1` | Turning zoom off fails WCAG 1.4.4 and the Lighthouse accessibility audit; the goal is that zoom isn't *needed* |
| No iOS auto-zoom | Any form field (for example a review form) uses at least 16 px text | iOS zooms in on focus when inputs are below 16 px |
| Tap feedback | `:active` darken plus `-webkit-tap-highlight-color: transparent` | Visible, size-neutral feedback |
| Thumb reach | Add to Bag sits in the bottom 88 px, and the size grid is in the lower-middle of the first screen | One-handed use |

---

## 5. Tech stack and verification

### 5.1 Next.js (App Router)
- **The page** (`/t/nike-pegasus-43/HV7521-001` or similar) is a Server Component. Name, price, the 26 size buttons in their initial state, overview, tech details and reviews are all in the first HTML response.
- **Stock data:** loaded on the server from the JSON (later from the inventory API) and checked against a schema at build time. The build **fails** if the row count isn't 26, a `display_order` is missing, a SKU is duplicated, a status value is unknown, or `in_stock` / `stock_status` / `stock_quantity` disagree.
- **Freshness:** Incremental Static Regeneration (revalidate about every 60 s) so stock updates don't need a redeploy. Stock changes only switch a button's *state* (paint), never the grid's shape.
- **Client islands, kept small:** `SizeGrid` (selection state plus the status line) and `AddToBagBar`. Both get server-rendered markup with the final dimensions, and hydration only adds event handlers.
- `next/image` for the hero (priority, `sizes="100vw"`, AVIF/WebP), and `next/font` for metric-matched fallbacks.

### 5.2 Tailwind CSS
- Theme tokens for the fixed geometry, so the numbers in this plan live in one place: `--header-h: 56px`, `--hero-ratio: 5/4`, `--title-h: 88px`, `--size-w` (grid-driven), `--size-h: 56px`, `--grid-gap: 8px`, `--bar-h: 88px`, `--acc-h: 56px`, `--card-h: 176px`.
- Utilities used: `aspect-[5/4]`, `h-14` (56), `grid-cols-3 gap-2`, `line-clamp-5`, `truncate`, `touch-manipulation`, `fixed inset-x-0 bottom-0`.
- **Lint guard:** a review rule (or a small custom ESLint check) that rejects `h-auto`, `min-h-*` without a matching `h-*`, `border-2` and `font-bold` variants on size-button state classes, and `scale-*` on buttons.
- State styling through `data-state="selected|low|soldout"` attribute variants, so states can't accidentally add classes that change size.

### 5.3 GitHub
- Repo with protected `main`. Every change comes through a PR.
- **GitHub Actions on each PR:** type-check, the stock-schema test, unit tests, a Playwright layout test (§5.4), then **Lighthouse CI against the Vercel preview URL**.
- Required checks: Lighthouse CI CLS assertion and the Playwright geometry test. A PR with CLS > 0 can't merge.
- Lighthouse reports are uploaded as PR artifacts or to a Lighthouse CI server, so a reviewer sees the trace.

### 5.4 Vercel
- Preview deployment per PR, with a stable URL that Lighthouse CI and Chrome DevTools MCP test against. Production deploys from `main`.
- **Vercel Speed Insights** records real-user CLS on production. The target is p75 CLS = 0.00, with an alert if any route goes above 0.

### 5.5 Lighthouse CI: proving 0.00 on a slow network
Settings (in `lighthouserc`, written in the build phase):

| Setting | Value | Why |
|---|---|---|
| Form factor | mobile, **375 × 667, DPR 2** (custom `screenEmulation`) | Lighthouse's default mobile is 412 × 823, which isn't our target |
| Throttling method | **`devtools`** (real throttling), not `simulate` | `simulate` loads at full speed and only models timing, so late fonts and images *don't actually arrive late*. Real throttling exposes late-arrival shifts. |
| Network | RTT 400 ms, 400 Kbps down / 400 Kbps up (slow-3G class) | Worst-case slow network |
| CPU | 4× slowdown | Mid-range phone; slow hydration exposes client-render shifts |
| Runs | 5 per URL, assert on the **worst** run (not the median) | Zero has to be zero every time |
| Assertions | `cumulative-layout-shift` max **0** (error); `layout-shifts` audit has no items; `unsized-images` passes; `font-display` passes; `viewport` passes; `tap-targets` / `target-size` passes; LCP ≤ 2.5 s on the throttled profile (warn) | |
| URLs | the product page, plus a variant with `?size=` preselected if that's supported | |

**What Lighthouse can't see:** it measures page load only, not taps or scrolling to the bottom. That gap is covered by the two checks below.

**Playwright layout test (CI):**
1. 375 × 667, CPU 4×, route-delay **every image by 5 s and every font by 3 s**, so they arrive after first paint on purpose.
2. A `PerformanceObserver({type:'layout-shift', buffered:true})` installed before navigation.
3. Scroll to the bottom slowly (so lazy images load) and back to the top.
4. Assert that the summed `value` of entries with `hadRecentInput === false` is **0**.
5. Record all 26 size-button rectangles. Tap a low-stock size, a sold-out size, an in-stock size and Add to Bag, then re-record after each. All 26 must still be 109 × 56 at the same x and y, and the status line's rectangle must be 343 × 20 every time.
6. Screenshot the first screen and assert that size row 1's bottom (540) is less than the bar top (579).

### 5.6 Chrome DevTools MCP: agent-driven checks during the build
Used by Claude while building and before each review, against the local dev server or the preview URL. Tool names are from the `chrome-devtools-mcp` server; confirm them against the installed version.

| Step | MCP tool(s) | What it proves |
|---|---|---|
| Set up the device | `resize_page` 375 × 667; `emulate` CPU 4× and a slow-3G network | The target conditions |
| Trace a cold load | `performance_start_trace` (with reload) → `performance_stop_trace` | Full trace on the slow profile |
| Find shift culprits | `performance_analyze_insight` with the CLS-culprits / layout-shift insight | Names the element and cause (image without dimensions, web font, injected content). It should report none. |
| Count shifts directly | `evaluate_script` to sum `layout-shift` entries | A number: 0 |
| Check the fold | `take_screenshot`; `evaluate_script` to read the rectangles of row 1 and the bar | Row 1 at 484–540 and the bar at 579 |
| Check button states | `take_snapshot` (to get element uids) → `click` on M 9, M 10, M 8 → `evaluate_script` for the rectangles and the status text | Identical 109 × 56 boxes, the right status messages, and a sold-out tap that doesn't select |
| Network sanity | `list_network_requests` | The hero is requested first with high priority, the fonts are preloaded, and nothing below the fold blocks |
| Console | `list_console_messages` | No hydration-mismatch warnings (a mismatch can re-render and shift) |

### 5.7 Definition of done
- [ ] Lighthouse CI: CLS = **0** on all 5 throttled runs at 375 × 667.
- [ ] Playwright: 0 shift without user input with delayed images and fonts; all 26 size buttons keep identical rectangles across every state.
- [ ] DevTools MCP trace: the layout-shift insight reports no culprits.
- [ ] First screen: size row 1 fully visible above the Add to Bag bar without scrolling.
- [ ] All 26 sizes shown in `display_order`, with exactly 4 sold out and 5 low stock, matching the file.
- [ ] Every tap target is at least 48 × 48 with at least 8 px spacing, and zoom is not disabled.
- [ ] After launch: Speed Insights p75 CLS = 0.00.

---

## 6. Open questions
1. Before 10 December, should the button say "Pre-order", "Available 10 Dec" or "Notify me"? Are the sold-out and low-stock numbers pre-launch reservations?
2. Is the thin stock at M 9 to M 10 (and 212 units at M 10.5) correct?
3. What's the real low-stock threshold (somewhere from 6 to 13)?
4. Should low stock say "Low stock" or "Only N left"?
5. Hero 5:4 (this plan, true to 375 × 667) or 16:10 (safe with Safari's toolbars at about 550 px visible)?
6. Where do the photos, the overview, the 900 words of tech copy and the reviews come from? None of them are in the stock file.
7. Is the currency confirmed as USD?
