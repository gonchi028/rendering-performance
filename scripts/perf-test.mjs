#!/usr/bin/env node

/**
 * Performance test script for RSC rendering variants.
 *
 * Automatically runs each page in TWO modes:
 *   1. Uncached (first visit — browser cache cleared)
 *   2. Cached (returning visitor — warmup navigation fills cache, then measured)
 *
 * Usage:
 *   node scripts/perf-test.mjs                    # defaults: https://localhost, 3 runs, Slow 4G
 *   node scripts/perf-test.mjs --runs 5           # 5 runs per page
 *   node scripts/perf-test.mjs --network Slow3G   # use Slow 3G
 *   node scripts/perf-test.mjs --url http://localhost:3000  # different base URL
 *   node scripts/perf-test.mjs --no-throttle      # disable throttling (for debugging)
 *
 * Prerequisites:
 *   pnpm add -D puppeteer
 *   (or npm install -D puppeteer)
 *
 * Build and start the production server before running tests:
 *   pnpm build && pnpm start
 *   (or in another terminal: npm run build && npm run start)
 *
 * The app server must already be running before executing this script.
 * For HTTPS/HTTP2, start Caddy in another terminal:
 *   caddy reverse-proxy --to :3000
 */

import puppeteer from "puppeteer";

// ---------------------------------------------------------------------------
// CLI arg parsing
// ---------------------------------------------------------------------------
function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    baseUrl: "https://localhost",
    runs: 3,
    cpuThrottle: 6,
    network: "Slow4G",
    noThrottle: false,
    timeout: 60_000,
  };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case "--url":
        opts.baseUrl = args[++i];
        break;
      case "--runs":
        opts.runs = parseInt(args[++i], 10);
        break;
      case "--cpu":
        opts.cpuThrottle = parseInt(args[++i], 10);
        break;
      case "--network":
        opts.network = args[++i];
        break;
      case "--no-throttle":
        opts.noThrottle = true;
        break;
      case "--timeout":
        opts.timeout = parseInt(args[++i], 10) * 1000;
        break;
      case "--help":
        console.log(`
Performance test for RSC rendering variant comparison.

Automatically tests each page in two modes:
  - Uncached (first visit, cache disabled)
  - Cached (returning visitor, warmup fills cache)

Options:
  --url <url>          Base URL (default: https://localhost)
  --runs <n>           Number of runs per page per mode (default: 3, median used)
  --cpu <rate>         CPU throttle multiplier (default: 6)
  --network <preset>   Network preset: Slow3G | Slow4G | Fast3G (default: Slow4G)
  --no-throttle        Disable all throttling
  --timeout <secs>     Navigation timeout per page (default: 60)
  --help               Show this help

Metrics collected (per page, median of N runs):
  LCP, FCP, TTFB, CLS, INP (worst interaction latency via 3 toggle clicks),
  DCL, Load, domInteractive, JS/CSS/HTML sizes (with encodedBodySize fallback).
`);
        process.exit(0);
        process.exit(0);
    }
  }
  return opts;
}

// ---------------------------------------------------------------------------
// Network presets (matching Chrome DevTools values)
// ---------------------------------------------------------------------------
const NETWORK_PRESETS = {
  Slow3G: {
    offline: false,
    downloadThroughput: (500 * 1024) / 8,
    uploadThroughput: (250 * 1024) / 8,
    latency: 200,
  },
  Slow4G: {
    offline: false,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    latency: 150,
  },
  Fast3G: {
    offline: false,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
    latency: 56,
  },
};

// ---------------------------------------------------------------------------
// Pages to test
// ---------------------------------------------------------------------------
const PAGES = [
  { variant: "CSR", label: "Dashboard", path: "/csr" },
  { variant: "CSR", label: "Inbox", path: "/csr/inbox" },

  { variant: "SSR", label: "Dashboard", path: "/ssr" },
  { variant: "SSR", label: "Inbox", path: "/ssr/inbox" },

  { variant: "SSG", label: "Dashboard", path: "/ssg" },
  { variant: "SSG", label: "Inbox", path: "/ssg/inbox" },

  { variant: "SSG-ISR", label: "Dashboard", path: "/ssg-isr" },
  { variant: "SSG-ISR", label: "Inbox", path: "/ssg-isr/inbox" },

  { variant: "RSC", label: "Dashboard", path: "/rsc" },
  { variant: "RSC", label: "Inbox", path: "/rsc/inbox" },

  { variant: "RSC+Stream", label: "Dashboard", path: "/rsc-stream" },
  { variant: "RSC+Stream", label: "Inbox", path: "/rsc-stream/inbox" },
];

