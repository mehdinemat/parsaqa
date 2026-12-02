# SEO Phase 6 · Step 2 · Indexability and crawlability audit

**Branch** · `develop`  
**HEAD** · `7483e13` (`phase 6`)  
**Audit date** · 2026-12-01  
**Launch status** · The standalone build is internally consistent for the fa/en/ar launch routes. No application code was changed in this step. Deployment is still required before the live signals can be confirmed; Phase 6 Step 1 already recorded that the public host is not serving the SEO documents.

## 1. Scope, method and constraints

This step audited the local checkout and the production-style standalone artifact, not the live site. It covered route classification, meta robots and `X-Robots-Tag`, canonicals and duplicate URLs, HTTP status behavior, hreflang and locale consistency, internal linking, and the Step 1 sitemap/robots output. The audit used raw HTTP responses parsed with an HTML parser (not the browser DOM), so every claim below is about what a crawler receives in the first response unless a limitation says otherwise.

Verification environment:

- `next build` (Next.js 15.2.0) → 137/137 static pages, standalone server with the Dockerfile layout (`public/`, `.next/static/`, `node server.js`).
- One server on `:3100` for normal responses and one on `:3101` for a failed-API experiment. The `:3101` override did not change the baked `NEXT_PUBLIC_API_BASE_URL`, so the live 502 path was confirmed from code and the existing test suite instead of a second runtime instance.
- Raw HTML checks covered `/`, `/en`, `/ar`, the four public static route families, three sampled detail IDs across three locales, a padded detail ID, unknown and malformed detail IDs, filter-query variants, 14 private/auth/admin routes, localized 404s, and the sitemap/robots endpoints.

Constraints honored: no backend, auth/authorization, Questions Filter SSR, random-list ordering, environment-variable, or production-proxy changes; plain JavaScript only; no commit or push. Uncommitted work in the tree was left untouched.

**Files inspected**

- `components/seo/routePolicy.js`, `pages/_app.js`, `pages/_document.js`, `pages/404.js` for the indexing policy and error shell.
- `components/seo/siteMetadata.cjs`, `components/seo/publicPageMetadata.js`, `components/seo/PageSeo.js`, `components/seo/questionAnswerSsr.cjs`, `components/seo/metaText.cjs` for canonicals, hreflang, social tags and JSON-LD.
- `pages/index.js`, `pages/aboutus/index.js`, `pages/questions_filter/index.js`, `pages/source_reference/index.js`, `pages/question_answer/[id]/index.js`, `pages/question_answer/index.js` for page-level head and link output.
- `components/seo/sitemap.js`, `pages/sitemap.xml.js`, `pages/sitemap-static.xml.js`, `pages/sitemap-questions/[locale]/[chunk].xml.js`, `public/robots.txt`, `next.config.mjs` for crawl discovery and locale routing.
- `tests/seo-metadata.test.cjs`, `tests/question-answer-ssr.test.cjs`, `tests/source-reference-ssg.test.cjs`, `tests/ssr-foundation.test.cjs`.

## 2. Route inventory and indexing policy

Route patterns were read from `pages/` and matched against `components/seo/routePolicy.js`. The policy is keyed on `router.pathname` without the locale prefix, so `/en/login` and `/ar/admin_dashboard/...` inherit the same rule as their default-locale counterpart.

| Route pattern | Class | Expected | Observed in raw HTML |
| --- | --- | --- | --- |
| `/` | public | indexable | 200, no robots meta, self-canonical |
| `/aboutus` | public | indexable | 200, no robots meta, self-canonical |
| `/questions_filter` | public | indexable | 200, no robots meta, self-canonical |
| `/source_reference` | public | indexable | 200, no robots meta, self-canonical |
| `/question_answer/[id]` | public | indexable | 200, no robots meta, self-canonical or origin canonical |
| `/question_answer` (`?id=`) | legacy query form | `noindex, nofollow` | 200, both robots tags present, no canonical |
| `/login`, `/register`, `/forget_password`, `/login/reset_password`, `/two_step_login`, `/two_step_login/verify_code` | auth | `noindex, nofollow` | 200, both robots tags present |
| `/profile`, `/new_question`, `/assistant`, `/connection`, `/result_search` | private/utility | `noindex, nofollow` | 200, both robots tags present |
| `/admin_dashboard/*` | admin | `noindex, nofollow` | 200, both robots tags present (sampled `/ar/admin_dashboard/login`, `/admin_dashboard/dashboard`) |
| `/sitemap*.xml`, `/robots.txt` | SEO documents | crawl documents | 200 with the expected content type |
| unknown paths, unknown IDs, unsupported locales | error | 404 | 404, no canonical/JSON-LD |
| `/fr/*` | non-SEO locale | no fa/en/ar metadata | 200; no hreflang, no social tags, no schema graph; detail pages keep a self-canonical |

