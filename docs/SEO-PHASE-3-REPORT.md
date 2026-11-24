# Phase 3 Report — Robots.txt & Sitemap (final fixes applied)

**Date:** 2026-11-24 (final fixes and re-validation)
**Branch:** `develop`
**Scope:** Deliver `/robots.txt` and a dynamic `/sitemap.xml` (sitemap-index pattern) for the Pages Router, standalone production deployment. Plus the final-fix pass: sitemap-index chunk counts are now computed from the **deduplicated question-id list** (same data the chunk routes serve), so no empty sitemap chunk is ever advertised or generated. No SSR, no metadata (canonical/hreflang/OG/JSON-LD), no backend changes, no new dependencies.

---

## 0. Requested Fix Given / Result — each issue explicitly

| # | Requested fix | Status | Evidence (fresh cold-cache run on the standalone server, 2026-11-24) |
|---|---|---|---|
| 1 | **Sitemap index must advertise only chunks that actually contain URLs** — never derive chunk counts from the API `total_count` when actual deduplicated IDs are fewer. | ✅ **FIXED** | `buildSitemapIndexXml` counts chunks from the same **deduplicated id list** the chunk routes serve (`fetchAllQuestionIds`, 1 h cache + in-flight dedupe). Cold `/sitemap.xml` advertises exactly **7** entries: static + **fa×4, en×1, ar×1** — matching real deduped counts (fa 178,983 → 4 chunks; the old `total_count`-based count would have advertised fa×6, ar×2, en×1 and the empty ar×2/fa×5-6). Every advertised chunk returns ≥ 1 URL (§6). |
| 2 | **Never return HTTP 200 with an empty sitemap** for an advertised or out-of-range chunk — return **HTTP 404** for chunks that contain no URLs. | ✅ **FIXED** | `buildQuestionChunkXml` throws `{ status: 404 }` for out-of-range/empty chunks; `[chunk].xml.js` maps it to HTTP 404 (body is an empty `<urlset>` that search engines ignore — the status is 404, never a 200 empty sitemap). Cold run: `fa/5` (after last advertised 4), `en/2`, `ar/2` → **404**; `fa/0` → **404** (§6, "Out-of-range chunks"). |
| 3 | **Directly validate Persian question sitemap chunks** — first chunk, last advertised chunk, valid XML, unique URLs, correct unprefixed Persian URLs, ≤ 50,000 URLs. | ✅ **FIXED / VALIDATED** | First `/sitemap-questions/fa/1.xml`: HTTP 200, valid `<urlset>`, **50,000** unique URLs. Last advertised `/sitemap-questions/fa/4.xml`: HTTP 200, valid, **28,983** URLs. All chunks ≤ 50,000; **0 bad prefixes** — every URL is `https://parsaqa.com/question_answer/{id}` (fa default locale, unprefixed). Sample `/question_answer/197637` resolves HTTP 200 (§6, "Persian sitemap"). |
| 4 | **Verify every sitemap referenced by `/sitemap.xml` returns HTTP 200 and contains ≥ 1 URL.** | ✅ **FIXED / VALIDATED** | All **7** advertised sitemaps (static + 6 question chunks) fetched: every one HTTP 200, valid XML, ≥ 1 `<url>`, unique, ≤ 50,000 (§6, "Every sitemap referenced by /sitemap.xml"). |

All fixes verified from a **fresh process with an empty cache** (cold start): the first index request pages the question API once per locale (~73 requests) and caches the deduplicated lists; every chunk route then reuses that same cache, so the backend is never fetched twice for the same locale within the TTL.

---

## 1. Files Created / Modified

