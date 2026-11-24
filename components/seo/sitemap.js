// Shared sitemap generation logic for the Pages Router.
//
// Routes served from this module:
//   /sitemap.xml                        (pages/sitemap.xml.js)                     -> sitemap INDEX
//   /sitemap-static.xml                 (pages/sitemap-static.xml.js)              -> static indexable pages
//   /sitemap-questions/{locale}/{n}.xml (pages/sitemap-questions/[locale]/[chunk].xml.js)
//
// Evidence-based design (verified against https://api.t.parsaqa.com):
// - Question list API: GET {API}/api/user/question?lang={L}&page={N}&size=5000
//   Public (no auth). Response: { status, data: { total_count, result: [ { id, created_at, ... } ] } }.
//   Verified totals: fa=281,674  en=8,223  ar=69,308  fr=0.
// - `lang` is a content filter: each locale returns its OWN id set (a question
//   only appears in locales where it actually has content). Therefore a
//   /{locale}/question_answer/{id} URL is only emitted for ids returned by that
//   locale's list — no fabricated translations.
// - "fr" has 0 questions and no real French site content, so it is excluded
//   from the sitemap entirely.
// - The API exposes `created_at` only (no reliable updated timestamp), so
//   <lastmod> is intentionally omitted rather than invented.
// - Google limits a sitemap file to 50,000 URLs, so large locales are split
//   into numbered chunks referenced from the sitemap index.
// - Chunk counts are computed from the DEDUPLICATED id list (the same data
//   the chunk routes serve), never from the API's total_count — live
//   pagination overlap means total_count can exceed the unique ids actually
//   retrievable. Therefore the index never advertises an empty chunk, and
//   every advertised chunk URL returns at least one <url>.
// - On backend failure: the index still returns 200 with at least the static
//   sitemap; a failing locale is omitted from the index; a failing chunk
//   returns HTTP 500 (crawlers retry). Never partial or fabricated XML.

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/+$/, "");
const SITE_ORIGIN = "https://parsaqa.com";

// Locales that actually have content. "fa" is the default (unprefixed) locale.
export const LOCALES = ["fa", "en", "ar"];
export const DEFAULT_LOCALE = "fa";

const MAX_URLS_PER_SITEMAP = 50000; // Google limit per sitemap file
// Page size for the question API. Verified live: `size` is honored up to at
// least 10000, but at 10000 each page is ~21 MB and 10-wide concurrency
// saturated the backend connection pool into 60s timeouts. At 5000
// (~10.5 MB/page, measured 15s avg/25s max at concurrency 5) the full cold
// fetch completes reliably: fa=57, en=2, ar=14 pages -> 73 requests total
// (vs ~360 at size 1000), which also cuts pagination-overlap id loss.
const PAGE_SIZE = 5000;
const MAX_PAGES_PER_LOCALE = 400; // safety cap (~2M questions) to bound runtime
const FETCH_CONCURRENCY = 5; // parallel page fetches (measured: 5-wide × ~10MB pages completes reliably; 10-wide × larger pages time out)
const BATCH_PAUSE_MS = 150; // small pause between batches to stay under the rate limit
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

// Static, public, indexable pages (must match docs/SEO-PHASE-1-REPORT.md).
// "fr" is not listed: the site has no real French content for these pages.
export const STATIC_PAGES = [
  { path: "/", locales: ["fa", "en", "ar"] },
  { path: "/aboutus", locales: ["fa", "en", "ar"] },
  { path: "/questions_filter", locales: ["fa", "en", "ar"] },
  { path: "/source_reference", locales: ["fa", "en", "ar"] },
];

// ---------------------------------------------------------------------------
// XML helpers
// ---------------------------------------------------------------------------

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

// Locale prefix for a URL path. The default locale is unprefixed.
function localeUrl(locale, path) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return `${SITE_ORIGIN}${cleanPath}`;
  return `${SITE_ORIGIN}/${locale}${cleanPath}`;
}

function urlsetXml(urls) {
  const rows = urls
    .map((u) => {
      const lastmod = u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : "";
      return `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${lastmod}\n  </url>`;
    })
    .join("\n");
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `${rows}\n` +
    "</urlset>"
  );
}

function sitemapIndexXml(sitemaps) {
  const rows = sitemaps
    .map((s) => `  <sitemap>\n    <loc>${escapeXml(s)}</loc>\n  </sitemap>`)
    .join("\n");
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `${rows}\n` +
    "</sitemapindex>"
  );
}

