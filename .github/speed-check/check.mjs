#!/usr/bin/env node
// Slow 4G mobile speed check for one deployment URL.
//
//   node check.mjs https://your-preview.vercel.app
//
// 1. Reads the limits from speed-budget.json (repo root). Never writes to it.
// 2. Runs mobile Lighthouse RUNS times (default 3) with the profile settings and
//    takes the median performance score.
// 3. Loads the page RUNS times in Chrome emulating the same phone (375 x 812 @3x,
//    mobile, touch, Slow 4G for a real browser, 4x CPU). On each load it records
//    the top of [data-testid="size-grid"] on every frame, from first paint until
//    the page is fully loaded, and measures every size button.
// 4. Fails (exit 1) if the score is under performance_score_min, the grid moves
//    more than size_grid_shift_px_max, any size button's smaller side is under
//    size_button_min_px, a watched element is missing, or speed-budget.json breaks
//    the profile's rules.
//
// Env: VERCEL_AUTOMATION_BYPASS_SECRET (needed for protected previews), RUNS,
// OUT_DIR, BUDGET_FILE, CHROME_PATH, GITHUB_STEP_SUMMARY.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import puppeteer from "puppeteer-core";
import { lighthouseConfig, lighthouseSettings, requiredBudget, watchedTestIds } from "./profile.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const RUNS = Math.max(1, Number(process.env.RUNS || 3));
const OUT_DIR = path.resolve(process.env.OUT_DIR || path.join(here, "results"));
const BUDGET_FILE = path.resolve(process.env.BUDGET_FILE || path.join(here, "..", "..", "speed-budget.json"));
const CHROME_FLAGS = ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage"];

const failures = [];
const fail = (msg) => failures.push(msg);

