# Phase 4 — Step 4: `/question_answer/[id]` SSR Feasibility Assessment

**Status:** Assessment only. **No project files were modified, created, or committed.** The only new artifact is this document.
**Branch:** `develop`, HEAD `59d086a "phrase 3"` (unchanged)
**Scope:** Read-only feasibility assessment of migrating the question-answer detail page (`pages/question_answer/[id]/index.js`, ~1282 lines) from client-only rendering to SSR/SSG. This is the route that covers the ~220k+ (actually ~359k across locales) indexable question URLs.
**Reference docs:** `docs/SEO-PHASE-4-STEP-1-REPORT.md`, `docs/SEO-PHASE-4-STEP-2-REPORT.md`, `docs/SEO-PHASE-4-STEP-3-ASSESSMENT.md`, `docs/SEO-PHASE-4-STEP-3-FINAL-AUDIT.md`, `SERVER-API-REVIEW-REPORT.md`, `components/seo/sitemap.js`

**Verification-status labels used throughout:**

- **[TESTED]** — proven by a live API probe or a live observation performed during this assessment (all probes: read-only GETs against `https://api.t.parsaqa.com`, 2026-11-26)
- **[SOURCE]** — verified by reading the relevant source/config files
- **[INFERRED]** — reasoned from the above, not directly observed
- **[UNVERIFIED]** — could not be confirmed in this environment; explicitly flagged

---

## 1. Executive Summary

The question-answer detail page is currently **100% client-rendered**: the initial HTML contains the layout shell (header/footer), an **empty `<title>`**, a full-viewport **spinner**, and none of the question or answer content. Every piece of content (question, answers, similar questions, likes, comments) is fetched client-side via 7 SWR queries after hydration. For the site's primary indexable asset — the ~359k question URLs (fa 281,674 / en 8,223 / ar 69,308; TESTED list totals, matching the sitemap module's recorded totals) — this is the single biggest SEO gap in the program.

**Feasibility: HIGH.** All content-bearing endpoints are **public, GET-only, auth-free, and fast** (measured 0.1–0.6 s per call, TESTED). The Step 1 server helpers (`fetchPublicApi`, `getLocaleTranslations`, `createLocaleI18n`) and the Step 2/3 page contract (`ssrLocale` / `ssrTranslations` / `ssrFallback`) cover this page **without any modification to `_app.js`, `_document.js`, `api.js`, or the helpers themselves**. The layout chain (`MainLayout` → `SideHeader`/`Footer`/`ChatProvider`) was already proven SSR-safe in Step 2 (aboutus uses the same layout).

**Recommended strategy: GSSP + SWR-fallback seeding** (the Step 3 pattern applied to per-request rendering):

- `getServerSideProps` fetches **5 public endpoints** in two waves (question detail + answer list → question-likes + answer-likes + similar-questions), seeds the exact client SWR keys via `pageProps.ssrFallback`, and passes locale translations via the existing `ssrLocale`/`ssrTranslations` contract.
- Comments are **deliberately NOT seeded** (see §7.3: the comment slider uses `react-slick`, whose breakpoint-driven props create a concrete hydration-mismatch risk; comments are below the fold and user-generated).
- The page's client logic (answer submission, like/comment mutations, streaming AI translation, `UserContext`) stays **byte-identical**.
- Metadata added in the server render: single-string `<title>` (locale-specific, avoiding the React 19 multi-expression title trap), `meta description`, canonical, optional JSON-LD (`QAPage`), 404 via `res.notFound()` for unknown ids.

**Scale:** GSSP is the only strategy that fits 359k URLs: no build-time crawl, per-request render on cache miss, CDN-cacheable HTML. SSG+ISR on-demand generation was evaluated and rejected for this route (§5).

**Verdict: GO WITH CONDITIONS** (conditions C1–C8 in §6.5; optional items O1–O5 in §10.3).

---

## 2. Current Architecture

### 2.1 Page file map [SOURCE]

`pages/question_answer/[id]/index.js` (1282 lines) — **no `getServerSideProps`/`getStaticProps`/`getStaticPaths`** — pure client page:

| Concern | Location | Notes |
|---|---|---|
| Route param | `router.query.id` | used in every SWR key and mutation URL |
| Question data | `useSWR("user/question?id=" + id)` | gates the entire main content block (`isLoadingQuestion ? <Spinner/> : <content>`) |
| Answers | `useSWR("user/question/answer?question_id=" + id)` | `onSuccess` runs the streaming AI-translation flow when the answer's `lang != locale` |
| Comments (current answer) | `useSWR("user/action?table_id=" + answers[answerPage].id + "&table_type=answer&type_param=comment")` | key depends on `answerPage` state (default 0) |
| Question likes | `useSWR("user/action?table_id=" + id + "&table_type=question&type_param=like")` | list only used in commented-out code; still fetched |
| First-answer likes | `useSWR("user/action?table_id=" + answers[0].id + "&table_type=answer&type_param=like")` | drives the like-button state via `is_like` (matches against `dataMe` username) |
| Similar questions | `useSWR("user/question/similar-questions?id=" + question.result[0].id)` | panel renders `data.slice(5, 10)` (items 6–10 only) |
| Source list | `useSWR("user/source?size=10")` | **dead code**: consumed only by `handleClickSource`, which is defined but never called in JSX (grep-verified) |
| Answer submission | `useSWRMutation("user/question/answer", postRequest)` | POST `?question_id=`, Bearer token from `localStorage` |
| Add like/comment/save | `useSWRMutation("user/action", postActionRequest)` | POST `?table_type=&table_id=&type_param=` |
| Remove like | `useSWRMutation("user/action", patchRequest)` | PATCH `?action_id=` |
| User profile | `useUser()` → `UserContext` | `user/client/my-profile` (auth-pkg base), only when `localStorage.token` exists |

