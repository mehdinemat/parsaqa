# SEO Phase 6 — Step 5: Final Verification & Launch Readiness

## 1. Executive Summary and Recommendation

**Recommendation: NOT READY TO DEPLOY.** The current production build succeeds and the required SEO regression tests pass. However, the last real cold standalone sitemap-index request took 333.98 seconds and returned only `sitemap-static.xml`; all dynamic fa/en/ar question sitemap entries were absent. This is a material crawl-discovery failure. A warm successful sitemap request was not verified. The current environment also denied binding a fresh standalone server, so no new HTTP or browser evidence was produced after the latest build.

A small safeguard was added so an incomplete sitemap index is returned with `Cache-Control: no-store`; it does not repair the missing dynamic entries. Do not treat this report as deployment approval.

## 2. Branch and Working-Tree Status

- Branch: `develop`.
- The initial Step 5 working-tree state was captured before investigation. Existing application modifications, documentation, tests, and deletions remain in place; no user changes were discarded.
- No commit, push, reset, clean, stash, or deployment was performed.
- `git diff --check` reports one trailing-whitespace line in `pages/result_search/index.js`; the same line was present in the initial working-tree diff and is unrelated to this step.
- The standalone server start attempted after the final build failed with `listen EPERM` on `127.0.0.1:3192`. Therefore current-build HTTP inspection could not be completed.

## 3. Remaining Missing Assets and Risk Classification

There are **104 tracked files still missing under `public/`** (`git ls-files --deleted public/`). Per the Step 4A and Step 4B reports, five essential files were recovered in Step 4A and 61 selected files in Step 4B. The remaining inventory and classifications are documented in [Step 4B report](SEO-PHASE-6-STEP-4B-REPORT.md), including assets tied to unrelated/private pages and uncertain or unused files.

The prior dependency audit classified the remaining files as outside the five public route families and their active shared runtime dependencies, or uncertain. This step did not restore any assets. Earlier Step 4B checks verified the selected active public assets, fonts, robots file, manifest, service worker, and manifest icons; that evidence predates this final build and was not re-run over HTTP here.

## 4. Sitemap Cold/Warm Results

The sitemap implementation was inspected in `components/seo/sitemap.js` and `pages/sitemap.xml.js`. It builds the index by fetching question IDs per locale and caches successful locale lists in process memory. Chunks are limited to 50,000 URLs. The cold index request depends on completing the upstream API scans.

| Check | Result |
| --- | --- |
| Cold `/sitemap.xml` on the updated 3,000-item page-size build | **HTTP 200**, 333.98 seconds; 200-byte XML contained only `https://parsaqa.com/sitemap-static.xml`. Dynamic fa/en/ar chunks were missing. |
| Cold response content type | `application/xml; charset=utf-8` |
| Cold response cache header before the latest safeguard | `public, max-age=3600, stale-while-revalidate=86400`, despite its partial contents. |
| Warm `/sitemap.xml` after a successful locale cache population | **NOT VERIFIED**; cold response did not populate all locale caches, and the standalone process was not available for a valid warm test. |
| `/sitemap-questions/{locale}/{chunk}.xml` representative chunk responses, XML validity, URL limits and locale contents | **NOT VERIFIED** in this final run. |
| `/robots.txt` and `/sitemap-static.xml` | Step 4B previously recorded HTTP 200 and valid static sitemap behavior; not re-fetched after this build. |

A direct API probe found 3,000-item pages could return successfully while a 5,000-item page timed out in the observed local environment. `PAGE_SIZE` was consequently reduced from 5,000 to 3,000 as a targeted timeout mitigation. The full sitemap scan still failed to produce locale entries. The request environment and endpoint behavior may contribute, but the available evidence cannot distinguish an application/runtime issue from upstream/network limitations with confidence.

The index route now applies `no-store` unless all three locale chunk families appear, preventing an incomplete result from being cached for an hour. This safety change protects against sticky partial sitemap responses; it is not evidence that sitemap generation is healthy.

## 5. Mobile Header Investigation

