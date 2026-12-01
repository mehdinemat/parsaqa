# SEO Phase 6 — Step 6: Minimum Viable SEO Launch Readiness

## 1. Executive Summary

**Classification: READY TO DEPLOY WITH TEMPORARY SEO LIMITATIONS.** The production build and required SEO regression tests pass. The approved canonical, hreflang, metadata, SSR, and private-route indexing rules remain in place. The dynamic sitemap correctly fails closed with HTTP 503 when a required locale cannot be fetched. To keep core public pages discoverable during that outage, `robots.txt` now advertises both the dynamic sitemap and the local static sitemap.

Question-detail URLs are not included in the static sitemap; their sitemap discovery is temporarily limited while the dynamic endpoint returns 503. This does not block crawling or indexing of the public site as a whole: pages remain indexable, canonical URLs remain available, and question-detail pages contain internal related-question links. The dynamic sitemap code and robots reference remain in place, so coverage resumes when its API is reachable.

## 2. Production SEO Readiness Assessment

- **Robots:** `public/robots.txt` allows crawling and does not disallow public pages or rendering assets. It now names both sitemap URLs.
- **Static sitemap:** `/sitemap-static.xml` is generated locally and contains the fa/en/ar variants of the homepage, About Us, Questions Filter, and Source Reference (12 URLs total). It does not require the question API.
- **Dynamic sitemap:** `/sitemap.xml` requires complete fa/en/ar data. Per Step 5A, it returns 503 with `no-store` and `Retry-After: 300` on failure instead of serving incomplete XML as HTTP 200.
- **Canonical and hreflang:** existing `PageSeo` and shared metadata helpers use the verified production origin, normalized locale URLs, and fa/en/ar plus x-default alternates. French is not emitted as an SEO alternate.
- **Public indexability:** the centralized route policy keeps `/`, `/aboutus`, `/questions_filter`, `/source_reference`, and `/question_answer/[id]` indexable. Existing SSR/SSG implementations remain unchanged. Questions Filter SSR remains deferred as approved.
- **Private indexability:** login, profile, registration, assistant, result-search, legacy query-form question, and admin routes remain covered by `noindex, nofollow` policy.
- **Question details:** the existing SSR implementation derives page metadata from actual question content and renders related-question links. Question-answer SSR regression tests pass.

The remaining 104 missing tracked public files are documented and classified in the [Step 4B report](SEO-PHASE-6-STEP-4B-REPORT.md). That prior dependency audit found them outside active public SEO route dependencies or uncertain; no assets were restored or changed in this step.

## 3. Sitemap Deployment Decision and Justification

**Chosen approach: B, with the dynamic sitemap retained alongside the static fallback.** `robots.txt` now advertises `https://parsaqa.com/sitemap-static.xml` in addition to `https://parsaqa.com/sitemap.xml`.

This gives crawlers a valid sitemap containing the important static public routes even when question-data generation is unavailable. The dynamic endpoint remains discoverable and retains its complete fa/en/ar behavior when the API is available. It is not replaced with a static-only success response, and question-detail URL coverage is not permanently reduced.

During an API outage, the dynamic sitemap may still return a retryable 503 and individual question-detail URLs are not listed by the static sitemap. Search engines can still follow public internal links and canonical URLs. The temporary loss of sitemap-assisted discovery for question details is a limitation, but not a reason to block an otherwise indexable launch.

## 4. Files Changed

- `public/robots.txt`: added a second Sitemap directive pointing to the locally generated static sitemap.
- `docs/SEO-PHASE-6-STEP-6-LAUNCH-READINESS-REPORT.md`: this report.

No backend, metadata, SSR, route-policy, sitemap-generation, dependency, or unrelated UI files were changed in Step 6. Existing local Step 5A sitemap changes remain intact.

## 5. Exact Corrections

Added:

`Sitemap: https://parsaqa.com/sitemap-static.xml`

The existing `Sitemap: https://parsaqa.com/sitemap.xml` remains. `User-agent: *` and `Allow: /` are unchanged. No private route was added to either sitemap.

## 6. Build and Test Results

- `npm run build`: **PASS**, Next.js 15.2.0; static generation completed 137/137 pages.
- `node --test tests/seo-metadata.test.cjs tests/seo-content.test.cjs tests/question-answer-ssr.test.cjs`: **48 passed, 0 failed**.
- These tests cover canonical and hreflang rules, metadata/JSON-LD contracts, semantic public content, and Question Answer SSR. No existing sitemap-specific test file was found.
- A local syntax check confirmed the robots directives are parseable, crawling remains allowed, and no `Disallow` rule was introduced.

## 7. Runtime Verification Results

A fresh standalone HTTP server was not available in this execution environment, so actual network responses for `/robots.txt`, `/sitemap.xml`, and sitemap URLs are **NOT VERIFIED** in this step. The Step 5A report records the previous real cold request as a 333.98-second HTTP 200 containing only the static sitemap, before the fail-closed correction. Current access to the question API also remains unavailable here.

To verify route logic without claiming external runtime success, the compiled Next.js route handlers were invoked in-process with controlled API fixtures:

- Simulated required-locale API failure: index handler returned **503**, `Cache-Control: no-store`, `Retry-After: 300`, and an empty body.
- Simulated complete fa/en/ar data: index handler returned **200** with all locale chunk references and five total sitemap entries. The mocked cold generation made 23 API requests (fa 21, en 1, ar 1).
- Same-process warm index call: returned the same XML with **zero additional API requests**.
- Simulated chunks: fa chunk 2 had 10,001 URLs; en chunk 1 had 2; ar chunk 1 had 1. Each stayed within the 50,000-URL ceiling.
- Static sitemap handler produced 12 URLs.
- Python XML parsing accepted the fixture index, static sitemap, and all three fixture chunks as well-formed XML. No French, private, or query URLs were present in fixture sitemap locations.

These are tests of compiled route logic and XML formatting with a fixture. They are **not** live HTTP checks and do not establish that production can reach the API.

## 8. Remaining SEO Limitations

- The live question API and dynamic sitemap cold/warm behavior remain runtime-unverified. If production cannot reach the API, `/sitemap.xml` will correctly return 503 until it can.
- The static sitemap covers the 12 key public static locale URLs but not individual question-detail URLs. Their sitemap-assisted discovery is temporarily limited during API failure.
- Questions Filter remains client-rendered by the approved scope decision.
- Existing asset inventory and broader performance issues are outside this minimum viable SEO step and remain documented in earlier reports.

## 9. Final Deployment Recommendation

**READY TO DEPLOY WITH TEMPORARY SEO LIMITATIONS.** The site’s important static public pages remain discoverable, metadata and indexing policies remain intact, private routes remain noindex, and incomplete dynamic sitemap data is never presented as success. Keep both sitemap directives. Once production API connectivity is available, verify a real cold and warm `/sitemap.xml` request and one fa/en/ar chunk before considering dynamic sitemap coverage fully restored.

### Remaining actions for you

- No manual change is required before a limited launch under this classification.
- After deployment, confirm the application environment can reach `api.t.parsaqa.com`, then verify cold/warm sitemap index responses and representative locale chunks. If that succeeds, the temporary question-detail sitemap limitation is cleared.