The fail-closed behavior in `isNoindexRoute` (unknown route → noindex) is not observable on the sampled 404 pages because Next renders the error shell with no robots meta; the 404 status itself is the correct signal there.

## 3. Indexability and robots directives

- **Public pages are clean.** All 15 sampled public URLs (five route families × fa/en/ar) returned exactly zero `robots`, `googlebot` or `X-Robots-Tag` directives. No public page was accidentally noindexed.
- **Private and legacy pages are protected.** The 14 sampled private/auth/utility/admin URLs each contained `<meta name="robots" content="noindex, nofollow">` and `<meta name="googlebot" content="noindex, nofollow">` in the initial HTML. The legacy query route `/question_answer?id=...` matched the same policy on four repeated requests.
- **No header/meta conflict.** No response in the audit carried `X-Robots-Tag`, so the meta directive is the only indexing signal. `robots.txt` allows crawling, which is required for a meta noindex to be seen.
- **Error pages do not expose indexing signals.** `/question_answer/999999999`, `/question_answer/abc`, `/this-page-does-not-exist`, `/404`, `/en/nope` and `/ar/nope` returned 404 with no canonical, no JSON-LD and no robots meta. The 404 status is the correct directive.
- **The upstream-failure path is 502, not a misleading 200.** `markApiFailure` sets `res.statusCode = 502` and returns `{ props: {} }`; `seo` is therefore absent and `PageSeo` renders nothing. This is covered by the passing `question-answer-ssr` tests (`502 props stay exactly {}`, `question fetch failure → 502`, `unexpected question shape → 502`). It was not re-simulated at runtime because the standalone bundle bakes `NEXT_PUBLIC_API_BASE_URL` at build time.

## 4. Canonical and duplicate-URL audit

Every indexable page emitted exactly one `<link rel="canonical">`, and `og:url` matched it on every sampled page. Canonical and social URLs are absolute, query-free and use the production origin.

| URL | Canonical | Result |
| --- | --- | --- |
| `/` | `https://parsaqa.com/` | self |
| `/en` | `https://parsaqa.com/en` | self |
| `/ar` | `https://parsaqa.com/ar` | self |
| `/aboutus` | `https://parsaqa.com/aboutus` | self |
| `/en/aboutus` | `https://parsaqa.com/en/aboutus` | self |
| `/ar/aboutus` | `https://parsaqa.com/ar/aboutus` | self |
| `/source_reference` | `https://parsaqa.com/source_reference` | self |
| `/en/source_reference` | `https://parsaqa.com/en/source_reference` | self |
| `/ar/source_reference` | `https://parsaqa.com/ar/source_reference` | self |
| `/questions_filter` | `https://parsaqa.com/questions_filter` | self |
| `/en/questions_filter` | `https://parsaqa.com/en/questions_filter` | self |
| `/ar/questions_filter` | `https://parsaqa.com/ar/questions_filter` | self |
| `/question_answer/266567` | `https://parsaqa.com/question_answer/266567` | self |
| `/en/question_answer/266567` | `https://parsaqa.com/en/question_answer/266567` | self |
| `/ar/question_answer/266567` | `https://parsaqa.com/ar/question_answer/266567` | self |

Duplicate-URL handling:

- **Trailing slashes redirect.** `/en/`, `/ar/`, `/en/aboutus/`, `/questions_filter/`, `/en/questions_filter/`, `/question_answer/266567/` and `/en/question_answer/266567/` all returned 308 to the slash-free canonical path.
- **Query strings are stripped.** `/en/aboutus?utm_source=x&utm_medium=y` canonicalized to `/en/aboutus`. Filter URLs with `source_id`, `tags__id`, `public_figure_id`, `filter` and `page=2` canonicalized to the bare route in the same locale; `/en/questions_filter?tags__id=1` canonicalized to `/en/questions_filter`.
- **Default-locale prefix is consolidated.** `/fa`, `/fa/aboutus` and `/fa/source_reference` return 200 but canonicalize to the unprefixed `/`, `/aboutus` and `/source_reference`. This is a deliberate canonical hint rather than a redirect.
- **Padded IDs normalize.** `/question_answer/000266567` returned 200 with canonical `https://parsaqa.com/question_answer/266567`.
- **Non-canonical translation variants.** `buildQuestionAnswerSeo` sets `canonicalLocale` to the origin or first evidenced locale when the requested locale has no question text, and omits the JSON-LD on the noncanonical variant. The live sample had fa/en/ar text for every sampled ID, so the fallback was not observable on live data; the contract is covered by `tests/seo-metadata.test.cjs` and the Phase 5 fixture run.
- **Filter pagination is intentionally consolidated.** Every filter query and page canonicalizes to page 1 in its locale. That is the approved Phase 5 policy for bounding indexable filter URLs; it is not a defect introduced here.