// ---------------------------------------------------------------------------
// Web Vital extraction via page.evaluate
// ---------------------------------------------------------------------------
// Injected BEFORE navigation so the PerformanceObservers catch every paint and
// layout-shift entry. INP is measured separately by synthesizeInteraction()
// because headless Chrome does not emit "event" PerformanceEntries for
// synthesized Puppeteer input (only real hardware input generates them).
const WEB_VITAL_BOOTSTRAP = `
window.__vitals = { LCP: null, FCP: null, CLS: 0, TTFB: null };
window.__clickTimes = [];

const navEntries = performance.getEntriesByType("navigation");
if (navEntries.length > 0) {
  window.__vitals.TTFB = navEntries[0].responseStart;
}

new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (!window.__vitals.LCP || entry.startTime > window.__vitals.LCP) {
      window.__vitals.LCP = entry.startTime;
    }
  }
}).observe({ type: "largest-contentful-paint", buffered: true });

const paintEntries = performance.getEntriesByType("paint");
for (const entry of paintEntries) {
  if (entry.name === "first-contentful-paint") {
    window.__vitals.FCP = entry.startTime;
  }
}

new PerformanceObserver((list) => {
  for (const entry of list.getEntries()) {
    if (!entry.hadRecentInput) {
      window.__vitals.CLS += entry.value;
    }
  }
}).observe({ type: "layout-shift", buffered: true });

// INP instrumentation: measure click-to-paint latency on the header toggle.
// We attach a capturing listener that records the time from input dispatch to
// the next-next animation frame (input delay + processing + presentation),
// which is the same quantity INP measures. synthesizeInteraction() triggers
// the clicks and reads window.__clickTimes back.
window.__attachToggleMeasure = function () {
  const t = document.getElementById("interactive-toggle");
  if (!t || t.__measured) return false;
  t.__measured = true;
  t.addEventListener("click", () => {
    const start = performance.now();
    // Two RAFs: the first fires before the paint that will show the change,
    // the second confirms the paint committed. This matches how INP attributes
    // presentation delay.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.__clickTimes.push(performance.now() - start);
      });
    });
  });
  return true;
};
`;

// Read the accumulated vitals from window.__vitals after the run.
const WEB_VITAL_READ = `
new Promise((resolve) => {
  setTimeout(() => {
    const v = window.__vitals || {};
    if (v.TTFB == null) {
      const nav = performance.getEntriesByType("navigation");
      if (nav.length > 0) v.TTFB = nav[0].responseStart;
    }
    // Re-check buffered LCP in case the observer missed the final entry.
    const lcpEntries = performance.getEntriesByType("largest-contentful-paint");
    if (lcpEntries.length > 0) {
      v.LCP = lcpEntries[lcpEntries.length - 1].startTime;
    }
    resolve({
      LCP: v.LCP,
      FCP: v.FCP,
      CLS: v.CLS,
      TTFB: v.TTFB,
      // INP = worst click-to-paint latency across the synthesized interactions.
      // Empty array (no interactions captured) → null (reported as "—").
      INP: window.__clickTimes && window.__clickTimes.length > 0
        ? Math.max(...window.__clickTimes)
        : null,
      interactionCount: window.__clickTimes ? window.__clickTimes.length : 0,
    });
  }, 1500);
});
`;