| File | Status | Purpose |
|---|---|---|
| `public/robots.txt` | Created (unchanged this pass) | Crawl guidance + sitemap pointer — no real issue found, left as-is |
| `pages/sitemap.xml.js` | Created (unchanged this pass) | Sitemap **index** at `/sitemap.xml` (Pages Router `getServerSideProps`, direct XML) |
| `pages/sitemap-static.xml.js` | Created (unchanged this pass) | Static public pages at `/sitemap-static.xml` (local build, no backend call) |
| `pages/sitemap-questions/[locale]/[chunk].xml.js` | Created (unchanged this pass) | Question chunks at `/sitemap-questions/{locale}/{n}.xml` |
| `components/seo/sitemap.js` | **Modified (final-fix pass)** | `buildSitemapIndexXml` now uses `fetchAllQuestionIds` (deduped, cached); `buildQuestionChunkXml` out-of-range → HTTP 404 instead of an empty urlset; fetch constants tuned (see §3/§4) |
| `components/seo/routePolicy.js`, `pages/_app.js` | Pre-existing (Phases 1–2) | Indexing policy / noindex — **untouched**, regression-checked |
| `docs/SEO-PHASE-3-REPORT.md` | Updated | This report (corrected for the final-fix results) |

No dependencies added. All pre-existing uncommitted deletions/modifications (30 tracked deletions incl. `pages/[locale]/index.js`, `_app.js` edit, untracked `components/seo/`, `docs/`) preserved exactly as found.

---

## 2. robots.txt

`public/robots.txt` (served as a static file → `text/plain; charset=UTF-8` at `/robots.txt`):

```
User-agent: *
Allow: /

Sitemap: https://parsaqa.com/sitemap.xml
```

- `Allow: /` extends crawling to **everything**, including pages carrying `noindex` meta (login, profile, admin, …). Search engines are deliberately **not** blocked from crawling them — they receive `noindex` from the `<meta>` tags (Phase 1 policy), never from robots.txt.
- No `Disallow` rules → robots.txt is not used as an access-control mechanism.
- `Sitemap:` points at the index.

---

## 3. Sitemap Implementation (after final fixes)

Pages Router `getServerSideProps` endpoints that write the response directly (`res.end(xml)`) with `Content-Type: application/xml; charset=utf-8` and `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`. Route structure:

```
/sitemap.xml                     -> sitemapindex
  /sitemap-static.xml            -> static public pages
  /sitemap-questions/fa/{1..4}.xml   (live-verified counts, see §6)
  /sitemap-questions/en/1.xml
  /sitemap-questions/ar/1.xml
```

**Chunk-count consistency (the fix).** The index and the chunk routes now both count chunks from the **same deduplicated id list** (`fetchAllQuestionIds`, cached 1 h with in-flight dedupe) — never from the API `total_count`. `total_count` counts overlapping/duplicated rows across pages, so it can exceed the unique ids actually retrievable (live pagination overlap). Consequences:

- The index advertises **only chunks that contain at least one URL** (e.g. fa now = 4 chunks, not the 6 that `total_count` 281,674 would imply).
- An out-of-range chunk (`fa/5`, `en/2`, `ar/2`, any `0`, unknown locale) returns **HTTP 404 — never an empty sitemap file**. (The old behavior was a valid-but-empty `<urlset>` with HTTP 200.)
- Every advertised sitemap URL returns a valid sitemap containing ≥ 1 `<url>`.
- The 50,000-URL-per-file limit is respected via `chunkCountForLocale(ids)` + slicing.

**Fetch tuning (measured against the live backend).** Exact chunk counts require the full deduped id list, so the cold index scans the question API once per locale. Tuned constants:
- `PAGE_SIZE = 5000` (from 1000): fa=57, en=2, ar=14 pages → **73 requests** for all locales instead of ~360. Verified live that `size` is honored up to 10000 (~21 MB/payload), but at 10000 × 10-wide the backend saturated into timeouts, while 5000 × 5-wide measured ~15 s avg / 25 s max per page with zero errors.
- `FETCH_CONCURRENCY = 5` (from 10): the reliable operating point measured for ~10 MB payloads.
- Per-request timeout 60 s (multi-MB payloads).
- **Retry on malformed/truncated payloads** (in addition to network/timeout/429/5xx): a transient bad response mid-scan used to kill the whole locale; now it retries with exponential backoff.
- **Locales fetched sequentially** by the index (5-wide within one locale only), matching the clean single-locale measurements instead of tripling concurrent load.