## 5. Localization and hreflang

- **Document language and direction are correct.** `/` → `fa`/`rtl`, `/en` → `en`/`ltr`, `/ar` → `ar`/`rtl`, `/fr` → `fr`/`ltr`. Localized 404s also carry the requested language (`/en/nope` → `en`/`ltr`, `/ar/nope` → `ar`/`rtl`).
- **The hreflang set is fa, en, ar plus `x-default` → fa** on all five launch families. Each of the 15 URLs advertised all three language equivalents, including a self-reference. Reciprocity was checked by fetching every alternate and confirming that its canonical equals the alternate URL.
- **No French hreflang exists.** The hreflang set and the sitemap contain no `fr`; the questions sitemap route returns XML 404 for `fr` because that route only serves the fa/en/ar question locales. French static and detail pages emit no social tags, no alternates and no schema graph. This matches the Phase 5 decision that French is not an SEO target.
- **Question evidence is content-based.** `selectQuestionLocales` keeps only locales with nonempty `other_contents` text (plus the API origin). Six live IDs sampled from the Persian sitemap all had fa/en/ar text, and their three locale variants each returned a self-canonical. The missing-translation path (canonical to origin, reduced hreflang, no JSON-LD) is test-verified.
- **`x-default` resolves to the Persian version** (`https://parsaqa.com/...` unprefixed) in every sampled set, consistent with the default-locale policy.
- **Minor, documented mismatch:** `/fr/question_answer/<id>` declares `lang="fr"` while showing the Persian source text, and keeps a French self-canonical. This is expected for a non-target locale and was not changed.

## 6. HTTP status behavior

| Request | Status | Notes |
| --- | --- | --- |
| Launch routes and localized variants | 200 | Content and metadata present |
| `/fa`, `/fa/aboutus`, `/fa/source_reference` | 200 | Duplicate default-locale prefix; canonical to the unprefixed path |
| Trailing-slash variants | 308 | Redirect to the slash-free canonical path |
| `/question_answer/999999999` | 404 | Unknown but well-formed ID |
| `/question_answer/0` | 404 | Empty API result set |
| `/question_answer/-1`, `/question_answer/1.5`, `/question_answer/%20` | 404 | Rejected before the API call |
| `/question_answer/abc` | 404 | Non-numeric |
| `/question_answer/999999999999999999999` | 502 | Edge case: numeric string passes the route regex, the API rejects it as out of int32 range, and the SSR maps the failure to 502 |
| `/this-page-does-not-exist`, `/404`, `/en/nope`, `/ar/nope`, `/de`, `/xx/aboutus` | 404 | No misleading canonical or schema |
| `/sitemap-questions/fa/0.xml`, `/fa/5.xml`, `/fr/1.xml` | 404 (XML) | Invalid, out-of-range or unsupported locale |
| `/sitemap.xml`, `/sitemap-static.xml`, advertised chunks | 200 (XML) | Valid, parseable XML |
| `/robots.txt` | 200 `text/plain` | Allows crawl, advertises the sitemap |

`/question_answer/0` briefly returned 502 during the audit while the shared API was under load, then settled to 404 on repeated requests. The 21-digit overflow case is the only reproducible non-404 for an invalid ID. It is documented in section 11 rather than fixed, because it requires touching the completed SSR entry point for an edge case no crawlable URL can reach.

## 7. Raw-HTML metadata and structured data