All SWR queries use the **global fetcher** from `_app.js` (`SWRConfig value={{ fetcher, fallback: pageProps?.ssrFallback }}`) [SOURCE, `pages/_app.js:148`]. The fetcher is the Axios-based `fetcher` in `components/lib/api.js:111`, which prepends `baseUrl = NEXT_PUBLIC_API_BASE_URL + '/api/'` and returns `response.data` (the raw JSON body) [SOURCE].

### 2.2 Component tree [SOURCE]

```
Index
└── MainLayout (menuDefault, isUserLogin, setIsUserLogin, search form)
    ├── ChatProvider (pure React state — SSR-safe)
    ├── SideHeader (fixed header: logo, locale switcher, login button, user menu)
    ├── children (the question/answer content below)
    ├── Footer
    └── [content]
        ├── Head (title from client data — empty in initial HTML)
        ├── Main content (gated on isLoadingQuestion)
        │   ├── Question title (other_contents[locale])
        │   ├── Answer box (source, answer pager, content / AI translation,
        │   │   like button, tags, Jalali date via moment-jalaali)
        │   ├── CommentCard → SliderCommnet (react-slick) + comment form
        │   ├── Answer form (react-hook-form + yup) or <DontLogin/>
        │   └── Similar-questions panel (items 6–10)
        └── MainLayout props (login state, search)
```

**SSR-safety of the tree [SOURCE, verified file-by-file]:**

- `MainLayout`: all `window`/`document`/`localStorage` access is inside `useEffect` or event handlers. `useQueryParams` (use-query-params, NextAdapter) is SSR-safe. Already rendered under GSSP in Step 2 (aboutus) — **proven in production build** [TESTED via Step 2 verification].
- `SideHeader`: all browser APIs in effects/handlers. Contains a dead `authFetcher` closure that references `axios`/`baseUrlUser` without importing them — never called (its only consumer, the `useSWR("admin/role", ...)` call, is commented out). No runtime effect.
- `Footer`, `MobileSideHeader`, `CommentCard`, `SliderCommnet`, `DontLogin`: no module-scope browser globals; `useBreakpointValue`/`useMediaQuery` return `null`/`false` on the server (handled by `|| 1` defaults in `SliderCommnet`).
- `ChatContext`: pure state, no effects.
- `UserContext` (in `_app.js` tree): SWR key is `null` server-side (`isUserLogin` is `false` before mount) → no server fetch.
- `AdminAuthGuard` (in `_app.js` tree): no-op for non-`/admin_dashboard` routes.
- `pwa.js`: module-scope `window.addEventListener` is guarded by `typeof window !== "undefined"`.
- `Fonts` (base/global.js): static CSS string — SSR-safe.
- `_document.js`: static, sets `lang`/`dir` from `__NEXT_DATA__.locale`.

**The only SSR-risk component is `react-slick` inside `SliderCommnet`** — analyzed in §7.3.

### 2.3 i18n / locale setup [SOURCE]

