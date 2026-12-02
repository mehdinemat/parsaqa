# SEO Phase 4 · Step 5 · Homepage SSR/ISR implementation

## Files changed

- `pages/index.js` adds localized static generation, SWR fallback, and failure handling for ISR. It passes the translated title to `Head` as one string. The first production response had an empty title when the existing JSX supplied multiple children.
- `components/home/header.js` renders each homepage logo as a single Chakra link backed by Next Link. Production Chrome reproduced a hydration error, and React's development diagnostics identified the existing nested anchors. The single-anchor markup keeps the original destinations, images and responsive dimensions.
- `docs/SEO-PHASE-4-STEP-5-IMPLEMENTATION-REPORT.md` records the implementation and validation.

## Rendering and fallback

The homepage uses Pages Router `getStaticProps` and `revalidate: 3600` for `fa`, `en`, and `ar`. It reads locale resources through `getLocaleTranslations` and passes `ssrLocale`, `ssrTranslations`, and `ssrFallback` to the existing app providers. French returns `{ props: {} }` immediately and continues through the existing client translation gate.

The server uses the existing `fetchPublicApi` with a 30-second request timeout option. It sends two parallel anonymous GETs and settles them independently. Valid responses go into fallback as the complete parsed JSON envelope, including status and pagination metadata.

| Public API path | Exact SWR key | Shape guard |
| --- | --- | --- |
| `/api/user/public-figure` | `user/public-figure` | `Array.isArray(body?.data?.result)` |
| `/api/user/source` | `user/source` | `Array.isArray(body?.data)` |

A valid empty list is cacheable. Initial generation omits a rejected or malformed response and includes the other list if available. When Next.js reports a stale or on-demand regeneration, the page throws if either list fails validation or fetching. Next.js keeps the previous generated HTML and page data and can publish new data once both requests succeed.

The homepage keeps the existing SWR fetchers and revalidation behavior. The infinite question feed, general and hadith requests, recommendations, token-gated profile, and ASR remain client-side. WaveSurfer rendered successfully in the production artifact with its existing import and initialization. The shared Phase 4 helpers, routing policy and completed pages were left as they were.

## Clean build and standalone HTML

A clean Next.js 15.2.0 production build in an isolated workspace copy compiled successfully and generated **137/137 pages**. The standalone `node server.js` process ran with the Dockerfile asset layout, including `public/` and `.next/static/`. A loopback fixture API supplied controlled responses for these checks. The existing test suite passed **55/55**.

| Route | HTTP | HTML language and direction | Raw title |
| --- | --- | --- | --- |
| `/` | 200 | `fa`, RTL | پارسا \| صفحه اصلی |
| `/en` | 200 | `en`, LTR | Parsa \| Main Page |
| `/ar` | 200 | `ar`, RTL | بارسا \| الصفحة الرئيسية |
| `/fr` | 200 | `fr`, LTR | Client-rendered shell with empty page props |

The three target responses contained localized hero, About, features, FAQ question and footer text after removing scripts and styles from the raw HTML. Both carousel names were in the rendered markup after the successful API run. The serialized fallback contained the original response envelopes and only the two expected keys. The French route loaded its content after hydration. Standalone smoke checks confirmed existing locale props on `/aboutus` and `/source_reference` and raw `noindex, nofollow` on `/profile`, `/login`, and `/admin_dashboard/login`.

## API failure and recovery tests

| Scenario | Result |
| --- | --- |
| Clean build with references returning HTTP 503 | All three target routes served HTTP 200 with the source carousel and only `user/source` in fallback. |
| Compiled page invoked for initial generation with sources returning HTTP 503 | Kept the full reference envelope, omitted sources, and returned a 3,600-second interval. |
| Successful regeneration after partial build | All three routes published both lists. |
| On-demand regeneration with HTTP 503, malformed source shape, or invalid reference JSON | The regeneration request returned HTTP 500. Ordinary requests retained the previous HTML and both fallback payloads. |
| Time-based regeneration with sources returning HTTP 503 | Aging the generated Persian HTML past its 3,600-second interval produced `x-nextjs-cache: STALE`. The background regeneration failed, and the next ordinary request returned the same HTML with both prior lists. The production interval stayed at 3,600 seconds. |
| Both APIs return valid empty arrays | The empty envelopes replaced the previous lists in a successful regeneration. A later successful regeneration published new entries. |

## Browser checks and remaining limits

- Headless Chrome verified hydration and locale direction for all four homepage routes. Final direct homepage loads produced no hydration errors or console warnings. The English desktop load issued one SWR GET per seeded list for the existing mount revalidation and no anonymous profile request. There were no duplicate browser GETs for either seeded list.
- The 1,440-pixel desktop check exercised the reference carousel. The 390-pixel mobile check confirmed the carousel tracks, no horizontal body overflow, and the source carousel link. Both links passed the expected ID to the localized filter route.
- Suggested questions loaded and a fixture suggestion opened its localized question route. A logged-in fixture triggered one profile GET with a bearer header. The fake microphone recorded audio, triggered one multipart ASR POST, and populated the search field with the fixture transcript. The AI action sent that text to the localized profile route.
- Live API availability, real-account authentication, physical microphone input, and the downstream AI response stream were outside the fixture test. The downstream profile page logged a fixture CORS/stream error after the AI navigation completed. Separate development-only diagnostics included existing React prop/key warnings, a Framer Motion deprecation and a Next HMR warning.
- The mock exercised HTTP failures, invalid JSON, malformed envelopes, valid empties and recovery. It did not exercise a transport timeout or a stalled response body.
