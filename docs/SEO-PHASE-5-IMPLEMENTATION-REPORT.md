# SEO Phase 5 · Technical launch readiness

## Implementation

The launch routes now emit a single title, page-specific description, canonical, Open Graph metadata and Twitter Card metadata for Persian, English and Arabic. The metadata is available in the first HTML response. The Questions Filter head is rendered by the app shell while the existing language-loading gate still defers the page content to the browser.

| Route | Title and description basis |
| --- | --- |
| `/` | Localized title from the visible intelligent Q&A network heading. Description from the translated footer's description of Parsa's multilingual Islamic Q&A search. |
| `/aboutus` | Localized About Parsa title and descriptions based on the page's explanation of finding similar questions and organizing them using natural language processing and deep learning. |
| `/questions_filter` | Localized Questions title and descriptions of the source, reference, and tag filters. |
| `/question_answer/[id]` | Actual question title from the requested locale, with the original question or API title/content as fallback. The description uses the first answer excerpt when it is in the requested locale or its language is unspecified, and otherwise uses the question text. Missing answers also fall back to question text. |
| `/source_reference` | Localized Sources and References title and descriptions of browsing the lists and following their source and reference filters. |

Open Graph carries the title, description, URL, website type, site name, locale, supported alternate locales and image details. Twitter carries a large-image card, title, description, image and alt text. Unsupported French variants retain their legacy metadata behavior.

## Canonicals and language alternates

- The origin is `https://parsaqa.com`. Persian is unprefixed, and English and Arabic use `/en` and `/ar`. The Persian root retains its slash. The localized roots and non-root URLs omit trailing slashes.
- Each Questions Filter variant canonicalizes to the query-free route in its own locale. Hreflang also points to the query-free equivalents. Query parameters still work in the browser. This consolidates signals without changing indexing directives. A canonical is a hint, so it does not guarantee that search engines will exclude every filtered URL.
- The four route families with locale-independent paths advertise their three verified language equivalents plus a Persian `x-default`. For a question, locale evidence comes from nonempty question translations and the API's origin language. A requested locale with no question translation canonicalizes to the verified origin or, when the origin is unavailable for SEO, the first supported evidenced locale. If Persian is absent, `x-default` uses an evidenced alternative. With no locale evidence, the helper emits no alternate set. No alternate points to French.
- Detail responses preserve the existing 404 for an unknown ID and 502 on an upstream question failure. Those responses omit question canonicals, social metadata and JSON-LD. The old query-style question route stays noindex. No sitemap generation or robots rules changed. [Google localized URL guidance](https://developers.google.com/search/docs/specialty/international/localized-versions)

## Structured data and image

Each canonical launch page emits one JSON-LD graph with Organization, WebSite and WebPage nodes. About uses the more specific AboutPage type. The graph uses the visible Parsa identity, the verified brand image and page-specific text. A noncanonical question variant omits the graph to avoid describing the canonical page with metadata from a different locale. JSON serialization escapes literal less-than signs, which prevents embedded strings from closing the script element.

The inspected pages had no visible breadcrumb trails. The homepage FAQ copy and question detail format do not by themselves establish rich-result eligibility. The detail UI includes a signed-in answer form, but this phase did not verify how submitted answers become public on a given question or which supported routes expose the complete required content. No BreadcrumbList, FAQPage, QAPage, or question-rich-result schema was added. [Google Q&A structured-data requirements](https://developers.google.com/search/docs/appearance/structured-data/qapage)

The existing Parsa wordmark at `public/parsaxl.png` is a 1401 × 573 PNG. Its absolute production URL returned HTTP 200 with `image/png`. A range read of the production PNG header confirmed the same dimensions. The standalone server returned the same path, content type and dimensions. It is a wide transparent wordmark, so social platforms may crop or composite it differently. No new image asset was created. [Public preview image](https://parsaqa.com/parsaxl.png)

## Files changed

| File | Change |
| --- | --- |
| `components/seo/siteMetadata.cjs` | Production URL normalization, canonical and alternate selection, social metadata, and safe JSON-LD assembly. |
| `components/seo/publicPageMetadata.js` | Localized metadata assembled from existing translation keys and route-specific descriptions. |
| `components/seo/PageSeo.js` | Shared Next Head renderer for launch metadata. |
| `components/seo/metaText.cjs` | Existing text helper now handles out-of-range numeric entities without throwing. |
| `components/seo/questionAnswerSsr.cjs` | Reuses shared metadata and sanitizer helpers and selects detail text and verified locale equivalents. |
| `pages/index.js`, `pages/aboutus/index.js`, `pages/source_reference/index.js` | Replace existing title markup with the shared head. |
| `pages/question_answer/[id]/index.js` | Replaces the existing detail metadata tags with the shared head. |
| `pages/_app.js`, `pages/questions_filter/index.js` | Supplies Questions Filter metadata during the app loading shell and after hydration. |
| `docs/SEO-PHASE-5-IMPLEMENTATION-REPORT.md` | Records the changes and verification. |

## Build and verification

- Next.js 15.2.0 production build compiled successfully and generated **137/137 static pages** in an isolated copy. The final standalone process ran with the Dockerfile's `public/`, `.next/static/`, and `node server.js` layout.
- HTTP responses for all five route families in fa, en and ar passed raw HTML checks for titles, descriptions, normalized canonicals, locale-specific social fields, hreflang, and one parseable JSON-LD graph on canonical pages. The HTML parser verified tag counts and checked content outside scripts. Homepage, About Us, Source Reference and detail markup still rendered actual page content. Questions Filter still returned its client gate with query-independent raw metadata.
- The standalone app used controlled API fixtures. A multilingual detail ID rendered in all three languages. A second ID omitted a blank Arabic translation from its alternates and set its Arabic variant's canonical to Persian, with a meaningful original title. Localized detail descriptions fell back to the question when the answer language differed. Unknown and unavailable question variants retained HTTP 404 and 502.
- Private-route smoke checks included `/login`, `/en/profile`, `/ar/admin_dashboard/login`, and the legacy query-style question route. All emitted `noindex, nofollow`. The existing robots and static sitemap responses remained available. The five French variants emitted no new social tags, language alternates or schema graph.
- All 12 static-route language URLs independently returned HTTP 200 at their exact production paths. The new metadata was verified on the standalone artifact. The live checks confirmed URL and asset availability.
- The regression suite passed **65 of 66** checks, including all **11 metadata tests**. The sole failure is an existing Source Reference backward-compatibility assertion that still expects the homepage to have no `ssrFallback`. That expectation predates the approved Step 5 homepage implementation. The final raw HTML verified the homepage's expected seeded lists. `git diff --check` passed.

## Remaining items

Questions Filter results and pagination still require JavaScript. Detailed answer and hreflang verification used controlled fixtures, so the rollout check should include representative production question IDs and their currently available translations. After deployment, confirm the production reverse proxy serves the updated HTML for each locale and that social previews render the existing wordmark acceptably. The metadata requires no new application environment variables or manual tag configuration.