**Error handling / XML safety:**
- `escapeXml()` escapes `& < > " '` before every `<loc>`/`<lastmod>`.
- Backend failure: the **index** still returns HTTP 200 with at least the static sitemap (failing locales are omitted, never fabricated); a failing chunk returns HTTP 500 (crawlers retry) — never partial or malformed XML.
- No query-string URLs anywhere; no duplicates.

**Static pages** (fa default, unprefixed; en/ar prefixed — fr omitted, see §5):

```
/                       /en/                     /ar/
/aboutus                /en/aboutus              /ar/aboutus
/questions_filter       /en/questions_filter     /ar/questions_filter
/source_reference       /en/source_reference     /ar/source_reference
```

---

## 4. API Endpoint Used

No new/undocumented endpoint. Reuses the existing public question list API:

```
GET https://api.t.parsaqa.com/api/user/question?lang={L}&page={N}&size=5000
→ { "status": true, "data": { "total_count": <int>, "result": [ { "id": <int>, ... } ] } }
```

Verified live: **fa = 281,674 · en = 8,223 · ar = 69,308 · fr = 0**; `size` honored up to 10000/page; no auth required; HTTP 200. `lang` is a content filter — each locale returns its own id set, so `/{locale}/question_answer/{id}` URLs exist only for ids that locale returns (no fabricated translations).

---

## 5. Localized URL Handling

- Default locale `fa` → **unprefixed** (`https://parsaqa.com/…`); `en`/`ar` → prefixed (`/en/…`, `/ar/…`).
- `fr` excluded entirely (0 questions, no real French content); `/fr/…` *routes* still work and were regression-checked, but no fr URLs are emitted.
- Question URLs emitted only for ids each locale's API returns. `lastmod` omitted (API exposes only `created_at`, no reliable modification date).

---

## 6. Build and Validation Results (final-fix pass)

**Build:** `npm run build` (Next 15.2.0) → `✓ Compiled successfully`, 145/145 static pages; `ƒ /sitemap.xml`, `ƒ /sitemap-static.xml`, `ƒ /sitemap-questions/[locale]/[chunk].xml` in the route table.

**Server:** Dockerfile-mirrored runner — `.next/standalone` + `public/` + `.next/static` copied in, `NODE_ENV=production node server.js`. Validated in two modes: **(a)** warm-cache semantic sweep, and **(b)** a true cold start (fresh process → first index request primed everything → every advertised chunk re-verified).

### robots.txt
| Check | Result |
|---|---|
| `/robots.txt` HTTP 200, `text/plain; charset=UTF-8` | ✅ |
| `User-agent: *` / `Allow: /` / `Sitemap:` line | ✅ |
| No `Disallow` (noindex pages stay crawlable) | ✅ |

### sitemap.xml (index)
| Check | Result |
|---|---|
| Valid `<sitemapindex>`; Cold start (fresh process) | ✅ (**6m08s** first scan, see Limitations, §7) |
| Entries (warm cache, ~0.02 s) | ✅ **7** — static + fa×4 + en×1 + ar×1, unique, `https://parsaqa.com` only |
| No `fr`; no empty chunks advertised | ✅ (fa from deduped 178,983 → 4 chunks, not the 6 `total_count` would imply) |

### Persian sitemap (directly validated this pass — cold run)
| Check | Result |
|---|---|
| First Persian chunk `/sitemap-questions/fa/1.xml` | ✅ 200, valid XML, **50,000** unique URLs |
| Last advertised chunk `/sitemap-questions/fa/4.xml` | ✅ 200, valid XML, **28,983** unique URLs |
| Every Persian chunk (1–4) | ✅ 50 000 / 50 000 / 50 000 / 28 983 — all unique, non-empty, ≤ 50,000 |
| URLs unprefixed: `https://parsaqa.com/question_answer/{id}` | ✅ **0 bad prefixes** |
| Sample Persian URL resolves | ✅ `/question_answer/197637` → HTTP 200 |

### English / Arabic (no empty chunks advertised)
| Check | Result |
|---|---|
| `/sitemap-questions/en/1.xml` | ✅ 200, valid, **6,288** unique, non-empty |
| `/sitemap-questions/ar/1.xml` | ✅ 200, valid, **44,706** unique, non-empty |
| Only chunk 1 advertised; `en/2.xml`, `ar/2.xml` | ✅ HTTP 404 |