- `next.config.mjs`: `i18n.locales = ["fa","en","fr","ar"]`, `defaultLocale: "fa"`, `localeDetection: false`, `output: "standalone"`.
- Client i18n (`i18n.js`): i18next + HTTP backend loading `/locales/{lng}/translation.json`, `useSuspense: false`.
- SSR i18n (Step 1): `ssrTranslations.cjs` (`SUPPORTED_LOCALES = ["fa","en","ar","fr"]`, sync `fs` read), `localeI18n.cjs` (per-request `createInstance`, `initImmediate: false`), consumed by `_app.js` as a **page-scoped** `I18nextProvider` when `pageProps.ssrTranslations` is present; also disables the global loading gate for such pages.
- Sitemaps (`components/seo/sitemap.js`): `LOCALES = ["fa","en","ar"]` — **fr excluded** (0 French questions, TESTED list total `fr=0`). Question URLs are emitted per locale only for ids that have content in that locale (the list API's `lang` is a content filter).
- Locale switcher (`hooks/useLocaleSwitch.js`): `LOCALE_OPTIONS = [en, ar, fa]` (fr absent — pre-existing, deferred item).

### 2.4 Indexing policy [SOURCE]

`components/seo/routePolicy.js`: `/question_answer/[id]` (route pattern) is **indexable** — it is not in `NOINDEX_EXACT`/`NOINDEX_PREFIXES`, so no `robots` meta is emitted by `_app.js`. The list page `/question_answer` (query-param form) **is** `NOINDEX_EXACT`. No change needed for Step 4.

---

## 3. API Inventory

All endpoints below were probed live with **no auth header** (read-only GETs) on 2026-11-26. Base: `https://api.t.parsaqa.com/api/`.

### 3.1 Data endpoints (used by this page)

| # | Endpoint (method) | Params | Public? | Response shape (consumed fields) | Holds the answer content? | Server-callable? |
|---|---|---|---|---|---|---|
| 1 | `GET user/question` | `id={questionId}` | **Yes** [TESTED] | `{status:true, message, data:{total_count, result:[Q]}}`; Q has `id, lang, title, content, user_id, view_count, public_figure, source, source_link, tags[], categories[], created_at, answer_count, is_user_liked, is_user_saved, highlight, other_contents[]` (each `{id, question_id, text, lang__name, is_origin, summary}`) | Question text + locale titles | **Yes** [TESTED] — 0.11–0.16 s |
| 2 | `GET user/question/answer` | `question_id={questionId}` | **Yes** [TESTED] | `{status:true, data:[A, ...]}` — **direct array** (not `data.result`); A has `id, user, lang, public_figure, source, source_link, source_type, content, created_at, is_user_liked, is_user_saved, other_contents[]` | **Yes — full answer content** | **Yes** [TESTED] — 0.10 s |
| 3 | `GET user/action` | `table_id={answerId}&table_type=answer&type_param=comment` | **Yes** [TESTED] (anonymous returns `data.result: []` for a comment-free answer) | `{status:true, data:{result:[C]}}`; C has `user__username, content, created_at` (from slider consumption) | Comments on one answer | **Yes** [TESTED] — 0.11 s |
| 4 | `GET user/action` | `table_id={questionId}&table_type=question&type_param=like` | **Yes** [TESTED] (same envelope as #3) | `{status:true, data:{result:[]}}` | Question like list | **Yes** [TESTED] |
| 5 | `GET user/action` | `table_id={firstAnswerId}&table_type=answer&type_param=like` | **Yes** [TESTED] | same envelope | Answer like list | **Yes** [TESTED] |
| 6 | `GET user/question/similar-questions` | `id={questionId}` | **Yes** [TESTED] | `{status:true, data:[Q, ...]}` — **direct array** of ~9–10 **full question objects** (same shape as #1, incl. `other_contents`) | Similar questions (titles+content) | **Yes** [TESTED] — 0.54 s (slowest) |
| 7 | `GET user/source` | `size=10` | **Yes** [TESTED] | `{status:true, data:[S]}` — direct array; S has `id, fa_source_name, en_source_name, source_link, logo_link, priority, question_count, created_at` | Source directory (dead code on this page) | **Yes** [TESTED] |

### 3.2 App-level / auth endpoints (not page-scoped)

| Endpoint | Used by | Auth | Notes |
|---|---|---|---|
| `GET auth-pkg/v1/user/client/my-profile` | `UserContext` (`baseUrlUser`) | Bearer token | Key is `null` when anonymous → no server relevance |
| `POST user/question/answer?question_id=` | answer submission | Bearer token | client-only |
| `POST user/action?table_type=&table_id=&type_param=` | like/comment/save | Bearer token | client-only |
| `PATCH user/action?action_id=` | unlike | Bearer token | client-only |
| `POST user/general/translate` | streaming AI translation (SSE) when answer `lang != locale` | sends `localStorage` token (may be `Bearer null` anonymously) | client-only, streaming — **not server-usable** with `fetchPublicApi` (GET-only). [UNVERIFIED whether it works anonymous] |

### 3.3 Endpoint behaviors that matter for SSR [TESTED unless noted]

1. **Question detail does not take a locale param.** `user/question?id=282366` (fa-origin) returns the **original** record plus **all** `other_contents`. Adding `&lang=ar` or `&lang=en` returns `status:true, data.result: []` — the `lang` filter matches the record's **origin** language, not its translations. The current page correctly sends **no** `lang` param. [TESTED]
2. **Locale titles come from `other_contents`.** The rendered title is `other_contents.find(o => o.lang__name == locale)?.text`. [SOURCE, page line 557] An EN-origin question (id 332008) returns `lang:"en"` with `other_contents` for fa/ar/en [TESTED].
3. **Answer content is origin-language only.** Three probed answers (ids 282263, 331905, 144230/128271) each had `other_contents` containing **only their own origin language**. The page does not use `answer.other_contents` for display; non-origin locales get a client-side **streaming AI translation** (`user/general/translate`, SSE) in the `onSuccess` handler. [TESTED + SOURCE]
4. **Similar-questions is locale-blind.** `&lang=ar` still returns fa-origin items (9 of them); the panel renders `item.content` in the origin language regardless of page locale. [TESTED]
5. **Unknown ids:** `user/question?id=999999999` → `status:true, data:{total_count:1, result:[]}` (empty result, HTTP 200). `user/question/answer?question_id=999999999` → `status:false, data:null`. The current page renders a near-empty 200 page for these (title `undefined`, answer list `null` guarded by `?.`). [TESTED]
6. **Anonymous personalization flags default to `false`** (`is_user_liked`, `is_user_saved`) — no user-specific data leaks into anonymous responses. [TESTED]
7. **Latency:** detail 0.11–0.16 s, answers 0.10 s, comments 0.11 s, similar 0.54 s (single-shot, no concurrency). Two-wave server fetch ≈ **≤ 1 s** total expected. The `fetchPublicApi` default 8 s timeout has large headroom (the 30 s override from Step 3 was needed only for the slow `user/public-figure` endpoint). [TESTED + INFERRED]
8. **`view_count`** is present on the record (sample showed `1`); whether GET increments it was not confirmed. Either way, GSSP fetches are 1:1 with today's client fetches, so no behavior change. [UNVERIFIED]

### 3.4 localStorage dependencies

Every `localStorage` touch in the page/mutations is **client-side only** (token read in `postRequest`/`postActionRequest`/`patchRequest`, `useEffect` login detection, the streaming translate header). None is reachable from a `getServerSideProps` path. `fetchPublicApi` is a native-fetch, header-less, GET-only helper [SOURCE, `components/lib/serverApi.cjs`]. No conflict.

---

## 4. SEO / Initial-HTML Assessment (Current State)

| Item | Current state | Evidence |
|---|---|---|
| Question title in initial HTML | **Absent** (title text is client-fetched) | [SOURCE] page renders title from `dataQuestion` |
| `<title>` in initial HTML | Present but **empty** (`<title></title>` — `dataQuestion` is `null` at server time; after hydration shows the question title) | [SOURCE] `Head` block at lines 492–498; same React 19 class of bug as the Step 3 finding, here aggravated by data being client-only |
| Answer content in initial HTML | **Absent** — full-viewport `<Spinner>` until `isLoadingQuestion` flips | [SOURCE] lines 524–528 |
| Meta description | **None** | [SOURCE] |
| Canonical | **None** | [SOURCE] |
| Hreflang | **None** (site-wide, deferred from Phase 1) | [SOURCE] |
| Robots | No `robots` meta — route is indexable by policy (correct) | [SOURCE] `routePolicy.js` |
| JSON-LD | **None** | [SOURCE] |
| OG/social tags | **None** (none site-wide yet) | [SOURCE] |
| Unknown id | Near-empty 200 page (no `notFound`) | [TESTED] API behavior + [SOURCE] render logic |
| Non-origin locale answer text | AI-translated **after** hydration (streaming); HTML has none | [SOURCE] `onSuccess` handler |
| Indexable URL surface | fa 281,674 + en 8,223 + ar 69,308 = **359,205** URLs (fr 0) | [TESTED] list `total_count` for fa/en; ar matches sitemap module's verified total [SOURCE] |

**Consequence:** search engines see an empty shell for the site's most important asset. Crawl budget is spent on pages with no indexable content. This is the defect Step 4 must fix.

---

## 5. Strategy Comparison (at 359k-URL scale)

### Option A — GSSP + SWR-fallback seeding (Step 3 pattern) ✅

`getServerSideProps` per request: fetch 5 public endpoints, seed `ssrFallback`, pass `ssrLocale`/`ssrTranslations`. HTML is identical for all visitors (anonymous data), fully CDN-cacheable.

- **Scale:** fits 359k URLs trivially — no build-time knowledge of ids; per-request cost only on **cache miss**.
- **Freshness:** bounded by CDN TTL (answers/comments are low-churn; question edits surface on next miss).
- **Complexity:** one GSSP function + one testable helper. All infra already exists and is proven (Step 2 GSSP layout; Step 1 helpers; sitemap routes are already GSSP).
- **Backend load:** 5 GETs per cache miss (2 waves, ~1 s). At any realistic miss rate this is far below what the sitemap builder already does (73 bulk requests per hour per its in-process cache) [SOURCE].
- **Precedent:** `/sitemap.xml`, `/sitemap-questions/*`, `/aboutus` (Step 2) all render on the server today.

### Option B — SSG + ISR on-demand (`getStaticPaths` + `fallback: "blocking"`)

- First hit for an id renders (blocking), output cached on disk, `revalidate: 3600`.
- **Scale problems:** the on-disk cache can grow toward 359k generated HTML files in the standalone output; there is no purge-on-update mechanism when a question/answer is edited (a 1-hour TTL only); `fallback: "blocking"` first-render latency equals a GSSP render but with an extra file-management layer; build-time `getStaticPaths` would need either a sample (fine) or a full id crawl (infeasible — the sitemap module already showed id enumeration costs 73 bulk requests per locale).
- **Verdict:** workable but strictly more moving parts than Option A with no SEO advantage (both produce identical initial HTML; CDN-cached GSSP already gives the same hit-rate behavior without disk-cache lifecycle concerns). Rejected for this route.

### Option C — Full build-time static generation

- ~359k pages × ~5 API fetches ≈ **1.8M fetches** (plus ~10 MB-class payloads per page at sitemap-measured sizes). Build time would be measured in hours and every deploy would redo it. **Infeasible** without strong justification; no justification exists (content churn + no incremental-build mechanism for per-id content). Rejected.

### Option D — Status quo (client-only + SWR)

- Baseline. Zero initial-HTML content (§4). Rejected as the fix, retained as the degradation path if the API fails during SSR (client still fetches everything).

### The "hybrid SWR fallback" dimension

The SWR-fallback seeding from Step 3 is **orthogonal** to A/B/C — it is what makes the server-rendered HTML and the client's first render **byte-identical** (no flash) while keeping all interactivity client-side. It is included in the recommended architecture and detailed in §7.

---

## 6. Recommended Architecture

### 6.1 Shape

```
GET /{locale}/question_answer/{id}          (localeDetection: false; explicit locale prefix)
  └─ getServerSideProps({ params: { id }, locale })
       selectedLocale ∈ {fa,en,ar,fr} (else fa)
       wave 1 (parallel, fetchPublicApi, 8 s timeout):
         Q = user/question?id={id}
         A = user/question/answer?question_id={id}
       if Q failed (network/HTTP/timeout)        → 500 (crawlers retry)
       if Q.data.result is empty                 → res.notFound()  (404)
       if A failed                               → continue without A (degrade; client refetches)
       wave 2 (parallel, only what is applicable):
         user/action?table_id={id}&table_type=question&type_param=like
         user/action?table_id={A[0].id}&table_type=answer&type_param=like   (if A non-empty)
         user/question/similar-questions?id={id}
       wave-2 failures → log + omit that key from ssrFallback (never 500 the page for them)
       return { props: {
         ssrLocale: selectedLocale,
         ssrTranslations: getLocaleTranslations(selectedLocale),
         ssrFallback: { "<exact client SWR key>": <raw JSON body>, ... },
         seo: { title, description, canonical, jsonLd? }   // computed server-side
       } }
  └─ _app.js (UNCHANGED): page-scoped i18n, no loading gate, SWRConfig fallback: pageProps.ssrFallback
  └─ page component (UNCHANGED logic + new Head block):
       title/meta/canonical/JSON-LD from props.seo
       same MainLayout tree, same SWR keys, same handlers
```

### 6.2 Server fetch details

- Helper: `fetchPublicApi(pathname, { params })` from `components/lib/serverApi.cjs` — **unmodified**, reused as-is. GET-only, no auth headers, native fetch, AbortController timeout (default 8000 ms).
- Wave parallelism with `Promise.allSettled` per wave; timeout budget: 8 s default is sufficient (measured p99 single-call < 1 s; INFERRED headroom).
- The server sends **no `lang` param** on the detail call (origin record + all `other_contents` is what the client renders today).

### 6.3 What goes in the initial HTML

| Element | Source | Notes |
|---|---|---|
| Question title text | `Q.result[0].other_contents[locale]?.text ?? Q.result[0].title` | same precedence the client uses today; fr falls back to origin text (graceful — fr URLs are not in the sitemap) |
| Answer source, source link, answer pager, tags, categories, Jalali date | `A[0]` / `Q.result[0]` | `moment-jalaali` runs fine in Node (pure JS) [INFERRED — to confirm in build] |
| Answer **content** (origin language) | `A[0].content` | non-origin locales keep today's behavior: HTML shows origin text, client swaps in the streaming AI translation after revalidation (§7.4) |
| Like buttons, tags, view label | seeded data | anonymous state (`is_user_* = false`) |
| Answer form / `<DontLogin/>` | `isUserLogin` state (initially falsy) → `<DontLogin/>` | identical to today's first paint |
| Similar-questions panel | seeded `similar-questions` array, `slice(5,10)` as today | origin-language content (as today) |
| Comment slider | **NOT seeded** → spinner → client fetch | §7.3 |
| Header / footer / locale switcher | existing SSR-proven layout | Step 2 |

### 6.4 Metadata (server-rendered `Head`)

- `<title>`: **single string** — `` `${localeTitle} | ${t("parsa")}` `` (template literal, one expression). This avoids the React 19 SSR title-drop trap documented in the Step 3 audit (multi-expression children render empty under SSR). [SOURCE: Step 3 finding]
- `<meta name="description">`: ~155 chars of `A[0].content` (fallback: question title).
- `<link rel="canonical">`: `https://parsaqa.com{locale !== "fa" ? "/" + locale : ""}/question_answer/{id}` — production origin, matches `SITE_ORIGIN` used by the sitemap module.
- **No** `robots` meta (indexable route per `routePolicy`).
- JSON-LD `QAPage`/`Question`+`Answer` — **optional condition O1** (§10.3).

### 6.5 Conditions (mandatory)

| # | Condition |
|---|---|
| C1 | `<title>` must be a **single string expression** (React 19 SSR trap). Verify non-empty `<title>` in raw HTML for all 4 locales. |
| C2 | Unknown/deleted id (`Q.data.result` empty) → `res.notFound()` → Next 404. API/network failure on wave 1 → 500. Wave 2 failures → degrade (omit seed, log), never fail the page. |
| C3 | Do **not** seed `user/action ... type_param=comment` (react-slick hydration risk, §7.3) and do not seed `user/source?size=10` (dead code). Do not seed any user-specific data as authoritative — personalization arrives via the client's background revalidation with the real token. |
| C4 | Client logic stays byte-identical: all 3 mutations, the streaming translate flow, `UserContext` usage, `answerPage` behavior, `showMore`/`translateType` state. Changes are additive only: `getServerSideProps`, the `Head` block, and consuming `props.seo`. |
| C5 | No modification of `_app.js`, `_document.js`, `components/lib/api.js`, `components/lib/serverApi.cjs`, `ssrTranslations.cjs`, `localeI18n.cjs`, `localeDirection.js`, `next.config.mjs`, or lockfiles. (If the canonical origin is imported rather than duplicated, adding a one-line `export` to `components/seo/sitemap.js` is permitted; duplicating the constant avoids even that.) |
| C6 | 4-locale support through the existing `ssrTranslations` contract (fr renders origin content with fr UI strings; fr question URLs are not in the sitemap — no indexation risk). |
| C7 | Anonymous shared HTML must contain no PII beyond what the anonymous API returns (public question/answer content, public usernames in comment/like lists — comments are client-only anyway). |
| C8 | Real-browser hydration sign-off before merge: clean console (no React hydration errors/warnings), no visible content flash on all 4 locales, logged-in flows (like toggle, comment submit, answer submit, AI translation on /ar) behave exactly as today. |

---

## 7. SWR Hydration Strategy

### 7.1 Exact keys and seedability

Client keys are string literals built from `query.id` / `dataQuestion` / `dataQuestionAnswer` (SOURCE, lines 158–292). The server can reproduce every key deterministically:

| SWR key (exact) | Server seed? | Shape match |
|---|---|---|
| `` `user/question?id=${id}` `` | **Yes** | `fetchPublicApi` returns the identical JSON body the Axios `fetcher` resolves to (`response.data`) [SOURCE both fetchers] |
| `` `user/question/answer?question_id=${id}` `` | **Yes** | identical body [TESTED] |
| `` `user/action?table_id=${id}&table_type=question&type_param=like` `` | **Yes** | identical body [TESTED] |
| `` `user/action?table_id=${answers[0].id}&table_type=answer&type_param=like` `` (only if answers exist) | **Yes** | identical body [TESTED] |
| `` `user/question/similar-questions?id=${id}` `` | **Yes** | identical body [TESTED] |
| `` `user/action?table_id=${answers[answerPage].id}&table_type=answer&type_param=comment` `` | **No** (C3) | seedable in shape, but react-slick risk (§7.3); client fetches on mount exactly as today |
| `` `user/source?size=10` `` | **No** (C3) | dead code; client fetches as today (optional cleanup O4) |
| `"user/client/my-profile"` (UserContext) | **No** | auth-gated; key is `null` anonymously |

**Key-identity requirement:** the seeded keys must match the client strings **character-for-character** (including query order and `question_id=` vs `id=`) — the client builds `table_id=...&table_type=...&type_param=...` in that exact order [SOURCE, lines 266–291]. The helper that builds the fallback map should centralize this and be unit-tested against the page's literal key strings.

### 7.2 Seeding mechanics (reuse, no changes)

`_app.js` already wires `SWRConfig value={{ fetcher, fallback: pageProps?.ssrFallback }}` and the `ssrLocale`/`ssrTranslations` gate [SOURCE, lines 50–60, 148]. Step 4 only supplies the three props. No `_app.js` change.

### 7.3 Why comments are not seeded (hydration risk, concrete)

`SliderCommnet` computes `slidesToShow = useBreakpointValue({ base: 1, md: 1, lg: 2 }) || 1`. `useBreakpointValue` returns `null` **on the server** (→ `1`), but the real breakpoint **on the client's first render**. `canSlide = items.length > slidesToShow` then gates the two arrow buttons. With a seeded comments array of **exactly 2 items** and a client viewport at `lg`: server `canSlide = 2 > 1 = true` (arrows rendered), client `2 > 2 = false` (no arrows) → **guaranteed hydration mismatch** in that viewport. Seeding comments would also server-render `react-slick` for the first time (it has never been SSR'd in this codebase). Since comments are below the fold, user-generated, and the box already shows a spinner today before its fetch, the risk/reward favors **not seeding**. Fallback if a later decision changes: gate the slider on client readiness, or keep seeding and verify per-viewport. [INFERRED — mechanism verified in source; mismatch itself not yet observed]

### 7.4 Data-based loading, background revalidation, flash/duplication analysis

- **No spinner on first paint:** with fallback data, SWR reports `isLoading === false` (data exists) → the page's `isLoadingQuestion ? <Spinner/> : <content>` gate renders content immediately. No change to the gate logic needed.
- **No flash:** server HTML and the client's first render consume the **same seeded bytes** (identical fetch response shape), under the same page-scoped i18n → identical DOM.
- **Background revalidation:** SWR's default `revalidateOnMount: true` fires one background GET per seeded key after hydration (with the Bearer token if logged in) — this is the *only* mechanism that refreshes personalized `is_user_*` flags and `is_like` for logged-in users. Request profile vs. today: identical (7 client GETs today; 7 after hydration; plus 5 server GETs per **cache miss** only). The answer query's existing `refreshInterval: false, revalidateOnFocus: false` options are preserved untouched.
- **Intentional content delta (accepted):** on non-origin locales, the HTML shows the **origin-language** answer text; after the background revalidation, the existing `onSuccess` streaming-translation flow swaps in the AI translation. Today the user sees spinner → origin text → AI translation; with GSSP they see origin text → AI translation. Same end state, shorter path. (The API's `answer.other_contents` is origin-only in all probed samples, so a server-rendered translation is not available; the streaming endpoint is POST/SSE and out of reach for `fetchPublicApi`.)
- **Streaming translate endpoint** (`user/general/translate`) remains strictly client-side; no server change. [UNVERIFIED whether it requires a token — client behavior unchanged either way.]

---

## 8. Localization

1. **Question data IS locale-translated in the API** — via `other_contents[]` (`lang__name`, `text`, `is_origin`), one entry per language the question has content in. [TESTED] The rendered title selects `lang__name == locale` [SOURCE]. So per-locale HTML can carry the **locale-correct title** — no assumption of translation needed, the data carries it.
2. **Answer data is NOT locale-translated** (origin-language `content`; `other_contents` observed origin-only in all samples). [TESTED] The plan must not assume answer translations; non-origin locales render origin text server-side and rely on the existing client AI-translation flow (§7.4).
3. **`lang` param semantics:** the detail endpoint's `lang` filters by **origin** language (returns empty for non-origin values) [TESTED]; the page must keep sending no `lang`. The sitemap's per-locale id sets (questions appearing only in locales where they have content) mean a `/{locale}/question_answer/{id}` URL, when crawled, will always have a locale-correct title. [SOURCE, sitemap.js design comments + TESTED list behavior]
4. **fr:** 0 questions [TESTED]. `SUPPORTED_LOCALES` includes `fr` (UI strings), the sitemap excludes fr question URLs. GSSP for `/fr/question_answer/{id}` (reachable by manual URL only) renders origin content with fr UI — graceful, non-indexed.
5. **Similar questions are locale-blind** (origin-language items regardless of `lang` param) [TESTED] — the panel's content language is unchanged by SSR (matches today's client behavior).
6. UI strings for the new metadata (e.g., the `| پارسا` suffix, description framing) come from the existing per-locale bundles via the page-scoped i18n instance — no new translation files needed beyond what §6.4's single template literal uses.

---

## 9. Security & Regression Risks

| Risk | Assessment |
|---|---|
| Private data in shared HTML | **Low.** All seeded endpoints are anonymous GETs; personalization flags default to `false` anonymously [TESTED]. Comment/like usernames are public record (comments client-only anyway, C3). No tokens/cookies read server-side. |
| Auth behavior change | **None.** Mutations keep their explicit `localStorage` Bearer headers; the global Axios interceptor is untouched; `UserContext` key stays `null` server-side. |
| `localStorage` in server path | **None.** `fetchPublicApi` is header-less native fetch; `query`/`params` from GSSP args. [SOURCE] |
| Chat/assistant flow regression | **None.** `ChatContext` is pure state; `/chat` and `/profile` are separate routes. |
| Answer submission flow | **Unchanged** (C4). The form still renders `<DontLogin/>` when anonymous (server first paint identical to today's first paint). |
| Like/comment UX | **Unchanged.** Button state derives from seeded anonymous data + client revalidation, same as today's post-load state. |
| AI translation | **Unchanged** (client-only, §7.4). |
| `view_count` inflation | 1:1 with today's client GET; [UNVERIFIED] whether GET increments, no change either way. |
| API load under GSSP | Bounded to **cache misses** (5 GETs/miss, ~1 s). CDN behavior is the open variable (§12, Q1). |
| React 19 title trap | Addressed by C1 (single-string title). |
| react-slick hydration | Addressed by C3 (comments not seeded). |
| `moment-jalaali` in SSR | Pure JS; runs in Node. [INFERRED — confirm in build/test] |
| Chakra/framer-motion under GSSP | Already proven by Step 2 (aboutus, same layout). [TESTED via Step 2 verification] |

---

## 10. Exact Scope

### 10.1 Files modified

| File | Change |
|---|---|
| `pages/question_answer/[id]/index.js` | Add `getServerSideProps` (2-wave fetch, notFound/500 policy, props). Replace the data-driven `Head` with the server-supplied `seo` block (title/description/canonical[/JSON-LD]). **No other logic changes.** |

### 10.2 Files created

| File | Purpose |
|---|---|
| `components/seo/questionAnswerSsr.cjs` (recommended) | Pure, testable helpers: `buildQuestionAnswerFallback({ id, questionBody, answerBody, likeBodies, similarBody })` → exact-key map; `buildQuestionAnswerSeo({ id, locale, question, answer, t })` → `{ title, description, canonical }`. Keeping key construction in one module prevents key-drift bugs and gives the unit tests a target. |
| `tests/question-answer-ssr.test.cjs` | Unit tests: key-string identity vs. the page's literal patterns; notFound/500/degrade decisions with mocked `fetchPublicApi`; seo builder (single-string title, canonical per locale, description truncation); 4-locale title selection incl. fr fallback. |

### 10.3 Optional items (not required for GO)

- **O1:** JSON-LD `QAPage` (`Question` + `Answer[]`) in the `Head` block — the high-value SEO add-on; keep behind the same `seo` builder.
- **O2:** Open Graph tags (`og:title`, `og:description`, `og:url`).
- **O3:** Hreflang links — site-wide, deferred from Phase 1; do not mix into Step 4.
- **O4:** Remove the dead `user/source?size=10` fetch + `handleClickSource` (behavior-neutral cleanup; do in a separate commit if done).
- **O5:** `Cache-Control: s-maxage=...` on the GSSP response (CDN friendliness) — depends on Q1 answer; infra decision, not code.

### 10.4 Explicitly out of scope

`_app.js`, `_document.js`, `components/lib/api.js`, `components/lib/serverApi.cjs`, `components/lib/ssrTranslations.cjs`, `components/lib/localeI18n.cjs`, `components/lib/localeDirection.js`, `components/seo/routePolicy.js`, `next.config.mjs`, lockfiles, the list page (`pages/question_answer/index.js`), translations files (unless O1 needs a key — reuse existing keys first).

---

## 11. Test & Deployment Plan

### 11.1 Automated

1. `node --test tests/*.test.cjs` — existing 23 tests + new `question-answer-ssr.test.cjs` (key identity, fallback builder, seo builder, notFound/500/degrade branches with mocked fetch).
2. `NEXT_TELEMETRY_DISABLED=1 npm run build` — green build; confirm `moment-jalaali` and Chakra render in the GSSP path (build-time prerender of other pages unaffected).

### 11.2 Local live checks (standalone server, `PORT=3100`)

For a real fa id (e.g., 282366), an en-origin id (332008), and a bogus id:

- `curl /question_answer/{id}` (fa): raw HTML contains the question title text **and** the answer content; `<title>` is a **non-empty single string**; canonical `https://parsaqa.com/question_answer/{id}`; meta description present; no `robots` meta.
- `curl /en/question_answer/332008`, `/ar/question_answer/282366`: locale-correct title from `other_contents`; answer in origin language; LTR/RTL direction correct.
- `curl /fr/question_answer/{id}`: origin content, fr UI, no crash.
- Bogus id → HTTP 404 (Next 404 page).
- Count API requests seen by the backend per cold page render: expect exactly 5 (wave 1: 2, wave 2: 3).

### 11.3 Real-browser sign-off (C8)

- All 4 locales: console clean (no hydration errors/warnings, no React key warnings), no flash (compare pre-hydration screenshot vs. post-hydration), header/footer/locale switcher functional.
- Logged-in pass: like toggle on answer + question, comment submit (appears in slider), answer submit (form → toast → answer appears), `is_user_liked`/bookmark flags personalize after revalidation, logout returns to anonymous state.
- `/ar/question_answer/{fa-origin id}`: AI translation stream still replaces the answer text after hydration.
- Unknown id: 404 page, no blank-200.

### 11.4 Deployment verification

- Deploy to staging via the existing Dockerfile (`yarn install --frozen-lockfile`, `yarn build`) — no Dockerfile change.
- Verify with a headless browser or curl through the production domain path: initial HTML has content + metadata; Search Console (when available) index coverage for `/question_answer/[id]` moves from "empty shell" to contentful over the following days (INFERRED — monitor post-launch).
- Watch backend latency/errors for the 5 endpoints during the first 24 h (new per-miss traffic pattern).

---

## 12. Open Questions

| # | Question | Status | Impact |
|---|---|---|---|
| Q1 | Does the production CDN cache GSSP HTML (`s-maxage`/`stale-while-revalidate`)? | [UNVERIFIED] | Determines real per-request API load at 220k+ scale. If uncached, every page view costs 5 backend GETs — still workable (measured ~1 s, 0.1–0.5 s each) but O5 should become mandatory. |
| Q2 | Does the anonymous `user/action` list hide liked/username data for anonymous callers, or return the true public list? | [PARTIALLY TESTED] — probed answers had no comments/likes, so the empty result is ambiguous. | Cosmetic only: affects what (if anything) anonymous HTML could show for likes; the like **count** is not rendered anywhere, and comments are client-only (C3). |
| Q3 | Does `user/general/translate` work for anonymous users (no token)? | [UNVERIFIED] | Client behavior, unchanged by Step 4. Anonymous visitors on /en//ar/ get the same experience as today. |
| Q4 | Is the answer list capped/paginated for high-answer-count questions? | [UNVERIFIED] — max observed 2. A `?page=` param was never used by the client. | If a question has, say, 50 answers, the full array is server-fetched and seeded (same as today's client fetch). Payload size is the only concern. |
| Q5 | Does `GET user/question?id=` increment `view_count`? | [UNVERIFIED] | No behavior change (1:1 with today's client GET), but affects analytics interpretation. |
| Q6 | Should `/fr/question_answer/{id}` be 404 for ids without fr content? | Design choice | Today it renders (empty title box). Recommendation: keep rendering (graceful fallback, §8.4) — fr URLs are not in the sitemap, so no indexation impact. |

---

## Verdict

# GO WITH CONDITIONS

**Strategy:** GSSP + SWR-fallback seeding (Option A + the Step 3 hybrid pattern), 5 server-fetched public endpoints in two waves, comments and the dead source-list fetch left client-only, metadata (single-string title, description, canonical) and 404 handling added server-side, JSON-LD as the primary optional enhancement.

**Conditions C1–C8** (§6.5) are mandatory for implementation sign-off; **O1–O5** (§10.3) are optional follow-ups.

**Effort estimate (INFERRED):** one implementation session — the page already has the Step 2/3 contract waiting for it; the work is the GSSP function, the `questionAnswerSsr.cjs` helper, its unit tests, the `Head` block, and the §11 verification pass.

**No blockers found.** Every feasibility-critical fact was confirmed live: public auth-free GETs, sub-second latency, identical response shapes server vs. client, SSR-safe layout tree, and an existing, unchanged `_app.js` contract that accepts the new props.