// ---------------------------------------------------------------------------
// Caching (in-memory TTL + in-flight dedupe, single-process standalone server)
// ---------------------------------------------------------------------------

const idCache = new Map(); // locale -> { at, ids }
const pendingFetch = new Map(); // locale -> Promise (dedupes concurrent fetches)

function cacheGetIds(locale) {
  const hit = idCache.get(locale);
  if (!hit) return null;
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    idCache.delete(locale);
    return null;
  }
  return hit.ids;
}
function cacheSetIds(locale, ids) {
  idCache.set(locale, { at: Date.now(), ids });
}

// ---------------------------------------------------------------------------
// API fetching
// ---------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The backend can return HTTP 429 under load and occasionally serves a
// truncated/error body. Retry with backoff, honoring a Retry-After header
// when present. Non-retryable errors (4xx except 429/408) throw after
// maxRetries attempts; transient failures (network, timeout, 5xx, HTTP 429,
// or a malformed payload) are retried because a single flaky page must not
// kill the locale's whole id fetch.
const MAX_RETRIES = 4;
const BASE_BACKOFF_MS = 2000;

// Fetch one page of question ids for a locale. Returns { ids, total } or
// throws after the retry budget is exhausted. opts.timeoutMs / opts.maxRetries
// let callers trade latency for resilience.
async function fetchQuestionPage(locale, page, opts = {}) {
  // Each page is a multi-megabyte JSON payload (measured ~10 MB at the tuned
  // PAGE_SIZE), so the default per-request timeout is generous; callers can
  // still pass a shorter timeoutMs/maxRetries.
  const timeoutMs = opts.timeoutMs || 60000;
  const maxRetries = opts.maxRetries === undefined ? MAX_RETRIES : opts.maxRetries;
  const url =
    `${API_BASE}/api/user/question?lang=${encodeURIComponent(locale)}` +
    `&page=${page}&size=${PAGE_SIZE}`;

  let lastErr;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) {
      await sleep(BASE_BACKOFF_MS * 2 ** (attempt - 1)); // 2s, 4s, 8s, 16s
    }
    let res;
    try {
      res = await fetch(url, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (netErr) {
      lastErr = netErr; // network/timeout: retry
      continue;
    }

    if (res.status === 429) {
      const retryAfter = Number(res.headers.get("retry-after"));
      const waitMs = Number.isFinite(retryAfter) && retryAfter > 0
        ? retryAfter * 1000
        : BASE_BACKOFF_MS * 2 ** attempt;
      lastErr = new Error(`question API HTTP 429 (${locale} p${page})`);
      await sleep(waitMs);
      continue;
    }
    if (res.status >= 400 && res.status < 500 && res.status !== 408) {
      // Other client errors are not retryable.
      throw new Error(`question API HTTP ${res.status} (${locale} p${page})`);
    }
    if (res.status >= 500) {
      lastErr = new Error(`question API HTTP ${res.status} (${locale} p${page})`);
      continue; // retry server errors
    }

    try {
      const json = await res.json();
      if (!json || json.status !== true || !json.data || !Array.isArray(json.data.result)) {
        throw new Error(`question API bad payload (${locale} p${page})`);
      }
      const total = Number(json.data.total_count) || 0;
      const ids = json.data.result
        .map((q) => (q && Number.isInteger(q.id) ? q.id : null))
        .filter((id) => id !== null && id > 0);
      return { ids, total };
    } catch (payloadErr) {
      // Truncated body / proxy error page / shape change: retry, it may be
      // transient. Persistently bad responses exhaust the budget and throw.
      lastErr = payloadErr;
      continue;
    }
  }
  throw lastErr || new Error(`question API failed (${locale} p${page})`);
}

// Fetch a set of pages in concurrent batches of FETCH_CONCURRENCY, with a
// short pause between batches to respect the backend's rate limit.
async function fetchPagesConcurrently(locale, pages) {
  const allIds = [];
  for (let i = 0; i < pages.length; i += FETCH_CONCURRENCY) {
    const batch = pages.slice(i, i + FETCH_CONCURRENCY);
    const results = await Promise.all(batch.map((p) => fetchQuestionPage(locale, p)));
    for (const r of results) allIds.push(...r.ids);
    if (i + FETCH_CONCURRENCY < pages.length) await sleep(BATCH_PAUSE_MS);
  }
  return allIds;
}

