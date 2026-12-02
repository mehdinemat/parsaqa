# SEO Phase 4 · Step 5 · Homepage SSR assessment

## Recommendation

Pre-render the translated homepage and seed the two public lists it already displays. Use Pages Router `getStaticProps` with hourly ISR, following the existing Phase 4 pattern. This produces server-generated HTML while keeping upstream API latency off the normal page request path. The target routes are `/` (default Persian, `fa`), `/en`, and `/ar`. For `fr`, return empty page props before loading translations or calling the API, so the route retains its existing client-rendered behavior. Next.js still generates the French locale variant for the homepage.

This assessment is based on the working-tree source, the installed SWR 2.3.3 implementation, and the documented public API contracts. No live API or current response HTML was sampled. The initial HTML findings below follow from the render path in the source.

## Current rendering and data fetching

`pages/index.js` has no server data function. The existing `pages/_app.js` gates the page tree on client-side i18n readiness when `pageProps.ssrTranslations` is absent. Both language readiness and router language synchronization currently depend on effects. The initial HTML therefore contains the app loading shell, with the animation itself excluded from server rendering. The homepage's `Head`, `MainLayout`, and hero render once that gate opens.

`_app.js` provides the global SWR fetcher. It issues Axios GETs to `${NEXT_PUBLIC_API_BASE_URL}/api/` plus the SWR key and returns the response body (`response.data` in Axios), including the backend's own `data` envelope. The Axios request interceptor reads the browser token and may attach it. Use the separate `fetchPublicApi` for anonymous server GETs. The table describes shapes consumed by the UI or, for unused responses, the limits of what the current reader establishes.

| Method and endpoint | Exact SWR key | Current consumer and response | Server feasibility and scope |
| --- | --- | --- | --- |
| GET `/api/user/public-figure` | `user/public-figure` | Homepage reference carousel maps `body.data.result[]`, using `id`, `full_name`, `image_url`, and `website`. | Public GET already supported by the server helper. Seed the full parsed body after checking `Array.isArray(body?.data?.result)`. |
| GET `/api/user/source` | `user/source` | Homepage source carousel maps `body.data[]`, using `id`, `fa_source_name`, `logo_link`, `source_link`, and `question_count`. | Public GET already supported by the server helper. Seed the full parsed body after checking `Array.isArray(body?.data)`. |
| GET `/api/user/general` | `user/general` | Passes `body.data` as `Header.data`. Header destructures it without reading it. | Public GET. Retain the current client hook and skip the server fetch. |
| GET `/api/user/general/hadis` | `user/general/hadis` | Passes `body.data` as `Header.hadith`. Header destructures it without reading it. | Public GET. Retain the current client hook and skip the server fetch. |
| GET `/api/user/question?lang=<locale>&page=<1-based page>[&categories__id=<categoryId>][&tags__id=<tag>]&size=40` | The exact request suffix starting with `user/question`, in the order shown. Infinite aggregate keys are below. | `useSWRInfinite` reads `body.data.result[]`. The page flattens the results and never renders the list. | Public GET. Skip server fetching because the result contributes no HTML and would add up to 40 questions per page to serialized props. |
| GET `/api/user/question/recommendation/by-user?size=10&is_send_answer=false` | `user/question/recommendation/by-user?size=10&is_send_answer=false` | `Header → SuggestedQuestions → useRecommendedQuestions`. Truthy `body.status` enables reading `body.data.result[]`. The hook picks `other_contents[].text` where `lang__name === locale`, then uses `content` or `title`. | Keep client-side. The endpoint name and bearer-capable client fetcher leave personalization and anonymous availability unresolved. Verify those contracts before considering a shared fallback. |
| GET `/auth-pkg/v1/user/client/my-profile` | `user/client/my-profile` after the token check, otherwise `null` | App-level `UserProvider`, consumed by the homepage header and layout. Its custom fetcher returns the Axios response wrapper. | Requires auth. Keep it client-side with the existing token gate. |
| POST `/api/user/asr` | `user/asr` via `useSWRMutation` | Header invokes it after recording and mono WAV conversion. Sends multipart `file` named `voice.wav` and extracts the transcript from the JSON response. | User-triggered mutation. Keep it client-side with no fallback. |

The public list URLs carry no language, page, or size query. In particular, preserve the current Persian source-name field on English and Arabic pages. `ResultSearch` and the question cards are imported but never mounted by the homepage. The AI action navigates to `/profile` with query parameters. These paths introduce no further homepage data requests.

### Exact fallback contract

Pass the existing `_app.js` provider an `ssrFallback` map of successful, shape-checked payloads with their original status and pagination metadata intact:

| `ssrFallback` key | Value |
| --- | --- |
| `user/public-figure` | Full JSON body with `data: { result: [...] }` |
| `user/source` | Full JSON body with `data: [...]` |

An empty array is valid. Omit the key for a network error, non-2xx response, invalid JSON, or malformed body. The browser can recover through the existing SWR request and retries. With one valid response, the other carousel can still render immediately.

For reference, if the question feed later becomes visible, its unfiltered page-one aggregate keys from installed `swr/infinite` `unstable_serialize(getKey)` are:

- `$inf$user/question?lang=fa&page=1&size=40`
- `$inf$user/question?lang=en&page=1&size=40`
- `$inf$user/question?lang=ar&page=1&size=40`

An aggregate fallback value would be `[firstPageBody]`, with `firstPageBody.data.result` an array. Use the same key generator on both sides and derive the aggregate key with the serializer. Page cache entries are distinct from the aggregate. A flat page-one fallback alone cannot seed the infinite hook. Current first render starts with empty `categoryId`, so the query adapter's default `category_id=28` does not emit `categories__id=28`. A nonempty `tag` changes the first page key, and has its own aggregate key. None of these keys belongs in the Step 5 fallback.