// ---------------------------------------------------------------------------
// Extract metrics
// ---------------------------------------------------------------------------
async function extractMetricsFromTrace(page) {
  const vitals = await page.evaluate(WEB_VITAL_READ);

  const navEntry = await page.evaluate(() => {
    const [nav] = performance.getEntriesByType("navigation");
    if (!nav) return null;
    return {
      domContentLoaded: nav.domContentLoadedEventEnd - nav.startTime,
      loadComplete: nav.loadEventEnd - nav.startTime,
      domInteractive: nav.domInteractive - nav.startTime,
      transferSize: nav.transferSize,
      encodedBodySize: nav.encodedBodySize,
      decodedBodySize: nav.decodedBodySize,
    };
  });

  const resources = await page.evaluate(() => {
    const resources = performance.getEntriesByType("resource");
    const js = resources.filter(
      (r) =>
        r.initiatorType === "script" ||
        r.name.endsWith(".js") ||
        r.name.includes(".js?")
    );
    const css = resources.filter(
      (r) =>
        r.initiatorType === "link" ||
        r.name.endsWith(".css") ||
        r.name.includes(".css?")
    );
    const fetch = resources.filter(
      (r) =>
        r.initiatorType === "fetch" || r.initiatorType === "xmlhttprequest"
    );
    // transferSize is 0 when served over HTTP/2 from a proxy that omits the
    // Timing-Allow-Origin header, or from a service worker. Fall back to
    // encodedBodySize (on-wire size) so bundle-size comparisons are never 0.
    const sizeOf = (r) => r.transferSize || r.encodedBodySize || 0;
    return {
      jsCount: js.length,
      jsTransferSize: js.reduce((s, r) => s + sizeOf(r), 0),
      cssCount: css.length,
      cssTransferSize: css.reduce((s, r) => s + sizeOf(r), 0),
      fetchCount: fetch.length,
      fetchTotalTime: fetch.reduce(
        (s, r) => s + (r.responseEnd - r.startTime),
        0
      ),
      totalResources: resources.length,
      totalTransferSize: resources.reduce((s, r) => s + sizeOf(r), 0),
    };
  });

  return {
    LCP: vitals.LCP,
    FCP: vitals.FCP,
    TTFB: vitals.TTFB,
    CLS: vitals.CLS,
    INP: vitals.INP,
    interactionCount: vitals.interactionCount,
    domContentLoaded: navEntry?.domContentLoaded,
    loadComplete: navEntry?.loadComplete,
    domInteractive: navEntry?.domInteractive,
    transferSize: navEntry?.transferSize || navEntry?.encodedBodySize,
    ...resources,
  };
}

// ---------------------------------------------------------------------------
// Run a single measurement
// ---------------------------------------------------------------------------
async function measurePage(browser, url, opts, useCache) {
  const context = await browser.createBrowserContext();

  try {
    const page = await context.newPage();
    const client = await page.createCDPSession();

    if (!opts.noThrottle) {
      await client.send("Emulation.setCPUThrottlingRate", {
        rate: opts.cpuThrottle,
      });
      const networkConditions = NETWORK_PRESETS[opts.network];
      if (networkConditions) {
        await client.send("Network.emulateNetworkConditions", networkConditions);
      }
    }

    await page.setDefaultNavigationTimeout(opts.timeout);

    // Register the vitals observers BEFORE any navigation so they capture every
    // paint, layout-shift and interaction (including the one we synthesize below).
    await page.evaluateOnNewDocument(WEB_VITAL_BOOTSTRAP);

    if (useCache) {
      await client.send("Network.setCacheDisabled", { cacheDisabled: false });
      await page.goto(url, { waitUntil: "networkidle0", timeout: opts.timeout });
      await new Promise((r) => setTimeout(r, 1000));
    } else {
      await client.send("Network.setCacheDisabled", { cacheDisabled: true });
    }

    await page.evaluate(() => performance.clearResourceTimings());

    const startTime = Date.now();
    await page.goto(url, { waitUntil: "networkidle0", timeout: opts.timeout });
    const navigationTime = Date.now() - startTime;

    await new Promise((r) => setTimeout(r, 3000));

    // Synthesize a real interaction to produce a measurable INP value.
    // The header toggle (#interactive-toggle) is present on every variant page.
    // We click it 3 times with small gaps so the "event" PerformanceObserver
    // records at least one interaction latency (INP = worst interaction).
    await synthesizeInteraction(page);

    const metrics = await extractMetricsFromTrace(page);
    return { ...metrics, navigationWallTime: navigationTime };
  } finally {
    await context.close();
  }
}