The prior Step 4B browser inspection found no page-level horizontal overflow at 320, 375, and 390 px, but on `/en/aboutus` the upper desktop navigation anchors collapsed to zero-area elements and logo links were severely compressed. Footer links remained present. The mobile drawer/logged-in state and actual tap behavior were not verified in that inspection.

This final run could not reopen a working local standalone site because server binding was denied. No new mobile interaction test was performed and no header code was changed. Treat mobile navigation usability as **NOT VERIFIED** for this release; the observed compressed logos warrant a focused device/browser check before launch.

## 6. Public Route Metadata and Indexing

The Step 4B report records raw HTML checks for fa/en/ar across `/`, `/aboutus`, `/questions_filter`, `/source_reference`, and `/question_answer/266567`: localized titles/descriptions, one canonical, fa/en/ar plus x-default alternates, no French alternate, JSON-LD, and correct `lang`/`dir`. Questions Filter remains client-rendered as intentionally scoped. Those checks predate the final sitemap-only code changes and were not repeated against the current standalone build.

Current-build raw HTML, query/legacy URL behavior, and response headers are **NOT VERIFIED** in this run. No metadata or completed SSR page implementation was modified in this step.

## 7. Private Routes and Unknown Question IDs

Step 4B records `/profile`, `/login`, and `/question_answer` as HTTP 200 with `noindex, nofollow`; the focused regression tests include unknown-question handling. Current-build HTTP checks for private pages and an unknown question ID could not be rerun because standalone startup was denied. Mark these current-build checks **NOT VERIFIED**, while noting no relevant route code was changed.

## 8. Build and Test Results

- `npm run build`: **PASS**, Next.js 15.2.0; static generation completed 137/137 and route optimization completed.
- Required command `node --test tests/seo-metadata.test.cjs tests/seo-content.test.cjs tests/question-answer-ssr.test.cjs`: **48 passed, 0 failed**.
- Additional focused command including `tests/ssr-foundation.test.cjs` and `tests/source-reference-ssg.test.cjs`: **66 passed, 5 failed**. Failures are in the older source-reference SSG expectations: it requires non-empty list fallback for every locale and expects the homepage to have no `ssrFallback`, which conflicts with the approved homepage SSR implementation. Test files were not changed.
- `git diff --check`: one pre-existing trailing whitespace in `pages/result_search/index.js`; no new whitespace issue was introduced by this step.

## 9. Changes Made in This Step

Only the sitemap implementation was changed:

- `components/seo/sitemap.js`: set API page size to 3,000 based on observed request size/time behavior; updated explanatory comments.
- `pages/sitemap.xml.js`: use public caching only when fa, en, and ar dynamic sitemap entries are all present; otherwise send `Cache-Control: no-store`.
- This report was added.

No other application files, tests, dependencies, backend code, assets, metadata, or SSR routes were changed in this step.

## 10. Remaining Launch Blockers

1. **Dynamic sitemap incompleteness:** the last measured cold sitemap-index response omitted all question sitemap chunks after taking over five minutes. This is the primary launch blocker.
2. **No verified warm path or representative dynamic chunk response:** cache reuse and chunk content/limits remain unproven.
3. **No current standalone HTTP/browser pass:** fresh standalone startup was denied by the environment (`listen EPERM`). Previously recorded Step 4B checks are useful historical evidence, not a substitute for checking the final build.
4. **Mobile header usability:** compressed logos were observed previously; mobile drawer and tap behavior remain unverified.
5. **104 missing tracked public assets:** the prior audit classified these outside active SEO route dependencies or uncertain; see the Step 4B inventory. Do not restore them in bulk.

## 11. Final Recommendation

**NOT READY TO DEPLOY.** Keep the 3,000-item page-size and partial-index `no-store` changes as narrowly scoped mitigation, but first verify dynamic sitemap generation and warm/chunk behavior in an environment that can reach the required API and run the standalone server. Then re-run final raw-HTML, private-route, 404, and mobile checks against that same standalone build. No deployment, commit, or push was performed.
