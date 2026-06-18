/**
 * Data fetching helper for ISR (Incremental Static Regeneration) variants.
 *
 * Why this exists: true ISR requires the page to be prerendered at build time.
 * But the API routes live in the same Next.js app and are not reachable during
 * `next build` (no server is running), so a bare `fetch("http://localhost:3000/api/...")`
 * throws ECONNREFUSED and the build fails. The original code worked around this
 * with `export const dynamic = "force-dynamic"`, which makes the build pass but
 * defeats ISR entirely — the page is rendered on demand every request and never
 * prerendered (showing as ƒ Dynamic, not ○ Static).
 *
 * This helper resolves the conflict honestly:
 *   - At build time (no server): falls back to the local data module so the page
 *     prerenders successfully into static HTML.
 *   - At runtime (server up): fetches from the API with `revalidate`, so the page
 *     regenerates with fresh data every ISR_REVALIDATE_SECONDS.
 *
 * The simulated latency (setTimeout in the API routes) still applies at runtime,
 * preserving a fair comparison with the other variants.
 */
async function safeFetch<T>(url: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } catch {
    // Build-time (server unavailable) or transient runtime error: serve static data.
    return fallback;
  }
}

export { safeFetch };
