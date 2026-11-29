  # Phase 4 — Step 1: Public Pages SSR Assessment

  **Date:** 2026-11-24
  **Branch:** `develop`
  **Scope:** Assess SSR feasibility for the 5 public pages (`/`, `/aboutus`, `/questions_filter`, `/question_answer/[id]`, `/source_reference`). No code modified in this step.
  **Status:** Assessment complete — recommendations only, no implementation.

  ---

  ## 0. Findings Summary

  ### 0.1 The decisive constraint: `_app.js` renders a loading spinner on the server

  `pages/_app.js` blocks ALL page rendering behind two client-side-only conditions:

  ```js
  const [isLanguageSet, setIsLanguageSet] = useState(false);          // set only in useEffect (client)
  const { ready } = useTranslation();                                 // see i18n note below
  const isLoading = !isLanguageSet || !ready;
  if (isLoading) return <Center h={"100vh"}><Lottie ... loading .../></Center>;
  ```

  - `isLanguageSet` is set **only** inside a `useEffect`. On the server, effects never run, so the SSR HTML for **every route in the entire app is the loading spinner** (plus the Phase 1/2 noindex `<meta>`), not page content.
  - `ready` from `react-i18next` stays `false` during SSR because translation resources are loaded **client-side** via `i18next-http-backend` (`loadPath: '/locales/{{lng}}/translation.json'` — a relative URL that resolves on the browser, not on the Node server).

  Consequences for SSR:
  - Even if a page adds `getServerSideProps` today, its content would NOT be in the server HTML, because `_app` returns the spinner before `Component` ever renders.
  - All five pages rely on `useTranslation()` for their text content. Server HTML would show translation keys unless translations are loaded server-side.
  - **Any SSR implementation must first relax the `_app` gate** (see §7) — e.g., treat SSR as "language set" and load the locale's `translation.json` on the server (read from `public/locales/` or use an i18next server backend).

  ### 0.2 The second constraint: the shared SWR fetcher uses `localStorage` at request time

  `components/lib/api.js` installs an axios **request interceptor** that reads `localStorage.getItem("token")` on every request. `localStorage` does not exist in Node, so calling the existing `fetcher`/axios inside `getServerSideProps` would throw `localStorage is not defined`.

  Any server-side fetch must NOT go through the shared axios fetcher. Reuse the server-safe pattern already proven in `components/seo/sitemap.js` (global `fetch` with `AbortSignal.timeout`, no auth header, built URL `process.env.NEXT_PUBLIC_API_BASE_URL + '/api/' + path`).

  ---

  ## 1. Per-Page Current Data-Fetching Method

  | Page | File | Data source | Fetching method | Content in SSR HTML today? |
  |---|---|---|---|---|
  | `/` | `pages/index.js` | 5 SWR keys (see §2) | Client-only `useSWRInfinite` + `useSWR` | **No** — `_app` spinner |
  | `/aboutus` | `pages/aboutus/index.js` | None (all content is `t()` translation strings + hardcoded JS arrays/images) | Client-only `useTranslation` | **No** — `_app` spinner |
  | `/questions_filter` | `pages/questions_filter/index.js` | 4 SWR keys (see §2) | Client-only `useSWR` | **No** — `_app` spinner |
  | `/question_answer/[id]` | `pages/question_answer/[id]/index.js` | 6 SWR keys + streaming translate (see §2) | Client-only `useSWR` / `useSWRMutation` | **No** — `_app` spinner |
  | `/source_reference` | `pages/source_reference/index.js` | 3 SWR keys (see §2) | Client-only `useSWR` | **No** — `_app` spinner |

  All pages go through `SWRConfig` (in `_app`) with the global `fetcher = axios.get(baseUrl + url)` from `components/lib/api.js`.

  ---

  ## 2. Exact API Endpoints, Params, Response Shapes, Auth

  Base URLs (`components/lib/api.js`, baked at build time from `.env` `NEXT_PUBLIC_API_BASE_URL`):

  ```
  baseUrl      = NEXT_PUBLIC_API_BASE_URL + '/api/'          → https://api.t.parsaqa.com/api/
  baseUrlUser  = NEXT_PUBLIC_API_BASE_URL + '/auth-pkg/v1/'  → https://api.t.parsaqa.com/auth-pkg/v1/
  ```

  All endpoints below are under `baseUrl` (`/api/`) unless noted. Public GETs carry no auth and worked with `HTTP 200` in Phase 3 live validation; the axios interceptor adds `Authorization: Bearer <token>` only when the token exists in `localStorage`.

  | # | Endpoint (path) | Params | Used by | Response shape (as consumed) | Auth |
  |---|---|---|---|---|---|
  | 1 | `user/question` (list) | `lang={fa\|en\|ar\|fr}`, `page`, `size` (40 on `/`; 10 default on filter), optional `categories__id`, `tags__id`, `source_id`, `public_figure_id`, `search`, `search_type`, `type`, `order_by`, `model`, `source` | `/`, `/questions_filter` | `{ status: true, data: { total_count, result: [ { id, title, content, other_contents[], categories[], tags[], created_at, ... } ] } }` — **public** | optional bearer |
  | 2 | `user/question` (detail) | `id` | `/question_answer/[id]` | same shape; `data.result[0]` is the question | public |
  | 3 | `user/question/answer` | `question_id` | `/question_answer/[id]` | `data: [ { id, content, lang, source, source_link, created_at, ... } ]` (array, usu. >1) | public |
  | 4 | `user/question/similar-questions` | `id` | `/question_answer/[id]` | `data.result` | public |
  | 5 | `user/general` | — | `/` | `data` (hero/site content) | public |
  | 6 | `user/general/hadis` | — | `/` | `data` (hadith slider) | public |
  | 7 | `user/source` | optional `size` (`size=100` on filter, `size=10` on q/a) | `/`, `/questions_filter`, `/source_reference`, `/question_answer` | `data: [ { id, fa_source_name, logo_link, source_link, question_count } ]` (array, NOT `.result`) | public |
  | 8 | `user/public-figure` | — | `/`, `/questions_filter`, `/source_reference` | `data.result: [ { id, full_name, image_url, website } ]` | public |
  | 9 | `user/category/tag` | `name__icontains`, `size` | `/questions_filter` (size=50), `/source_reference` | `data.result: [ { id, name } ]` | public |
  | 10 | `user/action` | `table_id`, `table_type` (`question`/`answer`), `type_param` (`like`, `comment`, `save_message`) | `/question_answer/[id]` | `data.result` | **requires token** (noindex/private interplay — see §5) |
  | 11 | `user/general/translate` (POST, **streaming** SSE) | body `{ text, input_lang, output_lang }`, auth header | `/question_answer/[id]` (on-demand when answer `lang != locale`) | streamed `data:` JSON chunks `{ token }` / `[DONE]` | **requires token** |
  | 12 | `user/question/answer` (POST) | query `?question_id=`, body `{ content, lang }` | `/question_answer/[id]` (submit answer form) | — | **requires token** |
  | 13 | `user/action` (POST/PATCH, comments/likes) | query params + body | `/question_answer/[id]` | — | **requires token** |
  | 14 | `user/client/my-profile` | — | `/` (via MainLayout), others | `dataMe` | **requires token** (SWR key is `null` when logged out) |

  Notes:
  - Endpoint #1 was live-verified in Phase 3 (`lang`, `page`, `size`; `size` honored up to 10,000; totals fa=281,674 / en=8,223 / ar=69,308 / fr=0). Endpoints #3/#7/#8 shapes are taken from the page code as consumed.
  - Endpoints #10–12 are write/auth flows — SSR should **not** call them; they stay client-only.
  - Endpoint #14 lives under `baseUrlUser` and is gated on `isUserLogin` (from `localStorage`), so it's effectively client-only.

  ---

  ## 3. SSR Feasibility & Potential Problems (per page)

  ### 3.1 `/aboutus` — **Easiest. No API at all.**
  - Content is `t()` strings + 3 hardcoded card objects + `<AboutUsCard />` (static markup). Zero network calls.
  - SSR approach: `getStaticProps` (or none) + server-side translations → all text lands in HTML. `dir`/layout handled by MainLayout (already locale-aware via `router.locale`, only `en` is LTR).
  - Problems: none API-wise. The only blockers are the **global** ones from §0 (`_app` gate, i18n on server).
  - **Note:** `components/aboutus/header.js` should be checked for browser-only code before SSR (it did not match the data-fetching grep, but may still touch `window`). Low risk.

  ### 3.2 `/source_reference` — **Easy-to-moderate. Static-feeling data lists.**
  - Depends on: `user/source` (#7, array), `user/public-figure` (#8, `.result`), `user/category/tag` (#9, initial tag list). All public.
  - SSR approach: `getStaticProps` + `revalidate` (ISR) is a good fit — the lists of منابع/مراجع change rarely, and the page has no meaningful query-param variants. Tag search stays client-side (SWR refetch on input).
  - Problems: response shapes differ (`data` array vs `data.result`) — the SSR helper must mirror each exactly. The sorting `<Select>` on the page is currently decorative (three "جدیدترین" options), so it adds no query-state to preserve.

  ### 3.3 `/` (home) — **Moderate. Highest value + most concurrent calls.**
  - Depends on: `user/question` (page 1, `size=40`, locale + optional filters from query), `user/general` (static site content), `user/general/hadis`, `user/source`, `user/public-figure`. This is the only page that also exercises `useSWRInfinite` (load-more / infinite scroll).
  - SSR approach: `getServerSideProps` — read `context.query` (category/tag/search filters) + `context.locale`, fetch: question page 1 + general + hadis + source + public-figure, seed SWR fallback so the SSR HTML contains the hero, sliders and the first page of questions.
  - Problems:
    - Infinite scroll pagination: SSR only renders page 1; `useSWRInfinite` continues client-side from the cached page 1. Acceptable for indexing (crawlers get the first N questions + all static sections).
    - Query-param variants (search/semantic/ai filter combos) multiply server calls; keep `getServerSideProps` scoped to rendering *a* first page using current query, and let the client refetch on filter change (current behavior).
    - `handleClickAiSearch` pushes to `/profile` (auth flow) — client-only, untouched.

  ### 3.4 `/questions_filter` — **Moderate. Query-driven list.**
  - Depends on: `user/source?size=100` (#7), `user/public-figure` (#8), `user/category/tag?name__icontains=&size=50` (#9), and `user/question?lang&page&source_id&public_figure_id&tags__id` (#1, defaults `size=10`).
  - SSR approach: `getServerSideProps` — build the same question query from `context.query` (source_id / public_figure_id / tags__id / filter), fetch page 1 questions + the filter lists. Seed SWR `fallback`.
  - Problems:
    - `page` is a pure client useState starting at 1; server renders page 1 and hands off to `Pagination`. Subsequent pages stay client-side (they're pagination traffic, not organic entry points).
    - The preselected source/reference **card** needs the matched item from `user/source`/`user/public-figure` (already fetched lists — the find is by `id`, cheap).
    - `router.isReady`-based state sync (exists for hard refreshes) becomes simpler once query drives SSR, but must be handled so hydration doesn't visibly reset filters.

  ### 3.5 `/question_answer/[id]` — **Moderate-to-high. The big SEO win.**
  - Depends on: `user/question?id` (#2), `user/question/answer?question_id` (#3), `user/question/similar-questions?id` (#4), `user/source?size=10` (#7). Comments/likes (#10) and translate (#11) are auth+client-only.
  - SSR approach: `getServerSideProps` keyed on `[id]` (ideally with `notFound: true` when API returns no question for that id) — fetch question + all answers + similar + sources, seed SWR fallback. This is the page the whole Phase 3 sitemap (~220k+ URLs) points at, so it's the highest-priority target.
  - Problems:
    - **Answer language vs locale:** the page renders the answer whose `lang == locale`; when it isn't, it currently calls the **streaming translate POST** (#11, token-required) to show a translated answer. SSR must NOT run the translate stream. Recommendation: SSR renders the question's localized title (`other_contents.find(lang__name == locale).text`) and the raw first answer's content (or the answer matching `locale` when present); the AI translate stays a client-side enhancement. This is the single most important behavioral decision for this page.
    - `<Head>` title uses `dataQuestion.result[0].title||content` — SSR finally gives real per-question `<title>` values (currently empty in SSR HTML).
    - `moment-jalaali` date formatting is pure JS (SSR-safe); `window.open` links and the answer form are event handlers (SSR-safe — they just never fire on the server).
    - Validation of the *id*: out-of-range ids (e.g. sitemap URLs for deleted questions) should `notFound`/redirect rather than return 200, mirroring the Phase 3 404 discipline.

  ---

  ## 4. Locale Handling & SSR

  - Next.js built-in i18n (`next.config.mjs`): `locales: ["fa","en","fr","ar"]`, `defaultLocale: "fa"`, `localeDetection: false`. URLs: `fa` unprefixed (`/`, `/aboutus`), others prefixed (`/en/aboutus`, ...). Phase 3 validation confirmed users can reach `/en/aboutus`, `/ar/aboutus`, `/fr/aboutus`.
  - `_app` syncs `router.locale` → `i18n.changeLanguage(router.locale)` (client effect) and calls `getTheme(locale)` (server-safe: `locale` comes from `router`, available during SSR). `dir` is set per-page/MainLayout from `locale` (`en` → LTR, else RTL) — this already works server-side.
  - **What SSR must do to preserve locale:**
    1. In `getServerSideProps({ locale })` / `getStaticProps({ locale })`, use `context.locale` (Next guarantees the correct locale from the URL).
    2. Load that locale's `public/locales/{locale}/translation.json` **on the server** (fs read inside `getStaticProps/getServerSideProps`, or an i18next server backend) so `t()` returns real strings, not keys.
    3. Pass translations into `pageProps` (e.g., `pageProps._t` for the page tree, or configure a per-request i18n instance) so the server-rendered tree hydrates without a visible language switch.
  - `fr` has translation.json but 0 questions and no real French content (Phase 3) — SSR the shell/content normally; question data for `fr` will simply be empty from the API.

  ---

  ## 5. Browser-Only Dependencies That Can Break SSR

  | Dependency | Where | Status / SSR fix |
  |---|---|---|
  | `localStorage.getItem("token")` inside axios request **interceptor** (module-installed) | `components/lib/api.js` | **Breaks any server fetch through `fetcher`/axios.** Server-side code must not use this fetcher; reuse the plain `fetch` pattern from `components/seo/sitemap.js` or guard with `typeof localStorage === "undefined"` |
  | `localStorage` reads in `useEffect` (login flag on `/`, `/questions_filter`, `/question_answer`, MainLayout) | pages + `mainLayout.js` | Safe: effects don't run on server. Keep as-is |
  | `localStorage` in `AdminAuthGuard` (wraps every page in `_app`) | `components/base/adminAuthGuard.js` | Client-only (inside `useEffect`); SSR renders `isAdminRoute=false → children` — safe |
  | `useUser()` / `UserProvider` — `localStorage` + `user/client/my-profile` | `context/UserContext.js` | Client-only; SWR key is `null` when logged out on server → no server call. Safe |
  | `window`/`document` in `useEffect` (scroll listeners, `scrollTo`, `window.open` handlers) | `mainLayout.js`, `pages/index.js`, `slider.js`, `sliderSource.js`, `question_answer/[id]` | Safe — effects/handlers don't run on server |
  | `navigator.serviceWorker.register` | `_app.js` | Client-only effect — safe |
  | `window.AudioContext` in `components/home/header.js` (voice search) | child of `/` | In an effect/event path — verify it's not called during render before SSR rollout of `/` |
  | `lottie-react` (`ssr: false`) | `_app.js` loading screen | Already `ssr:false` — safe |
  | `useQueryParams` / `NextAdapter` | `/`, `mainLayout.js` | Router-backed; SSR renders initial values from the query — generally safe, but verify hydration (`shallow`) after SSR lands |
  | `moment-jalaali` | `/question_answer/[id]` | Pure JS — server-safe |

  ---

  ## 6. Recommended Implementation Order (by SEO impact / complexity)

  | Priority | Page | Why | Recommended approach | Complexity |
  |---|---|---|---|---|
  | **P1** | `/question_answer/[id]` | Sole content target of all sitemap question URLs (~220k+); title/answer currently absent from SSR HTML | `getServerSideProps` (id-scoped, `notFound` on missing); SSR question + first answers + similar; keep translate/comments client-side | High |
  | **P2** | `/` | Homepage + latest questions + all sliders; the site's front door and the other sitemap entry point | `getServerSideProps` (question page 1 + general + hadis + source + public-figure) | Medium |
  | **P3** | `/source_reference` | Lists of منابع/مراجع — easy, self-contained, useful index | `getStaticProps` + ISR `revalidate` | Low–Medium |
  | **P4** | `/questions_filter` | Query-param list page; many filter-variant URLs exist from internal links, but finite SEO value vs pagination | `getServerSideProps` (query → question page 1 + filter lists) | Medium |
  | **P5** | `/aboutus` | Pure marketing/static; highest complexity-to-value ratio is lowest (trivial), but SEO value is low (thin content) | `getStaticProps` + server i18n | Very Low |

  **Sequencing rationale:** land the shared SSR plumbing first (§0.1 `_app` gate + server i18n + §0.2 server-side fetch helper), then apply it page-by-page in P1→P5 order. P5 (`/aboutus`) is a good first *vertical slice* (no API) to validate the plumbing cheaply before P1.

  ---

  ## 7. Files That Would Need Modification in the Next Step

  **Shared plumbing (required before any page renders content on the server):**
  1. `pages/_app.js` — relax the `isLoading` rendering gate so pages render during SSR (e.g., `typeof window === "undefined" ? ready-as-server-true : …` pattern) while keeping the noindex head + spinner on the client pre-hydration path.
  2. i18n on the server — `i18n.js` and/or a per-request i18n setup: load `public/locales/{locale}/translation.json` server-side and pass translations via `pageProps` (no new deps needed; fs read or a small server-loader; do **not** add an npm i18n backend unless needed).
  3. `components/lib/api.js` — add an SSR-safe server fetch helper (or export the plain-fetch pattern from `components/seo/sitemap.js`) that builds `baseUrl + path` + optional lang without touching `localStorage`. Do **not** change the existing client axios fetcher.

  **Per page:**
  4. `pages/question_answer/[id]/index.js` — add `getServerSideProps` (§3.5).
  5. `pages/index.js` — add `getServerSideProps` (§3.3).
  6. `pages/source_reference/index.js` — add `getStaticProps` + `revalidate` (§3.2).
  7. `pages/questions_filter/index.js` — add `getServerSideProps` (§3.4).
  8. `pages/aboutus/index.js` — add `getStaticProps` (translations only) (§3.1).
  9. Optional: a small shared helper (e.g. under `components/seo/` or `lib/`) that maps each page's SWR keys → `initialData`/`fallback` object so SWR hydrates without refetch loops.

  **Deliberately NOT touched:** auth/private routes (`/login`, `/profile`, `/admin_dashboard`, ...), all POST/mutation flows, `user/action`, `user/general/translate`, `AdminAuthGuard`, `UserContext` auth paths, robots.txt, and all Phase 1–3 sitemap/noindex code.

  ---

  ## 8. Risks / Open Questions

  1. **Hydration mismatch risk** is the main integration risk after the `_app` gate is relaxed: server HTML (full content) must hydrate to the same tree. Mitigate by seeding SWR `fallback` for every key a page reads, and by keeping client-only data (comments, likes, translate, login-aware bits) out of SSR render paths (render skeleton/empty where `isUserLogin` unknown, matching client initial state).
  2. **Backend load/caching:** `getServerSideProps` adds one backend round-trip per crawl request. The Phase 3 measurements show the API throttles under concurrency (~2.6 MB/s aggregate; 60 s timeouts under load). Consider: per-page short caching (`Cache-Control` on the page response is difficult in Pages Router per-page; SWR stale-while-revalidate on the API side is unchanged), and keeping the server-side fetch helper to the same 30–60 s timeout + small retry pattern used in `components/seo/sitemap.js`.
  3. **`fr`:** translation file exists but the site has no real French content (0 questions). SSR it as an empty list (API returns none); no special casing needed beyond not blocking.
  4. **`translations served at `/locales/…`:** confirm `public/locales` is copied into the standalone output (it is part of `public/` — Phase 3 Docker workflow copies `public/`), so client-side HttpBackend keeps working after we add server-side loading.
  5. Open decision for P1 (`/question_answer`): keep the raw first answer in SSR HTML when `lang != locale`, or emit only the localized question title and let the client fetch/translate the answer? (Recommendation in §3.5: full question + raw first answer server-side, translate stays client-side.) This decision should be confirmed before implementation.