- **Exactly one of each head element.** Every sampled indexable page had one `<title>`, one `description`, one canonical, one JSON-LD block and one copy of each Open Graph/Twitter tag. No duplicated or conflicting head blocks were found.
- **Social metadata is complete.** Home, About, Source Reference and Questions Filter emitted `og:title`, `og:description`, `og:url`, `og:type=website`, `og:site_name`, `og:locale`, two `og:locale:alternate` values, `og:image` (`/parsaxl.png`, 1401×573), `og:image:width`, `og:image:height` and `og:image:alt`. Twitter emitted `summary_large_image`, title, description, image and image alt. Detail pages follow the same shape.
- **Titles and descriptions are within limits.** Sampled title lengths were 9–151 characters and descriptions 72–159 characters, all inside the 160-character meta description cap enforced by `truncateForMeta`.
- **One parseable JSON-LD graph per canonical page.** The graph is `Organization` + `WebSite` + a typed page (`WebPage` for home, Source Reference, Questions Filter and detail; `AboutPage` for About). `@id`, `url`, `inLanguage` and `isPartOf` are consistent with the canonical. There is no invented address, rating, review, date, author, breadcrumb, FAQ or Q&A markup. Literal `<` is escaped to `\u003c`.
- **Error pages are clean.** 404 and 502 renders contain no canonical, no Open Graph/Twitter tags and no JSON-LD. The 404 shell also has no `<title>`; that is a minor UX nit, not an indexing risk, because the status code governs.

## 8. Internal linking and crawl discovery

- **Initial HTML contains almost no crawlable links.** On every sampled public page the raw HTML had only three anchors: the logo link to `/` (twice) and an external `https://hamtaa.org/` link. Question lists are rendered from SWR after hydration, and the primary menus use `onClick`/`router.push` handlers rather than `<a href>`. There are no breadcrumb links and no `<h1>` on any public page.
- **No broken crawlable internal links were found.** The legacy targets that exist only in click handlers (`/questions`, `/references`, `/dashboard/*`, `/news`, `/products`) are not emitted as `<a href>` on public pages, so they do not create crawlable 404s. They remain UX debt, not crawl waste.
- **Discovery is sitemap-driven by design.** The static sitemap covers the 12 launch URLs and the question sitemaps cover the retrievable corpus. The practical crawl path is therefore sitemap → canonical page, not homepage → nav → page. This is weaker than a server-rendered link graph but is internally consistent and does not require a navigation redesign in this step.
- **Recommendation for a later content phase:** server-render at least one contextual link block (for example related questions or a static footer index) and add real `href`s to the primary nav. No such change was made here because it would alter the completed SSR/rendering work and the task explicitly excludes navigation redesign.

## 9. Sitemap and robots cross-check

`public/robots.txt` is 65 bytes, identical to the served response, allows all user agents and advertises `https://parsaqa.com/sitemap.xml`. No disallow list is needed: crawl access lets crawlers read the noindex directives on private pages.

| Document | Result |
| --- | --- |
| `/sitemap-static.xml` | 200 XML, 12 unique URLs: `/`, `/aboutus`, `/questions_filter`, `/source_reference` × fa/en/ar, slash-free, query-free, canonical parity, no French/private/legacy URLs |
| `/sitemap.xml` | 200 XML, valid `sitemapindex`: static + fa 1–4 + en 1 + ar 1 = 7 sitemaps |
| `/sitemap-questions/fa/1..4.xml` | 200, 50,000 / 50,000 / 50,000 / 29,068 URLs; fa/5 returns 404 |
| `/sitemap-questions/en/1.xml` | 200, 6,269 URLs |
| `/sitemap-questions/ar/1.xml` | 200, 44,730 URLs |
| `/sitemap-questions/fr/1.xml` | 404 XML (French is not a sitemap target) |

All XML files passed `xmllint --noout`. The fa/en/ar counts sum to 179,068 / 6,269 / 44,730 unique retrievable IDs, which is lower than the API `total_count` because the generator deduplicates overlapping pages by design.

**Operational risk — cold generation latency.** The index and chunks are cached in memory. On a cold process the first `/sitemap.xml` request paged through the API sequentially and exceeded the 180-second client timeout under concurrent audit load; the first fa chunk took 84.9 s, the en chunk 11.4 s, and the ar chunk exceeded 120 s while the API was throttled. Once warmed, `/sitemap.xml` responded in 0.002 s and every advertised chunk in 0.002–0.047 s. This is a Step 1 design property, not a Step 2 regression. It should be handled operationally (warm the caches after deploy and confirm the reverse proxy read timeout) rather than by changing the sitemap strategy here.

## 10. Fixes applied and verification

**No application code was changed in this step.** The fa/en/ar launch surface already satisfies the Step 2 contract on the standalone build. Each candidate change was rejected against the "high-impact, in-scope, no redesign" bar:

| Candidate | Disposition |
| --- | --- |
| French home `/fr` is an empty 200 shell | Product decision: French is excluded from SEO by instruction. `/fr` returns the `_app` translation gate (0 visible text characters, no title or canonical) while `/fr/aboutus` renders. Whether French should be indexed at all must be decided before adding noindex or SSR. |
| Questions Filter is client-only | Explicitly deferred by Step 6A. It has correct raw canonical/hreflang/schema and a 200 status, but only 14–17 characters of visible text before hydration. Adding SSR is out of scope. |
| Cold sitemap index latency | Step 1 strategy is frozen; operational mitigation, not a code change. |
| JS-only navigation / no `<h1>` / no breadcrumbs | Requires a navigation or content redesign; recommend a later content phase. |
| Numeric overflow ID returns 502 | Minor edge; would require touching the completed `getServerSideProps` entry point. No crawlable URL reaches it. |
| 404 page has no `<title>` | Cosmetic; 404 status already prevents indexing. |

Verification run:

- **Production build:** `./node_modules/.bin/next build` compiled successfully and generated 137/137 static pages. (`yarn` is not installed in this environment; the local Next binary was used.)
- **Standalone runtime:** raw HTML checked for 5 route families × 3 locales, 3 detail IDs × 3 locales, 14 private routes, 8 error/edge URLs, filter queries, redirects, robots and all sitemaps. HTML parser counts confirmed one title/description/canonical/JSON-LD per indexable page and none on error pages.
- **Regressions:** `node --test tests/*.test.cjs` → **66 tests, 65 pass, 1 fail**. The sole failure is the pre-existing `source-reference-ssg` assertion "non-SSR pages do not receive ssrFallback", which still expects the homepage (`fa.html`) to have no `ssrFallback`. That expectation predates the approved Phase 5 homepage SSR and is documented in the Phase 5 report; it is not an SEO regression.
- **Working tree:** no SEO files were modified. The only tracked modification is a pre-existing whitespace-only change in `pages/result_search/index.js` (an added blank line); `git diff --check` flags its trailing whitespace. It is unrelated to this audit and was preserved rather than edited.

## 11. Remaining issues, risks and launch assessment

| Issue | Evidence | Impact | Disposition |
| --- | --- | --- | --- |
| `/questions_filter` is a client-only shell | 5.9 KB HTML, 14–17 visible characters, 0 anchors; correct canonical/hreflang/schema | Soft-404/thin-content risk; the page is in the sitemap | Known limitation; SSR deferred. Recheck after hydration on the deployed build. |
| `/fr` home is an empty 200 page | 4.1 KB HTML, 0 visible characters, no title/canonical | Indexable empty duplicate in a configured locale | Product decision required; French is not an SEO target |
| French static metadata is partial | `/fr/aboutus` has a title but no canonical/description/social/schema; `/fr/questions_filter` has no title; `/fr/source_reference` uses the legacy "Poser une question" title | Inconsistent French presentation | Out of scope by the no-French-SEO rule; record for the French decision |
| Sitemap cold-start latency | Index >180 s under load; warm 0.002 s; ar chunk >120 s cold | Crawler/proxy timeout risk after deploy | Operational: warm caches, confirm proxy timeout, recheck the live index |
| Crawlable link graph is tiny | 3 anchors in initial HTML (logo ×2 + external); nav is onClick; lists hydrate client-side | Reliance on sitemaps; weaker discovery and no breadcrumb/h1 context | Future content/navigation phase |
| 21-digit question ID returns 502 | API rejects out-of-int32 input; SSR maps the shape failure to 502 | Theoretical crawl-budget waste | Minor; documented, not changed |
| 404 shell has no title | Raw 404 HTML has no `<title>` | Cosmetic only | Optional future fix |

**Assessment.** For the fa/en/ar launch surface, the standalone artifact passes the Step 2 checks: public pages are indexable with one correct canonical, complete hreflang and one valid JSON-LD graph; private/admin/legacy routes are noindex; trailing slashes and query variants consolidate to canonical URLs; unknown IDs and unknown paths stay 404; error responses carry no misleading canonical or schema; robots.txt and all advertised sitemaps are valid and internally consistent. The open items are the known Questions Filter rendering limitation, the French product decision, the cold sitemap generation time, and the JS-only internal link graph. None of them is a regression from Phase 5 or Step 1.

Deployment is still required before treating these as live guarantees. Phase 6 Step 1 already found that the public host serves HTML at the SEO document URLs; after deployment, recheck raw `robots.txt`, `sitemap.xml`, the static sitemap, the advertised chunks, public canonicals and private noindex on the live responses. No commit or push was made.
