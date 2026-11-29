# SEO Phase 6 · Step 1 · Sitemap and robots audit

**Branch** · `develop`  
**Audit date** · 2026-11-29  
**Launch status** · The standalone build passes the sitemap and robots checks. The public deployment is blocked because the SEO endpoints serve HTML instead of their expected documents.

## Files inspected

- `public/robots.txt` and `Dockerfile` for crawl policy and production asset placement.
- `components/seo/sitemap.js`, `pages/sitemap.xml.js`, `pages/sitemap-static.xml.js`, and `pages/sitemap-questions/[locale]/[chunk].xml.js` for sitemap content, routing and response caching.
- `components/seo/siteMetadata.cjs`, `components/seo/questionAnswerSsr.cjs`, `components/seo/routePolicy.js`, `pages/_app.js`, and `next.config.mjs` for canonical, locale and noindex compatibility.
- `tests/seo-metadata.test.cjs` and `tests/question-answer-ssr.test.cjs` for relevant regressions.

## Existing implementation and audit findings

The static sitemap lists the homepage, About Us, Questions Filter and Source Reference in fa, en and ar. The index adds numbered question sitemaps based on the IDs returned by the public locale-filtered question API. The generator deduplicates those IDs per locale and limits each file to 50,000 entries. The sitemap contains no filtered query URLs, legacy query-style question URLs, private routes or French URLs by construction. The fixture run confirmed that structure and matched representative question URLs to the page canonicals.

The configured `robots.txt` allows crawl access and advertises `https://parsaqa.com/sitemap.xml`. This already permits crawling public pages, localized routes and rendering assets. On the current checkout, the route policy supplies `noindex, nofollow` in raw HTML for sampled private and legacy routes. Crawl access lets crawlers read those directives. No new disallow list was needed, and crawler access does not change application authorization. [Google guidance on crawl access and noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)

| Confirmed issue | Evidence and disposition |
| --- | --- |
| Static sitemap localized home URLs used trailing slashes | The original generator produced `/en/` and `/ar/`. Both returned live HTTP 308 to their slash-free destinations, consistent with the Phase 5 canonical helper. Fixed in the sitemap generator. |
| Error responses advertised the successful sitemap cache policy | The chunk route set one hour of public caching plus stale-while-revalidate before resolving either HTTP 404 or HTTP 500. The index exception path had the same header. Fixed so those error responses use `no-store`. Successful responses retain their existing cache policy. |
| The public host serves HTML at the SEO document URLs | `/robots.txt`, `/sitemap.xml`, and `/sitemap-static.xml` all returned HTTP 200, `text/html`, and the same Next `/[locale]` app shell. `/sitemap-questions/fa/1.xml` returned an HTML 404. Deployment or routing must be corrected before launch. The exact cause was not established from external responses. |
| Sampled live indexing signals differ from the checkout | Live `/login` and `/en/profile` had neither a raw noindex meta tag nor an `X-Robots-Tag` response header. Sampled public homepage, question detail and filtered URLs lacked the approved raw canonicals. These signals were present on the standalone artifact. Recheck the deployed artifact before launch. |

The live manifest and a stylesheet referenced by the HTML shell returned their expected asset types. The live robots response itself could not be used to validate the production crawl rules because it was HTML.

## Changes made

- `components/seo/sitemap.js` now uses the Phase 5 production origin and locale URL helper. It emits `https://parsaqa.com/`, `https://parsaqa.com/en`, and `https://parsaqa.com/ar`, along with the existing non-root paths.
- `pages/sitemap.xml.js` and `pages/sitemap-questions/[locale]/[chunk].xml.js` apply the existing public cache header on successful responses and `no-store` on non-success responses. An index that successfully omits a failing locale preserves the existing HTTP 200 behavior and cache policy.
- `public/robots.txt` remains unchanged. No SEO metadata, auth, backend, environment configuration, or Questions Filter rendering behavior changed.

## Verification

| Check | Result |
| --- | --- |
| Clean production build | Next.js 15.2.0 compiled and generated 137/137 static pages. Started the standalone server with the Dockerfile's `public/` and `.next/static/` layout. |
| Sitemap XML | Healthy and degraded indexes, the static sitemap and all four fixture question chunks passed `xmllint` validation against the official schemas. [Sitemap schema](https://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd) · [Sitemap index schema](https://www.sitemaps.org/schemas/sitemap/0.9/siteindex.xsd) |
| Coverage and canonical parity | All 12 static URL entries were unique, query-free and matched their pages' exact canonicals. Fixture question chunks held 50,000 and 1 Persian entries, 1 English entry and 1 Arabic entry. All entries used the correct locale paths and sampled detail canonicals matched. |
| Failure handling | Unsupported French, chunk zero, and out-of-range chunks returned XML HTTP 404 with `no-store`. A simulated Arabic upstream failure omitted Arabic chunks from the index. A direct Arabic chunk GET returned XML HTTP 500 with `no-store`. |
| Robots and indexability | Standalone robots returned HTTP 200 `text/plain`, matched the file bytes, and advertised the correct index. Sampled public routes and rendering assets were crawlable. Private and legacy routes exposed crawler-visible noindex. Filter query variants canonicalized to the clean route in each locale. |
| Regressions | 43/43 metadata and question-detail checks passed. `git diff --check` passed. |
| Production checks | The XML and robots endpoints failed document checks as listed above. Localized home slash variants returned 308. Live question chunks could not be sampled for production corpus or canonical parity. |

## Remaining blockers and launch assessment

Deploy the verified standalone artifact and check the production routing for exact SEO document paths. Before launch, require HTTP 200 `text/plain` at `/robots.txt`, HTTP 200 parseable XML at `/sitemap.xml` and `/sitemap-static.xml`, and HTTP 200 parseable XML for the advertised question chunks. Recheck private noindex and public canonicals on the live responses. [Live robots endpoint](https://parsaqa.com/robots.txt) · [Live sitemap index](https://parsaqa.com/sitemap.xml) · [Live static sitemap](https://parsaqa.com/sitemap-static.xml)

The actual question corpus still depends on the production API's locale membership and pagination. Once question chunks are reachable, validate their URLs and sample canonical and status parity in each locale. The fixture run does not establish whether every production entry is current or whether all eligible questions are enumerated. No backend selection, ordering, or cache strategy changes were made.