## SSR feasibility and browser dependencies

- Homepage and layout token access, DOM listeners and scroll logic stay inside effects or event handlers. Header's intersection observer, typing animation, audio decoding and logout run after mount or on interaction. `window.open` in carousel handlers likewise executes on click. The PWA listener checks for `window` at module load. The shared app's service worker registration runs in an effect.
- The recorder is imported normally. Its `"use client"` directive does not make it browser-only in Pages Router. It constructs the WaveSurfer record plugin in a render-time `useMemo`; verify import, construction and render under Node in the actual Next production bundle. If server rendering fails there, isolate only the recorder with a client-only dynamic boundary and keep the existing ref behavior if needed. Keep the hero and its text server-renderable.
- Chakra breakpoint/media-query defaults, the Next query adapter, and react-slick's responsive settings affect first render and hydration. Verify base markup, especially the two newly server-rendered carousels. Use deterministic initial values if the homepage exposes a mismatch. Existing Lottie imports already use `ssr: false`.
- Server GETs execute concurrently through `components/lib/serverApi.cjs` with no bearer, cookies, forwarded request headers, or request query state. Use the existing 30-second per-request generation budget applied to these two endpoints in Phase 4, where concurrent generation had exceeded the helper's 8-second default. A build or regeneration still depends on upstream latency. The helper clears its abort timer after response headers, so that budget does not bound a stalled response body. Failed responses omitted from a successful ISR render can leave the corresponding carousel absent from raw HTML until the next successful refresh. Client recovery still applies.
- Keep the existing i18n and document infrastructure. Use `getLocaleTranslations(locale)` from `components/lib/ssrTranslations.cjs` to return the matching `ssrLocale` and `ssrTranslations`. Load them outside the API failure handling so translation deployment defects surface. `_app.js` creates a page-scoped synchronous i18next instance with `createLocaleI18n`, bypasses the legacy language gate, and uses the same resources for hydration. `_document.js` already derives `lang` and direction from the Next locale. Verify the production artifact contains the locale JSON for standalone rendering and regeneration.

## SEO effect and behavior preservation

With translation props, raw HTML can include the localized title and hero copy, about text, feature and AI copy, FAQ headings, contact copy, and footer. Check representative FAQ answer text in the initial response as well, since the panels start collapsed. List fallback adds server-rendered reference and source names when the API returns entries. Suggested question titles remain absent from raw HTML in this scope. The existing suggestion rows and carousel navigation controls rely on click handlers, so rendering their text on the server does not itself create crawlable destination links. The infinite question feed and the general/hadith payloads currently supply no rendered content.

Keep the homepage's existing conditional carousel rendering, SWR keys, revalidation, retries, and providers. Valid fallback data lets the carousels paint even during client revalidation. A missing fallback key keeps the existing behavior of hiding that carousel until data arrives. The suggestions section retains its spinner, error and empty states. If recommendations are later approved for anonymous shared rendering, use the exact key above and the complete validated body with truthy `status` and array `data.result`. Adjust the suggestions loader to check for missing data as well as `isLoading` at that point, since SWR 2.3.3 can report loading with fallback data during revalidation.

Keep the infinite hook's current keying, `keepPreviousData`, and stop condition when the preceding page's result is empty. No rendered homepage load-more control invokes `setSize`. Preserve existing search query updates, carousel click routing, sign-in hydration, and ASR behavior.

## Implementation plan and required files

1. **`pages/index.js` only.** Add `getStaticProps`, restrict translated pre-rendering to `fa`, `en`, and `ar`, and reuse the Phase 4 translation and public API helpers.
2. Fetch the two lists with `Promise.allSettled`; shape-check the bodies independently. Return `{ props: { ssrLocale, ssrTranslations, ssrFallback }, revalidate: 3600 }` for the three target locales and `{ props: {} }` for French.
3. Exercise the production render and hydration before adding any compatibility patch. A demonstrated WaveSurfer issue would require a narrowly scoped change at the recorder boundary in `components/home/header.js` or `components/home/VoiceRecorder.js`. The baseline plan requires no shared infrastructure, backend, or other page edits.

## Validation checklist

- [ ] Build with the repository's Next.js 15.2.0 setup. Serve the production build and inspect the actual response HTML for `/`, `/en`, and `/ar` with JavaScript disabled. Confirm HTTP 200, localized title and representative hero, about, feature, FAQ and footer text in markup outside `__NEXT_DATA__`, plus correct `lang` and document/body direction.
- [ ] Confirm each valid list contributes names to rendered HTML and its exact fallback key contains the full response envelope. Confirm no auth, profile, ASR, recommendation or unused feed payload is serialized. Verify French returns its existing shell with no new server API calls or translation props.
- [ ] Simulate an upstream timeout, non-2xx response, invalid JSON, and malformed shape independently for each list. Confirm translated markup and any healthy carousel still render, the failed key is absent, client SWR can populate it, and successful regeneration restores raw HTML. Check a valid empty response separately.
- [ ] Open direct loads and navigate among locales in a browser. Check for hydration warnings, mobile and desktop carousel layout and interactions, and correct language during locale switches. Verify the server executes only the two intended anonymous GETs, including on regeneration.
- [ ] Confirm the suggestions spinner, error, empty, and success states, question click navigation, list click routing, and search/AI and voice interactions. Check logged-out and logged-in behavior, including the profile request remaining token-gated. Compare the infinite feed's page-one key on the default URL and a tagged URL against existing behavior.