### Every sitemap referenced by `/sitemap.xml`
| Check | Result |
|---|---|
| 7 referenced sitemaps (static + 6 question chunks) | ✅ all HTTP 200, valid XML, ≥ 1 `<url>`, unique, ≤ 50,000 URLs |

### Out-of-range chunks (never an empty sitemap)
| URL | Result |
|---|---|
| `/sitemap-questions/fa/5.xml` (after last advertised 4) | ✅ 404 |
| `/sitemap-questions/en/2.xml`, `/sitemap-questions/ar/2.xml` | ✅ 404 |
| `/sitemap-questions/{fa,en,ar}/0.xml`, `/sitemap-questions/fr/1.xml` | ✅ 404 |
| unknown chunk `/999` | ✅ 404 |

### Content policy sweep (index + static + all chunks)
| Check | Result |
|---|---|
| No private/noindex paths (`/login`, `/profile`, `/admin_dashboard`, `/new_question`, `/assistant`, `/result_search`, `/two_step_login`, `/register`, `/forget_password`) | ✅ 0 |
| No query-string URLs; no off-domain URLs; no `noindex` text | ✅ 0 |

### noindex policy regression (raw SSR HTML) — unchanged from Phase 3 scope
| Route | noindex count | Expected |
|---|---|---|
| `/`, `/aboutus`, `/questions_filter`, `/source_reference`, `/question_answer/123` | 0 | ✅ |
| `/en/aboutus`, `/ar/aboutus`, localized static pages | 0 | ✅ |
| `/login`, `/profile`, `/admin_dashboard/dashboard`, `/en/login` | 1 | ✅ |

### Status matrix (regression)
| URL | HTTP | Result |
|---|---|---|
| `/`, `/aboutus`, `/questions_filter`, `/source_reference` | 200 | ✅ |
| `/en/aboutus`, `/ar/aboutus`, `/fr/aboutus` | 200 | ✅ |
| `/question_answer/123`, real fa/en/ar ids | 200 | ✅ |
| `/login`, `/profile`, `/new_question` | 200 | ✅ |
| `/xyzabc123`, `/random-page`, `/en/random-page`, `/random/nested/path` | 404 | ✅ |

**Overall: all checks passed** — fresh cold-start run 10/10 (issues 1–4 all ✅ fixed and validated, tables above).

---

## 7. Limitations / Skipped Items

1. **Cold index latency**: exact chunk counts need the full deduplicated id list, so the first index request after a fresh process scans the whole question API (~73 requests, fa-dominant) — measured **6m08s** on a rested backend (several minutes longer under concurrent load; earlier runs ranged 1m42s–8m20s depending on backend contention). Afterward the 1 h in-memory cache (with in-flight dedupe) serves the index in ~20 ms and all chunk routes reuse the same cache — the backend is fetched once per locale per TTL, never twice. `Cache-Control: max-age=3600, stale-while-revalidate=86400` mitigates crawler impact; if Google times out on a cold fetch it retries and hits the warm cache.
2. **Deduped id counts < `total_count`** (fa ≈ 178,983 of 281,674; en 6,288 of 8,223; ar 44,706 of 69,308) because the live API returns overlapping rows between pages. Every emitted URL is real and resolving (no fabricated/deleted/private ids); completeness is backend-pagination-dependent and resolving it would require backend changes — out of scope.
3. **`lastmod` omitted** — API exposes only `created_at`; dates would be invented.
4. **Single-process cache**: in-memory TTL; a multi-instance deployment would scan once per process (same 1 h cadence). Not an issue for the current single-instance standalone deployment.
5. No SSR/metadata phases run; not part of this phase's scope.

---

**Status: Phase 3 complete (final fixes applied) — robots.txt + sitemap index/static/question chunks live-validated on the standalone production server, cold-start and warm-cache both green; no empty chunks advertised or served; out-of-range chunks 404; Phase 1–2 policies regression-checked. Awaiting review before Phase 4.**