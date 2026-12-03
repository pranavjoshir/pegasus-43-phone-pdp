# Prompts

The prompts used to build, check and launch the Nike Pegasus 43 phone page.

## (a) Page build

Read `pegasus-43-phone-page-plan.md` and `Pegasus 43 size and stock list.json` in this folder. Build the first version of the Nike Pegasus 43 phone page in Next.js (App Router) with Tailwind CSS, designed for a 375 px wide screen. Follow the plan's measurements.
Page, top to bottom:

1. Header (56 px).
2. Hero photo area. No photo is supplied, so use a grey placeholder with a fixed 5:4 ratio.
3. Shoe name, colorway and price, shown once, read from the first row of the file: Nike Pegasus 43, Black/White-Volt, $140.
4. A "Select Size" heading, then the grid of all 26 size buttons in `display_order`.
5. A fixed-height status line under the grid.

Size buttons:

* 3 columns, each exactly 109 × 56 px with 8 px gaps. Line 1 is the men's size and line 2 is the women's size (for example "M 10.5" over "W 12"). The name, colorway and price do not repeat on the buttons.
* Load the stock from the JSON on the server and render all 26 buttons in the server HTML, so nothing is added later.
* In stock: white with a grey border. Low stock: the same, plus a small amber dot top-right. Sold out (M 3.5, M 10, M 15.5, M 16): greyed with a diagonal strike, still in the grid, using `aria-disabled` and not `disabled`. Selected: black fill, white text.
* Tapping an in-stock or low-stock size selects it and shows "M 8 / W 9.5 · EU 41" in the status line. Tapping a sold-out size only shows "M 10 / W 11.5 is sold out" and changes nothing else.
* States change paint only, never size, border width, padding or font weight.

Rules:

* Every section has a fixed height or aspect ratio, so nothing shifts while loading. Use `next/font` for fonts.
* Tap targets are at least 48 px, and zoom is not disabled.
* Leave out the overview, tech details, reviews and Add to Bag for now.

Check before finishing: run the page locally, open it at 375 × 667, and confirm all 26 buttons measure 109 × 56 in every state, with exactly 4 sold out and 5 low stock. Then commit it.
also push to github

## (b) Slow 4G trace

Use Chrome DevTools MCP to record a performance trace of the Nike Pegasus 43 phone page under Diego's Web Platform Slow 4G Mobile Check Profile. Don't change any code in this step.
Page: run a production build (`npm run build`, then `npm start`) and trace that, not the dev server, since dev mode distorts timing. If the page is already deployed on Vercel, trace that URL instead.
Set up the phone exactly like the profile:

* Viewport 375 × 812 CSS px, device pixel ratio 3, mobile on, touch on.
* Network: Slow 4G with a 150 ms round trip and 1638.4 Kbps. For the real browser throttle, use a request latency of 562.5 ms, download 1474.56 Kbps and upload 675 Kbps.
* CPU: 4x slowdown.
* Don't judge the size grid from a desktop or unthrottled trace.

Record: start a trace with a page reload, wait until the page is fully loaded, then stop the trace.
Report:

1. Every layout shift, with its time, size and the element that caused it. Say whether the size grid moved at all (the budget is 0 px).
2. The top position of `[data-testid="size-grid"]` at first paint and when fully loaded, and whether they match.
3. Which of these five `data-testid` elements exist on the page: `size-grid`, `size-button`, `size-button-sold-out`, `main-photo`, `price`. List any that are missing.
4. The rendered width and height of every size button, in-stock, low-stock and sold-out, and the smallest side found (the budget minimum is 44 px).
5. The Lighthouse mobile performance score under the profile settings (the budget minimum is 90), and the largest-content element.
6. A short list of likely causes of any shift, such as an unsized photo, a late font or a late price. Don't fix anything yet.

## (c) Vercel launch and Lighthouse

Put the Nike Pegasus 43 phone page live on Vercel and record the proof. Update the stock from the 8 December snapshot and confirm 10 in stock, 7 low and 9 sold out. Keep sold-out sizes in the grid at full size with a strike, using aria-disabled; tapping one only updates the status line. Deploy through Vercel and give the live URL. Run mobile Lighthouse three times on the live URL with Diego's profile settings and save the reports. Take a phone screenshot with a size tapped. Write a README with the live URL as the first line. Commit and push.