// Fetch ALL question ids for a locale (paginated, cached, deduped in-flight).
async function fetchAllQuestionIds(locale) {
  const cached = cacheGetIds(locale);
  if (cached) return cached;

  if (pendingFetch.has(locale)) return pendingFetch.get(locale);

  const promise = (async () => {
    try {
      const first = await fetchQuestionPage(locale, 1);
      const total = first.total;
      if (total <= 0 || first.ids.length === 0) {
        cacheSetIds(locale, []);
        return [];
      }
      const pageCount = Math.min(
        Math.ceil(total / PAGE_SIZE),
        MAX_PAGES_PER_LOCALE,
      );
      const rest = [];
      for (let p = 2; p <= pageCount; p++) rest.push(p);
      const restIds = rest.length > 0 ? await fetchPagesConcurrently(locale, rest) : [];
      const ids = Array.from(new Set([...first.ids, ...restIds]));
      cacheSetIds(locale, ids);
      return ids;
    } finally {
      pendingFetch.delete(locale);
    }
  })();

  pendingFetch.set(locale, promise);
  return promise;
}

// ---------------------------------------------------------------------------
// Builders
// ---------------------------------------------------------------------------

export function buildStaticSitemapXml() {
  const urls = [];
  for (const page of STATIC_PAGES) {
    for (const locale of page.locales) {
      urls.push({ loc: localeUrl(locale, page.path) });
    }
  }
  return urlsetXml(urls);
}

function chunkCountForLocale(ids) {
  return Math.max(1, Math.ceil(ids.length / MAX_URLS_PER_SITEMAP));
}

// Sitemap INDEX. Advertises the static sitemap plus one chunk sitemap per
// locale per 50,000 deduplicated question ids.
//
// Chunk counts are computed from the SAME deduplicated id list the chunk
// routes serve (fetchAllQuestionIds, cached for the TTL with in-flight
// dedupe), so every advertised chunk contains at least one URL and no empty
// chunk is ever advertised. Locales are fetched ONE AT A TIME (not in
// parallel): the question API throttles under concurrent load, and a
// 5-wide single-locale scan is the measured-reliable operating point. The
// first cache-cold request pages through the question API once per locale
// (fa ~57 pages, en 2, ar 14) and then caches every list; the chunk routes
// reuse that cache, so the backend is never fetched twice for the same
// locale within the TTL. A failing locale is omitted; the static sitemap is
// always present.
export async function buildSitemapIndexXml() {
  const sitemaps = [`${SITE_ORIGIN}/sitemap-static.xml`];

  for (const locale of LOCALES) {
    try {
      const ids = await fetchAllQuestionIds(locale);
      if (ids.length === 0) continue; // e.g. "fr"
      const chunks = chunkCountForLocale(ids);
      for (let n = 1; n <= chunks; n++) {
        sitemaps.push(`${SITE_ORIGIN}/sitemap-questions/${locale}/${n}.xml`);
      }
    } catch (err) {
      // Backend failure: omit this locale's question sitemaps. The static
      // sitemap remains, and crawlers will retry later.
      console.error(`[sitemap] index: skipping ${locale}:`, err.message);
    }
  }

  return sitemapIndexXml(Array.from(new Set(sitemaps)));
}

// One numbered chunk (<=50k URLs) of a locale's question sitemaps.
// Thrown errors carry a `status` for the HTTP layer (404 = unknown locale,
// invalid chunk, or a chunk beyond the data; 500 = backend failure). The
// index only advertises chunks that contain at least one URL, so a chunk
// beyond the data (or an empty locale) is a genuine 404 — never an empty
// sitemap file.
export async function buildQuestionChunkXml(locale, chunk) {
  if (!LOCALES.includes(locale)) {
    const err = new Error(`unknown locale "${locale}"`);
    err.status = 404;
    throw err;
  }
  const ids = await fetchAllQuestionIds(locale);
  if (chunk < 1) {
    const err = new Error(`chunk ${chunk} invalid for ${locale}`);
    err.status = 404;
    throw err;
  }
  if (ids.length === 0 || chunk > chunkCountForLocale(ids)) {
    const err = new Error(`chunk ${chunk} out of range for ${locale}`);
    err.status = 404;
    throw err;
  }
  const start = (chunk - 1) * MAX_URLS_PER_SITEMAP;
  const slice = ids.slice(start, start + MAX_URLS_PER_SITEMAP);
  const urls = slice.map((id) => ({
    loc: localeUrl(locale, `/question_answer/${id}`),
  }));
  return { xml: urlsetXml(urls), count: urls.length };
}