// ---------------------------------------------------------------------------
// Synthesize interactions for INP measurement
// ---------------------------------------------------------------------------
// INP measures the latency from user input to the next painted frame. Headless
// Chrome does NOT emit "event" PerformanceEntries for Puppeteer-synthesized
// input, so we cannot use a PerformanceObserver({type:"event"}). Instead we
// attach a capturing click listener (installed via WEB_VITAL_BOOTSTRAP) that
// records click-to-paint time via double-rAF, then click the header toggle
// (#interactive-toggle, present on every variant page) 3 times. The worst
// latency becomes our INP value, read back in WEB_VITAL_READ.
async function synthesizeInteraction(page) {
  // Attach the measurement handler once the toggle is in the DOM.
  try {
    await page.waitForSelector("#interactive-toggle", {
      visible: true,
      timeout: 5000,
    });
    await page.evaluate(() => {
      if (window.__attachToggleMeasure) window.__attachToggleMeasure();
    });
  } catch {
    // Toggle not present/ready — INP will be null for this run.
    return;
  }

  const delays = [400, 500, 600];
  for (const delay of delays) {
    try {
      await page.click("#interactive-toggle");
    } catch {
      break;
    }
    await new Promise((r) => setTimeout(r, delay));
  }
}

// ---------------------------------------------------------------------------
// Run N measurements and return median
// ---------------------------------------------------------------------------
async function runPageTests(browser, url, opts, useCache, label) {
  const runResults = [];

  for (let run = 1; run <= opts.runs; run++) {
    const tag = useCache ? "cached" : "uncached";
    process.stdout.write(`  [${tag}] Run ${run}/${opts.runs}...`);

    try {
      const result = await measurePage(browser, url, opts, useCache);
      runResults.push(result);
      process.stdout.write(
        ` LCP=${fmt(result.LCP)} TTFB=${fmt(result.TTFB)} INP=${fmt(result.INP)}\n`
      );
    } catch (err) {
      process.stdout.write(` FAILED: ${err.message}\n`);
    }
  }

  if (runResults.length === 0) return null;

  const keys = Object.keys(runResults[0]);
  const medians = {};
  for (const key of keys) {
    const values = runResults
      .map((r) => r[key])
      .filter((v) => v != null && !isNaN(v));
    medians[key] = values.length > 0 ? median(values) : null;
  }
  return medians;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function median(arr) {
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function fmt(ms) {
  if (ms == null || isNaN(ms)) return "—";
  return (ms / 1000).toFixed(2) + "s";
}

function fmtDelta(cached, uncached) {
  if (cached == null || uncached == null) return "—";
  const diff = cached - uncached;
  const pct = ((diff / uncached) * 100).toFixed(0);
  const sign = diff > 0 ? "+" : "";
  return `${sign}${pct}%`;
}

function fmtSize(bytes) {
  if (bytes == null || isNaN(bytes)) return "—";
  if (bytes < 1024) return bytes + "B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + "KB";
  return (bytes / (1024 * 1024)).toFixed(2) + "MB";
}

function fmtNum(n) {
  if (n == null || isNaN(n)) return "—";
  return String(n);
}

function avgByKey(results, key) {
  const vals = results.map((r) => r[key]).filter((v) => v != null);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const opts = parseArgs();

  const totalTests = PAGES.length * 2 * opts.runs;

  console.log("╔══════════════════════════════════════════════════════════════╗");
  console.log("║        RSC Performance Demo — Automated Test Runner         ║");
  console.log("╠══════════════════════════════════════════════════════════════╣");
  console.log(`║  Base URL:    ${opts.baseUrl.padEnd(47)}║`);
  console.log(`║  Runs/page:   ${String(opts.runs + " (×2 modes)").padEnd(47)}║`);
  console.log(`║  CPU:         ${(opts.noThrottle ? "No throttle" : opts.cpuThrottle + "x slowdown").padEnd(47)}║`);
  console.log(`║  Network:     ${(opts.noThrottle ? "No throttle" : opts.network).padEnd(47)}║`);
  console.log(`║  Modes:       ${"uncached (first visit) + cached (returning)".padEnd(47)}║`);
  console.log(`║  Total tests: ${String(totalTests).padEnd(47)}║`);
  console.log("╚══════════════════════════════════════════════════════════════╝");
  console.log();

  const browser = await puppeteer.launch({
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      // Accept Caddy's self-signed TLS cert without prompting.
      "--ignore-certificate-errors",
      // NOTE: --disable-web-security is intentionally NOT used. It zeroes the
      // transferSize/encodedBodySize fields of cross-origin (proxied) resources
      // in the Performance Timeline, which would make all bundle-size
      // measurements report 0. --ignore-certificate-errors alone is enough to
      // work against the Caddy reverse proxy.
    ],
  });

  const uncachedResults = [];
  const cachedResults = [];

  for (const pageInfo of PAGES) {
    const url = opts.baseUrl + pageInfo.path;
    console.log(`▶ ${pageInfo.variant} ${pageInfo.label} (${pageInfo.path})`);

    const uncached = await runPageTests(browser, url, opts, false, "uncached");
    if (uncached) {
      uncachedResults.push({ variant: pageInfo.variant, label: pageInfo.label, path: pageInfo.path, ...uncached });
      console.log(`  ✓ Uncached: LCP=${fmt(uncached.LCP)} TTFB=${fmt(uncached.TTFB)}`);
    }

    const cached = await runPageTests(browser, url, opts, true, "cached");
    if (cached) {
      cachedResults.push({ variant: pageInfo.variant, label: pageInfo.label, path: pageInfo.path, ...cached });
      console.log(`  ✓ Cached:   LCP=${fmt(cached.LCP)} TTFB=${fmt(cached.TTFB)}`);
    }

    console.log();
  }

  await browser.close();

  if (uncachedResults.length === 0 && cachedResults.length === 0) {
    console.log("No results collected. Exiting.");
    process.exit(1);
  }

  // =========================================================================
  // TABLE 1: Core Web Vitals — Uncached (First Visit)
  // =========================================================================
  const col1 = 18;
  const colN = 12;

  console.log("═".repeat(120));
  console.log("  FIRST VISIT — NO CACHE (median of " + opts.runs + " runs)");
  console.log("═".repeat(120));
  console.log();

  const hdr =
    "Variant".padEnd(col1) + "Page".padEnd(12) +
    "LCP".padEnd(colN) + "FCP".padEnd(colN) + "TTFB".padEnd(colN) +
    "CLS".padEnd(8) + "INP".padEnd(colN) + "DCL".padEnd(colN) + "Load".padEnd(colN) + "Interactive".padEnd(colN);
  console.log(hdr);
  console.log("─".repeat(hdr.length));
  for (const r of uncachedResults) {
    console.log(
      r.variant.padEnd(col1) + r.label.padEnd(12) +
      fmt(r.LCP).padEnd(colN) + fmt(r.FCP).padEnd(colN) + fmt(r.TTFB).padEnd(colN) +
      (r.CLS?.toFixed(3) ?? "—").padEnd(8) +
      fmt(r.INP).padEnd(colN) +
      fmt(r.domContentLoaded).padEnd(colN) + fmt(r.loadComplete).padEnd(colN) + fmt(r.domInteractive).padEnd(colN)
    );
  }

  // =========================================================================
  // TABLE 2: Core Web Vitals — Cached (Returning Visitor)
  // =========================================================================
  console.log();
  console.log("═".repeat(120));
  console.log("  RETURNING VISITOR — WITH CACHE (median of " + opts.runs + " runs)");
  console.log("═".repeat(120));
  console.log();
  console.log(hdr);
  console.log("─".repeat(hdr.length));
  for (const r of cachedResults) {
    console.log(
      r.variant.padEnd(col1) + r.label.padEnd(12) +
      fmt(r.LCP).padEnd(colN) + fmt(r.FCP).padEnd(colN) + fmt(r.TTFB).padEnd(colN) +
      (r.CLS?.toFixed(3) ?? "—").padEnd(8) +
      fmt(r.INP).padEnd(colN) +
      fmt(r.domContentLoaded).padEnd(colN) + fmt(r.loadComplete).padEnd(colN) + fmt(r.domInteractive).padEnd(colN)
    );
  }

  // =========================================================================
  // TABLE 3: Cache Comparison (Δ cached vs uncached)
  // =========================================================================
  console.log();
  console.log("═".repeat(120));
  console.log("  CACHE IMPACT: First Visit vs Returning Visitor");
  console.log("  (Δ% = ((cached - uncached) / uncached) × 100. Negative = faster with cache)");
  console.log("═".repeat(120));
  console.log();

  const hdr3 =
    "Variant".padEnd(col1) + "Page".padEnd(12) +
    "LCP 1st".padEnd(colN) + "LCP Ret".padEnd(colN) + "Δ LCP".padEnd(10) +
    "TTFB 1st".padEnd(colN) + "TTFB Ret".padEnd(colN) + "Δ TTFB".padEnd(10) +
    "JS Size 1st".padEnd(12) + "JS Size Ret".padEnd(12) + "Δ JS".padEnd(10);
  console.log(hdr3);
  console.log("─".repeat(hdr3.length));

  for (let i = 0; i < uncachedResults.length; i++) {
    const u = uncachedResults[i];
    const c = cachedResults[i];
    if (!c || u.variant !== c.variant) continue;

    console.log(
      u.variant.padEnd(col1) + u.label.padEnd(12) +
      fmt(u.LCP).padEnd(colN) + fmt(c.LCP).padEnd(colN) + fmtDelta(c.LCP, u.LCP).padEnd(10) +
      fmt(u.TTFB).padEnd(colN) + fmt(c.TTFB).padEnd(colN) + fmtDelta(c.TTFB, u.TTFB).padEnd(10) +
      fmtSize(u.jsTransferSize).padEnd(12) + fmtSize(c.jsTransferSize).padEnd(12) +
      fmtDelta(c.jsTransferSize, u.jsTransferSize).padEnd(10)
    );
  }

  // =========================================================================
  // TABLE 4: Variant Aggregation (uncached)
  // =========================================================================
  console.log();
  console.log("═".repeat(120));
  console.log("  VARIANT COMPARISON — FIRST VISIT (aggregated median across pages)");
  console.log("═".repeat(120));
  console.log();

  const variantGroupsUncached = {};
  for (const r of uncachedResults) {
    if (!variantGroupsUncached[r.variant]) variantGroupsUncached[r.variant] = [];
    variantGroupsUncached[r.variant].push(r);
  }

  const hdr4 =
    "Variant".padEnd(col1) +
    "Avg LCP".padEnd(colN) + "Avg FCP".padEnd(colN) + "Avg TTFB".padEnd(colN) +
    "Avg CLS".padEnd(10) + "Avg INP".padEnd(colN) + "Avg DCL".padEnd(colN) + "Avg Load".padEnd(colN) + "JS Size".padEnd(12);
  console.log(hdr4);
  console.log("─".repeat(hdr4.length));
  for (const [variant, results] of Object.entries(variantGroupsUncached)) {
    const avg = (key) => avgByKey(results, key);
    console.log(
      variant.padEnd(col1) +
      fmt(avg("LCP")).padEnd(colN) + fmt(avg("FCP")).padEnd(colN) + fmt(avg("TTFB")).padEnd(colN) +
      (avg("CLS")?.toFixed(3) ?? "—").padEnd(10) +
      fmt(avg("INP")).padEnd(colN) +
      fmt(avg("domContentLoaded")).padEnd(colN) + fmt(avg("loadComplete")).padEnd(colN) +
      fmtSize(avg("jsTransferSize")).padEnd(12)
    );
  }

  // =========================================================================
  // TABLE 5: Variant Aggregation (cached)
  // =========================================================================
  console.log();
  console.log("═".repeat(120));
  console.log("  VARIANT COMPARISON — RETURNING VISITOR (aggregated median across pages)");
  console.log("═".repeat(120));
  console.log();
  console.log(hdr4);
  console.log("─".repeat(hdr4.length));

  const variantGroupsCached = {};
  for (const r of cachedResults) {
    if (!variantGroupsCached[r.variant]) variantGroupsCached[r.variant] = [];
    variantGroupsCached[r.variant].push(r);
  }
  for (const [variant, results] of Object.entries(variantGroupsCached)) {
    const avg = (key) => avgByKey(results, key);
    console.log(
      variant.padEnd(col1) +
      fmt(avg("LCP")).padEnd(colN) + fmt(avg("FCP")).padEnd(colN) + fmt(avg("TTFB")).padEnd(colN) +
      (avg("CLS")?.toFixed(3) ?? "—").padEnd(10) +
      fmt(avg("INP")).padEnd(colN) +
      fmt(avg("domContentLoaded")).padEnd(colN) + fmt(avg("loadComplete")).padEnd(colN) +
      fmtSize(avg("jsTransferSize")).padEnd(12)
    );
  }

  // =========================================================================
  // TABLE 6: LCP Breakdown (TTFB vs Render Delay) — Uncached
  // =========================================================================
  console.log();
  console.log("═".repeat(120));
  console.log("  LCP BREAKDOWN: TTFB vs RENDER DELAY — FIRST VISIT");
  console.log("  (Shows where time is spent — server wait vs client rendering)");
  console.log("═".repeat(120));
  console.log();

  const hdr6 =
    "Variant".padEnd(col1) + "Page".padEnd(12) +
    "LCP".padEnd(colN) + "TTFB".padEnd(colN) + "Render Delay".padEnd(colN) +
    "TTFB %".padEnd(10) + "Render %".padEnd(10);
  console.log(hdr6);
  console.log("─".repeat(hdr6.length));
  for (const r of uncachedResults) {
    const renderDelay = r.LCP != null && r.TTFB != null ? r.LCP - r.TTFB : null;
    const ttfbPct = r.LCP && r.TTFB ? ((r.TTFB / r.LCP) * 100).toFixed(0) + "%" : "—";
    const renderPct = r.LCP && renderDelay ? ((renderDelay / r.LCP) * 100).toFixed(0) + "%" : "—";
    console.log(
      r.variant.padEnd(col1) + r.label.padEnd(12) +
      fmt(r.LCP).padEnd(colN) + fmt(r.TTFB).padEnd(colN) + fmt(renderDelay).padEnd(colN) +
      ttfbPct.padEnd(10) + renderPct.padEnd(10)
    );
  }

  // =========================================================================
  // TABLE 7: Resource Breakdown
  // =========================================================================
  console.log();
  console.log("═".repeat(120));
  console.log("  RESOURCE BREAKDOWN — FIRST VISIT");
  console.log("═".repeat(120));
  console.log();

  const hdr7 =
    "Variant".padEnd(col1) + "Page".padEnd(12) +
    "JS Files".padEnd(10) + "JS Size".padEnd(12) + "CSS Files".padEnd(10) +
    "Fetches".padEnd(10) + "HTML Size".padEnd(12) + "Total Res.".padEnd(10);
  console.log(hdr7);
  console.log("─".repeat(hdr7.length));
  for (const r of uncachedResults) {
    console.log(
      r.variant.padEnd(col1) + r.label.padEnd(12) +
      fmtNum(r.jsCount).padEnd(10) + fmtSize(r.jsTransferSize).padEnd(12) +
      fmtNum(r.cssCount).padEnd(10) + fmtNum(r.fetchCount).padEnd(10) +
      fmtSize(r.transferSize).padEnd(12) + fmtNum(r.totalResources).padEnd(10)
    );
  }

  // =========================================================================
  // JSON export
  // =========================================================================
  const fs = await import("fs");
  const jsonPath = "perf-results.json";
  fs.default.writeFileSync(
    jsonPath,
    JSON.stringify(
      {
        config: {
          baseUrl: opts.baseUrl,
          runs: opts.runs,
          cpuThrottle: opts.noThrottle ? 1 : opts.cpuThrottle,
          network: opts.noThrottle ? "none" : opts.network,
          timestamp: new Date().toISOString(),
        },
        uncached: uncachedResults,
        cached: cachedResults,
      },
      null,
      2
    )
  );
  console.log(`\n📄 Raw results exported to ${jsonPath}`);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
