# SEO Phase 6 — Step 5A: Dynamic Sitemap Fix Report

## 1. Root Cause

The prior cold `/sitemap.xml` response contained only the static sitemap because the question API page fetches failed for every required locale, and `buildSitemapIndexXml()` caught each locale error, omitted that locale, then returned the partial XML as if generation had succeeded. The route consequently sent HTTP 200 and, before the Step 5 safeguard, a public one-hour cache header.

The underlying transport failure could not be attributed conclusively to the application or the upstream service: direct requests from this current execution environment also fail before receiving an HTTP response. The proven application defect was swallowing a required-locale failure and treating incomplete coverage as success.

## 2. Evidence Supporting the Root Cause

- The previous cold standalone request took **333.98 seconds**, returned HTTP 200 and an XML index containing only `https://parsaqa.com/sitemap-static.xml`.
- The server log from that run recorded `fetch failed` while processing fa, en, and ar. No dynamic locale entry was generated.
- In this run, direct small requests to `https://api.t.parsaqa.com/api/user/question?lang={fa|en|ar}&page={1|2}&size=100` all failed with Node `fetch failed` before an HTTP status or response body was available. Measured attempts took 0–23 ms. This is evidence that the current environment cannot reach the endpoint; it does not establish whether the service itself is currently healthy.
- Earlier Step 5 probes recorded `size=5000` timing out at 90 seconds and selected `size=3000` after representative 3,000-row pages returned successfully in roughly 6 seconds. A complete locale scan at either size was not verified in this run, so the 3,000 setting is not claimed as a proven end-to-end fix.

## 3. Files Changed

- `components/seo/sitemap.js`
- `pages/sitemap.xml.js`
- `docs/SEO-PHASE-6-STEP-5A-SITEMAP-FIX-REPORT.md`

No other application files, APIs, dependencies, public assets, or SSR pages were changed. Existing missing public assets and unrelated working-tree changes remain untouched.

## 4. Exact Fix Implemented

- Sitemap index generation now requires successful, non-empty results for each supported locale: fa, en, and ar. Any locale failure aborts the index build instead of omitting that locale.
- The index route verifies all three locale chunk families are present before returning HTTP 200.
- A failed or incomplete build now returns **HTTP 503**, `Cache-Control: no-store`, and `Retry-After: 300`; the response body is empty rather than a partial sitemap that could be mistaken for a valid index.
- Pagination now rejects invalid `total_count`, invalid/missing IDs, non-empty IDs paired with a zero total, empty ID results when the reported total is positive, and a `total_count` that changes during a scan.
- If the expected number of pages exceeds the existing safety cap, generation fails instead of silently truncating the locale.
- The 50,000-URL chunk limit and fa/en/ar URL structure remain unchanged. Existing request order remains sequential by locale, with page requests in batches of five.

## 5. API Pagination Results by Locale

The existing endpoint is a public GET:

`/api/user/question?lang={locale}&page={page}&size=3000`

Expected response shape: `{ status: true, data: { total_count, result: [{ id, ... }] } }`.

| Locale | Probe pages | Probe size | HTTP status / response | IDs returned | Timing |
| --- | --- | ---: | --- | ---: | ---: |
| fa | 1 and 2 | 100 | No HTTP response; `fetch failed` | Not available | 23 ms and 1 ms |
| en | 1 and 2 | 100 | No HTTP response; `fetch failed` | Not available | 1 ms and 0 ms |
| ar | 1 and 2 | 100 | No HTTP response; `fetch failed` | Not available | 0 ms and 1 ms |

Pagination in code requests page 1 first, calculates `ceil(total_count / 3000)`, then requests pages 2 through that count in batches of five. It deduplicates IDs because prior observations documented overlapping pages. The existing recorded totals imply 94 fa pages, 3 en pages, and 24 ar pages at size 3,000. **The current-run probes did not establish response shapes, returned ID counts, overlap, or termination behavior for any locale because they received no HTTP responses.**

## 6. Cold and Warm Sitemap Results

- Cold result from the prior standalone run: **HTTP 200**, 333.98 seconds, static sitemap only. This demonstrated the incomplete-success behavior that is now corrected in code.
- Cold result after this fix: **NOT VERIFIED**. Direct endpoint requests fail in this environment, and standalone listener startup is unavailable here.
- Warm `/sitemap.xml` after a successful all-locale cold population: **NOT VERIFIED**.
- No claim is made that the current dynamic sitemap is fully available at runtime.

## 7. Dynamic Chunk Verification

fa, en, and ar chunk URLs, XML validity, URL counts, maximum 50,000 URL limit, and index-to-chunk consistency are **NOT VERIFIED after this change**. They depend on successful API access and a standalone runtime, neither of which was available in this execution environment.

## 8. Build and Test Results

- `npm run build`: **PASS**. Next.js 15.2.0 completed optimized production build and generated 137/137 static pages.
- `node --test tests/seo-metadata.test.cjs tests/seo-content.test.cjs tests/question-answer-ssr.test.cjs`: **48 passed, 0 failed**.
- No existing sitemap-specific test file was present. No broad or unrelated tests were modified. Runtime sitemap HTTP behavior remains unverified, so build/test success is not presented as runtime proof.

## 9. Remaining Limitations

- Upstream API reachability is unresolved. The current environment receives a transport-level `fetch failed` with no HTTP status, while a prior standalone run took over five minutes and omitted dynamic locales.
- The selected 3,000 page size has representative historical response evidence but no complete fa/en/ar scan verification.
- A successful cold scan, same-process warm cache response, and representative dynamic chunks must still be verified in an environment that can reach the API and start the standalone server.
- Sitemap-specific automated tests are not currently in the repository; the production build and required SEO regression suite pass.

## 10. Final Status

**FIXED BUT RUNTIME NOT VERIFIED.** The application no longer returns or caches a partial required-locale sitemap as a successful HTTP 200 response. It fails closed with a retryable 503 response. End-to-end sitemap generation cannot be declared fixed and verified until a reachable standalone runtime completes cold and warm fa/en/ar index and chunk checks.