// ---------------------------------------------------------------- URL and headers
let url = (process.argv[2] || process.env.TARGET_URL || "").trim();
if (url && !/^https?:\/\//.test(url)) url = `https://${url}`;
try {
  const u = new URL(url);
  if (u.protocol !== "https:" && u.hostname !== "localhost" && u.hostname !== "127.0.0.1") throw new Error("not https");
  url = u.toString();
} catch {
  console.error(`No valid deployment URL given (got "${url}").`);
  process.exit(2);
}
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
const extraHeaders = bypass
  ? { "x-vercel-protection-bypass": bypass, "x-vercel-set-bypass-cookie": "true" }
  : {};

// ---------------------------------------------------------------- budget file
const budget = JSON.parse(fs.readFileSync(BUDGET_FILE, "utf8"));
{
  const keys = Object.keys(budget).sort();
  const expected = Object.keys(requiredBudget).sort();
  for (const k of expected) if (!(k in budget)) fail(`speed-budget.json is missing "${k}".`);
  for (const k of keys) if (!(k in requiredBudget)) fail(`speed-budget.json has a key the profile doesn't allow: "${k}".`);
  for (const [k, rule] of Object.entries(requiredBudget)) {
    const v = budget[k];
    if (v === undefined) continue;
    if (!Number.isInteger(v)) fail(`speed-budget.json "${k}" must be an integer (got ${JSON.stringify(v)}).`);
    else if (rule.stricter === "higher" ? v < rule.required : v > rule.required)
      fail(`speed-budget.json "${k}" is ${v}, looser than the profile's required ${rule.required}.`);
  }
}
const limits = {
  scoreMin: budget.performance_score_min,
  gridShiftMax: budget.size_grid_shift_px_max,
  buttonMin: budget.size_button_min_px,
};

fs.mkdirSync(OUT_DIR, { recursive: true });
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

// ---------------------------------------------------------------- 1. Lighthouse
const lighthouseRuns = [];
for (let i = 1; i <= RUNS; i++) {
  const chrome = await chromeLauncher.launch({ chromeFlags: CHROME_FLAGS, chromePath: process.env.CHROME_PATH });
  try {
    const result = await lighthouse(
      url,
      { port: chrome.port, output: ["json", "html"], logLevel: "error", extraHeaders },
      lighthouseConfig,
    );
    const lhr = result.lhr;
    const [json, html] = result.report;
    fs.writeFileSync(path.join(OUT_DIR, `lighthouse-run${i}.report.json`), json);
    fs.writeFileSync(path.join(OUT_DIR, `lighthouse-run${i}.report.html`), html);
    if (lhr.runtimeError) {
      fail(`Lighthouse run ${i} could not load the page: ${lhr.runtimeError.code} ${lhr.runtimeError.message}`);
      lighthouseRuns.push({ run: i, score: null, error: lhr.runtimeError.code });
      continue;
    }
    const a = lhr.audits;
    const nodes = [];
    const walk = (o) => {
      if (o && typeof o === "object") {
        if (o.type === "node") nodes.push(o.nodeLabel || o.snippet);
        Object.values(o).forEach(walk);
      }
    };
    walk(a["largest-contentful-paint"]?.details);
    walk(a["lcp-breakdown-insight"]?.details);
    lighthouseRuns.push({
      run: i,
      score: Math.round(lhr.categories.performance.score * 100),
      lcp: a["largest-contentful-paint"].displayValue,
      lcpElement: nodes[0] ?? null,
      tbt: a["total-blocking-time"].displayValue,
      cls: a["cumulative-layout-shift"].numericValue,
      finalUrl: lhr.finalDisplayedUrl,
    });
  } finally {
    await chrome.kill();
  }
}
const scores = lighthouseRuns.map((r) => r.score).filter((s) => s !== null);
const medianScore = scores.length ? median(scores) : null;
if (medianScore !== null && medianScore < limits.scoreMin)
  fail(`Performance score ${medianScore} (median of ${scores.length}) is under ${limits.scoreMin}.`);

// ---------------------------------------------------------------- 2. size grid and buttons
// Runs in the page before any of its own code. Records the grid's top on every
// frame (from the first frame the grid exists, which is no later than first
// paint) and every layout-shift entry.
const tracker = () => {
  const L = (window.__speedCheck = { frames: [], shifts: [], firstPaint: null });
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => {
      if (!e.hadRecentInput) L.shifts.push({ t: Math.round(e.startTime), value: e.value });
    }),
  ).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) =>
    l.getEntries().forEach((e) => {
      if (e.name === "first-paint") L.firstPaint = Math.round(e.startTime);
    }),
  ).observe({ type: "paint", buffered: true });
  let last = null;
  const tick = (now) => {
    const g = document.querySelector('[data-testid="size-grid"]');
    if (g) {
      const top = g.getBoundingClientRect().top + window.scrollY;
      if (last === null || top !== last) {
        L.frames.push({ t: Math.round(now), top });
        last = top;
      }
    }
    if (!L.stop) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const KBPS_TO_BYTES = 1024 / 8; // same conversion Lighthouse uses
const gridRuns = [];
{
  const chrome = await chromeLauncher.launch({ chromeFlags: CHROME_FLAGS, chromePath: process.env.CHROME_PATH });
  const browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}`, defaultViewport: null });
  try {
    for (let i = 1; i <= RUNS; i++) {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      const s = lighthouseSettings;
      await page.setCacheEnabled(false);
      await page.setViewport({
        width: s.screenEmulation.width,
        height: s.screenEmulation.height,
        deviceScaleFactor: s.screenEmulation.deviceScaleFactor,
        isMobile: s.screenEmulation.mobile,
        hasTouch: true,
      });
      await page.emulateCPUThrottling(s.throttling.cpuSlowdownMultiplier);
      await page.emulateNetworkConditions({
        download: s.throttling.downloadThroughputKbps * KBPS_TO_BYTES,
        upload: s.throttling.uploadThroughputKbps * KBPS_TO_BYTES,
        latency: s.throttling.requestLatencyMs,
      });
      if (bypass) await page.setExtraHTTPHeaders(extraHeaders);
      await page.evaluateOnNewDocument(tracker);

      const response = await page.goto(url, { waitUntil: "networkidle0", timeout: 180_000 });
      if (!response || !response.ok()) {
        fail(`Grid load ${i}: the page answered ${response ? response.status() : "nothing"}. Is the preview protected? Set VERCEL_AUTOMATION_BYPASS_SECRET.`);
        await context.close();
        continue;
      }
      await new Promise((r) => setTimeout(r, 1000)); // settle after fully loaded

      const r = await page.evaluate((ids) => {
        const L = window.__speedCheck;
        L.stop = true;
        const found = Object.fromEntries(ids.map((id) => [id, document.querySelectorAll(`[data-testid="${id}"]`).length]));
        const buttons = [
          ...document.querySelectorAll('[data-testid="size-button"], [data-testid="size-button-sold-out"]'),
        ].map((b) => {
          const rect = b.getBoundingClientRect();
          return { label: b.getAttribute("aria-label") || b.textContent.trim(), testid: b.dataset.testid, w: rect.width, h: rect.height };
        });
        return { frames: L.frames, shifts: L.shifts, firstPaint: L.firstPaint, found, buttons };
      }, watchedTestIds);
      await context.close();

      const tops = r.frames.map((f) => f.top);
      const moved = tops.length ? Math.max(...tops) - Math.min(...tops) : null;
      const smallest = r.buttons.length
        ? r.buttons.reduce((m, b) => (Math.min(b.w, b.h) < Math.min(m.w, m.h) ? b : m))
        : null;
      gridRuns.push({
        run: i,
        firstPaintMs: r.firstPaint,
        gridTopFirst: tops[0] ?? null,
        gridTopLast: tops.at(-1) ?? null,
        gridMovedPx: moved === null ? null : Math.round(moved * 100) / 100,
        gridPositions: r.frames,
        layoutShift: Math.round(r.shifts.reduce((a, s) => a + s.value, 0) * 10000) / 10000,
        found: r.found,
        buttonCount: r.buttons.length,
        smallestButton: smallest && {
          label: smallest.label,
          testid: smallest.testid,
          size: `${smallest.w} x ${smallest.h}`,
          smallerSidePx: Math.min(smallest.w, smallest.h),
        },
      });
    }
  } finally {
    await browser.disconnect();
    await chrome.kill();
  }
}

const loaded = gridRuns.filter((g) => g.gridMovedPx !== null || g.buttonCount);
for (const g of gridRuns) {
  const missing = watchedTestIds.filter((id) => !g.found[id]);
  if (missing.length) fail(`Load ${g.run}: watched element(s) not found: ${missing.join(", ")}.`);
}
const worstMove = loaded.length ? Math.max(...loaded.map((g) => g.gridMovedPx ?? 0)) : null;
const smallestSide = loaded.some((g) => g.smallestButton)
  ? Math.min(...loaded.filter((g) => g.smallestButton).map((g) => g.smallestButton.smallerSidePx))
  : null;
if (worstMove !== null && worstMove > limits.gridShiftMax)
  fail(`The size grid moved ${worstMove} px while loading (budget ${limits.gridShiftMax} px).`);
if (smallestSide !== null && smallestSide < limits.buttonMin)
  fail(`A size button's smaller side is ${smallestSide} px (budget at least ${limits.buttonMin} px).`);
if (!loaded.length) fail("The page never loaded, so the size grid and buttons could not be measured.");

// ---------------------------------------------------------------- report
const passed = failures.length === 0;
const results = {
  url,
  checkedAt: new Date().toISOString(),
  passed,
  failures,
  budgetFile: path.basename(BUDGET_FILE),
  limits: budget,
  lighthouse: { runs: lighthouseRuns, medianScore },
  sizeGrid: { worstMovePx: worstMove, runs: gridRuns },
  smallestButtonSidePx: smallestSide,
};
fs.writeFileSync(path.join(OUT_DIR, "results.json"), JSON.stringify(results, null, 2));

const md = [
  `## Speed check: ${passed ? "passed" : "FAILED"}`,
  ``,
  `URL: ${url}`,
  ``,
  `| Check | Budget (speed-budget.json) | Result | |`,
  `|---|---|---|---|`,
  `| Performance score, median of ${scores.length} | >= ${limits.scoreMin} | ${medianScore ?? "n/a"} (runs: ${lighthouseRuns.map((r) => r.score ?? r.error).join(", ")}) | ${medianScore !== null && medianScore >= limits.scoreMin ? "pass" : "fail"} |`,
  `| Size grid movement, worst of ${gridRuns.length} loads | <= ${limits.gridShiftMax} px | ${worstMove ?? "n/a"} px (top ${gridRuns.map((g) => `${g.gridTopFirst} -> ${g.gridTopLast}`).join(", ")}) | ${worstMove !== null && worstMove <= limits.gridShiftMax ? "pass" : "fail"} |`,
  `| Smallest size-button side | >= ${limits.buttonMin} px | ${smallestSide ?? "n/a"} px | ${smallestSide !== null && smallestSide >= limits.buttonMin ? "pass" : "fail"} |`,
  ``,
  `Lighthouse runs: ${lighthouseRuns.map((r) => (r.score === null ? `run ${r.run}: ${r.error}` : `run ${r.run}: ${r.score}, LCP ${r.lcp} (${r.lcpElement}), TBT ${r.tbt}, CLS ${r.cls}`)).join("; ")}`,
  ``,
  failures.length ? `### Failures\n\n${failures.map((f) => `- ${f}`).join("\n")}` : "",
].join("\n");
console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md + "\n");

process.exit(passed ? 0 : 1);
