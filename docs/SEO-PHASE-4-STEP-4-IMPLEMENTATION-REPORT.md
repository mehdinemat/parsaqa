# Phase 4 — Step 4: `/question_answer/[id]` SSR (GSSP + SWR-fallback Seeding) — Implementation Report

**Date:** 2026-11-26
**Branch:** `develop` (no commit, no push — per brief)
**Reference docs:** `docs/SEO-PHASE-4-STEP-4-ASSESSMENT.md`, `docs/SEO-PHASE-4-STEP-3-IMPLEMENTATION-REPORT.md`, `SERVER-API-REVIEW-REPORT.md`

**Verification-status labels used throughout:**

- **[TESTED]** — proven by an automated test or a live observation (browser, curl, standalone server) performed during this task
- **[SOURCE]** — verified by reading the relevant source/config files
- **[INFERRED]** — reasoned from the above, not directly observed
- **[UNVERIFIED]** — could not be confirmed in this environment; explicitly flagged

---

## 1. Summary of Changes

The question-answer detail page (`/question_answer/[id]`, ~359k indexable URLs across locales) is now **server-side rendered per request** (GSSP). The initial HTML now contains the real question title, answer content, and similar-questions panel, a non-empty single-string `<title>`, a sanitized `meta description`, and a canonical link — for all four locales, with correct `lang`/`dir`.

The page seeds **exactly three** SWR cache keys via the existing `pages/_app.js` `ssrFallback` contract, byte-identical to the client `useSWR` keys:

| Seeded key | Endpoint | Criticality |
|---|---|---|
| `user/question?id={routeId}` | `GET user/question?id=` | **critical** — its failure = 502 |
| `user/question/answer?question_id={routeId}` | `GET user/question/answer?question_id=` | optional — omitted on failure |
| `user/question/similar-questions?id={questionId}` | `GET user/question/similar-questions?id=` | optional — omitted on failure (`questionId` = API `result[0].id`, not the route param) |

Per the brief, likes, comments, and the dead `user/source?size=10` fetch are **not** seeded; their client hooks are untouched. The client business logic (answer submission, like/comment mutations, streaming translation, `UserContext`) is unchanged — total page diff is **+47/−8 lines**, confined to the `getServerSideProps` wrapper, the `<Head>` block, one data-aware loading gate, one translate fallback expression, and one SWR option.

**Files changed/created (the only four):**

| File | Change |
|---|---|
| `pages/question_answer/[id]/index.js` | modified: GSSP wrapper, `<Head>` metadata, data-aware loading gate, translate content fallback, `revalidateOnMount: false` on the question query |
| `components/seo/questionAnswerSsr.cjs` | **new** (368 lines): pure helpers — key builders, shape validators, `buildSsrFallback`, SEO metadata builders, `buildQuestionAnswerServerProps` (the whole GSSP decision logic), `markApiFailure` |
| `tests/question-answer-ssr.test.cjs` | **new** (783 lines, 30 tests) |
| `docs/SEO-PHASE-4-STEP-4-IMPLEMENTATION-REPORT.md` | this report |

**Files explicitly NOT modified** (per brief): `_app.js`, `_document.js`, `api.js`, `serverApi.cjs`, `ssrTranslations.cjs`, `localeDirection.js`, `next.config.mjs`, lockfiles. No commits, no pushes.

---

## 2. Implementation Details

### 2.1 Fetch strategy — two waves, 3 endpoints, per-request

```
wave 1 (Promise.allSettled, parallel):
  GET user/question?id={routeId}                    (critical)
  GET user/question/answer?question_id={routeId}    (optional)
wave 2 (after the question body is validated):
  GET user/question/similar-questions?id={questionId}   (optional)
```

- **3 API requests** per page render (was: 7 client-side SWR queries after hydration; the seeded ones are now server-side).
- No `lang` param on the detail request: the API filters by **origin** language and returns `result: []` for a non-origin `lang` value (assessment, §TESTED live probes). GSSP therefore sends no `lang`.
- Translation loading (`getLocaleTranslations`) is deliberately **outside** the API guards — a broken locale file fails the render visibly (Step 3 convention).
- Shape validation: a fulfilled HTTP 200 is not necessarily valid data. Question is valid iff `status === true && data is a plain object && Array.isArray(data.result)` and (`result.length === 0` or `result[0]` is a plain object). Answers/similar are valid iff `status === true && Array.isArray(data)` (an **empty** array is valid — it means "no answers yet"). Invalid shapes are omitted from the fallback (never fabricated); an invalid **question** shape is treated as an upstream failure (502, §2.4).
- Seeded values are the **raw JSON bodies** — byte-identical to what the Axios client fetcher in `api.js` returns (`response.data` = body), so background revalidation compares identical shapes. [SOURCE]

### 2.2 The 502 mechanism — why NOT `{ response: { statusCode: 502 } }`

The brief suggested returning `{ response: { statusCode: 502 } }`. That is **not supported by Next 15.2's Pages Router**, proven two ways:

1. **[SOURCE]** `node_modules/next/dist/server/render.js` (~line 776) validates the GSSP result against an allowlist — only `props`, `redirect`, `notFound` are accepted. Any other key (e.g. `response`) throws build-time error **E394** at runtime, and the request becomes a **bare 500** with no custom status.
2. **[TESTED]** A standalone build returning `{ response: { statusCode: 502 }, props: {} }` served HTTP **500**, not 502.

**Implemented mechanism** (`markApiFailure` in the helper): set `res.statusCode = 502` on the incoming response, then `return { props: {} }`. The render pipeline preserves any pre-set status ≥ 400 [SOURCE: `next-server.js` ~line 1324: `if (!params.res.statusCode || params.res.statusCode < 400)`], and **`{ props: {} }` still renders the page shell** (site chrome around a spinner — the client SWR fetch fails too, so it's a coherent degraded state, not a framework error page).

### 2.3 404 behavior

- **Unknown/deleted id** (API returns HTTP 200, `status: true`, `data.result: []`) → `{ notFound: true }` → standard Next 404 page. `res.notFound()` was **not** used (forbidden by the brief). [TESTED]
- **Non-numeric/missing route id** (`/question_answer/abc`) → `{ notFound: true }` with **zero** API calls. [TESTED — server log shows no `fetch failed`/shape errors for `abc`]

### 2.4 Error/degradation matrix (all [TESTED] — unit tests + dead-API build, §7)

| Failure | Result |
|---|---|
| Question network/HTTP/timeout failure | **HTTP 502**, shell renders (`pageProps: {}`), server log line `[question_answer/{id}] question API failed: …` |
| Question invalid body shape | **HTTP 502**, same as above (upstream failure, not "empty question") |
| Question `result: []` (unknown id) | **HTTP 404** (notFound) |
| Answers request fails / bad shape | 200 — question + similar render; answer key **omitted**; client performs its normal SWR answer fetch (pre-migration behavior) |
| Similar request fails / bad shape | 200 — question + answers render; similar key **omitted**; panel shows nothing until the client fetch |
| Any failed optional request | **never** leaves the page stuck in loading (gate is data-aware, §2.6) |

### 2.5 SEO metadata (in initial HTML)

Built by `buildQuestionAnswerSeo` (pure function, unit-tested), passed as `seo` pageProp:

- **`<title>` — one string expression**: `{title} | {siteName}` with siteName from `ssrTranslations.parsa` per locale (fa `پارسا`, en `Parsa`, ar `بارسا`, fr `Parsa`). Multi-expression title children render **empty** server-side under React 19 (established in the Step 3 audit) — hence the single pre-composed string. Title selection: `other_contents[locale].text` → origin (`is_origin`) text → `title` → `content`. [TESTED raw HTML, §5]
- **`meta description`**: first answer's `content` → strip HTML tags → decode entities (numeric + named) → collapse whitespace → trim → truncate to ≤160 chars at a word boundary (suffix `…`). Safe on empty/`null` (falls back to the question title). Rendered only when non-empty. [TESTED — 156–157 chars observed; sanitization/truncation unit-tested incl. the `&lt;b&gt;` escaped-markup case]
- **canonical**: `https://parsaqa.com` + sitemap `localeUrl` convention — `fa` unprefixed, `en`/`ar`/`fr` prefixed. [TESTED raw HTML]
- **No** `robots` meta (public route), **no** hreflang/OG/JSON-LD in this step (per brief). [TESTED — grep over all captured HTML]

### 2.6 Data-aware loading gate (minimal change)

The original gate was `isLoadingQuestion ? <Spinner/> : <content/>`. With an SWR fallback, `isLoading` is `true` on first client mount until the initial revalidation settles, so gating on it alone would flash a full-page spinner over content that is already rendered. New gate:

```js
isLoadingQuestion && !dataQuestion?.data?.result?.[0]
```

- **With fallback** (SSR success): first render has data → content, no spinner flash.
- **Without fallback** (no GSSP / 502): `dataQuestion` undefined → condition reduces to `isLoadingQuestion` → **byte-identical to pre-migration behavior** (spinner while loading, same render on fetch error). [TESTED — unit + browser, §8]
- An **empty valid answers array** cannot look like perpetual loading: `isLoadingQuestionAnswer` is declared but **not used in any render gate** in the page (grep-verified), and the answers section renders its "no answers" state from data. [TESTED]

### 2.7 Streaming translation SSR-safety

The answer content render changed from `translate || (…lang check…)` to include the raw content as the SSR-safe base: `translate || dataQuestionAnswer?.data?.[answerPage]?.content`. On the server (and the first client render) `translate` is `""`, so origin content shows; the existing streaming `user/general/translate` flow swaps in the localized text client-side exactly as before. [SOURCE + TESTED — ar page shows fa-origin answer in raw HTML, then client-side translation]

### 2.8 `view_count` side effect and the revalidation strategy

**Investigation result [TESTED]:** `GET user/question?id=` **increments `view_count`**. Controlled experiment on the live API (single sequential GETs, low-traffic ids):

| id | t0 | +1 GET (60 s) | +2nd GET (127 s) |
|---|---|---|---|
| 300679 | 0 | 1 | 2 |

`282366`: 5 → 6 after one GET (74 s). Closing reads at 2026-11-26T11:27:22Z: 282366 = 28, 300679 = 3. Production noise cannot be 100% excluded, but the controlled id incremented exactly once per single GET.

**Consequence:** if the client re-fetched the question key on mount, each page view would increment `view_count` **twice** (GSSP GET + client revalidation GET). Strategy: `revalidateOnMount: false` on the question query (page, with an explanatory comment) — the seeded value is used until an explicit mutation or focus revalidation, matching the pre-migration fetch cadence of **1 GET per view**.

**Personalization preserved [SOURCE + TESTED]:**
- Like/bookmark UI state is driven by the client `user/action…type_param=like` SWR queries matched against `dataMe` (user profile), not by per-user fields in the question body.
- The only per-user field in the question body is `is_user_saved` (bookmark icon); the like/save mutations' `onSuccess` handlers call `mutateQuestion()` (and `muatteAnswer()`/`mutateAnswerLike()`) which re-fetch the question with the Bearer token — so personalization updates immediately on user action, same as before.
- Focus-triggered revalidation (`revalidateOnFocus`, default) still runs when the tab regains focus — pre-existing behavior, unchanged. [TESTED — network capture]

---

## 3. Test Results

`node --test tests/*.test.cjs` → **51/51 pass, 0 fail** [TESTED, final build]:

| Suite | Tests |
|---|---|
| `tests/question-answer-ssr.test.cjs` (new, Step 4) | 30 |
| `tests/source-reference-ssg.test.cjs` (Step 3) | 11 |
| `tests/ssr-foundation.test.cjs` (Step 1/2 baseline) | 6 (+4 subtests counted by the runner → 51 total) |

Step 4 coverage (TDD — the suite was written first and watched fail on the missing module):

- **Key identity**: the three seeded keys are character-for-character the client `useSWR` keys; the similar key uses the API question id, not the route param.
- **Shape validation**: valid/invalid question, answers, and similar bodies (including `status: false`, non-array `result`, `result[0]` non-object, empty arrays valid for answers/similar).
- **GSSP decision logic** with injected `fetchApi`: wave ordering (similar not fetched when the question fails or is empty), not-found, 502 via `res.statusCode`, optional-endpoint failures omit only their key, invalid route id makes **zero** API calls.
- **Per-locale titles**: `other_contents` locale selection, origin fallback, `title`/`content` fallbacks, ` | {parsa}` suffix per locale.
- **Description sanitization/truncation**: tag stripping before entity decode (escaped `&lt;b&gt;` survives as literal text), entity decoding, whitespace collapse, ≤160 char word-boundary truncation, empty-answer fallback to title.
- **Canonical**: per-locale prefixing.
- **Compiled-module end-to-end** (5 tests): the actually-built `.next/server/pages/question_answer/[id].js` module is loaded (webpack thenable, Step 3 convention) with a mocked `global.fetch` — asserting seeded keys/values, 404, and the 502 contract against the real GSSP.

---

## 4. Build Results

- `NEXT_TELEMETRY_DISABLED=1 npm run build` → **exit 0** [TESTED, final build].
- `/question_answer/[id]` listed as `ƒ (Dynamic) server-rendered on demand` (11.7 kB / 394 kB) — before this step the route had no non-locale server entry at all (CSR shells only). [TESTED]
- No warnings or errors related to the page in the build output.

---

## 5. Raw-HTML Verification (standalone production server, final build)

Run against `node .next/standalone/server.js` (port 3100, `HOSTNAME=127.0.0.1`), with `public/` and `.next/static` copied in — the exact Dockerfile layout. Artifacts in the temp ledger dir. All [TESTED]:

| Case | URL | HTTP | `lang`/`dir` | `<title>` | desc (chars) | canonical | robots meta |
|---|---|---|---|---|---|---|---|
| fa origin question | `/question_answer/282366` | 200 | `fa`/`rtl` | `به نظر شما آثار اعتقاد به مهدويت چيست ؟ \| پارسا` | 156 | `https://parsaqa.com/question_answer/282366` | none |
| en origin question | `/en/question_answer/332008` | 200 | `en`/`ltr` | `Are Imams (a.s) infallible and innocent? What is the Shia vi… \| Parsa` | 157 | `https://parsaqa.com/en/question_answer/332008` | none |
| ar view of fa-origin | `/ar/question_answer/282366` | 200 | `ar`/`rtl` | `ما هي آثار الاعتقاد بالمهدوية في رأيك؟ \| بارسا` | 156 | `https://parsaqa.com/ar/question_answer/282366` | none |
| fr view of fa-origin | `/fr/question_answer/282366` | 200 | `fr`/`ltr` | `به نظر شما آثار اعتقاد به مهدويت چيست ؟ \| Parsa` (origin fallback — no fr `other_contents`) | 156 | `https://parsaqa.com/fr/question_answer/282366` | none |
| Unknown id | `/question_answer/999999999` | **404** (standard Next 404 page) | — | — | — | — | — |
| Non-numeric id | `/question_answer/abc` | **404**, zero API calls | — | — | — | — | — |

**Content in initial HTML (scripts stripped):**

- fa page: fa question title + fa answer content (`اعتقاد به توحيد`) present.
- ar page: **Arabic** `other_contents` title in `<title>`; answer body is the **fa-origin** content (no client-side assumption of translated answers — streaming translation swaps in client-side afterward).
- en page: en origin title + en answer content (`WE BELIEVE that an Imam should be free of guilt`) present.
- Similar-questions panel: the `slice(5, 10)` items' content present in the body HTML (the panel renders seeded data directly — no loading gate on it).
- `__NEXT_DATA__.props.pageProps` carries all three seeded keys under the exact client key strings, plus `ssrLocale`, `ssrTranslations`, and `seo`.

---

## 6. API-Failure Verification (502 path, end-to-end)

`NEXT_PUBLIC_API_BASE_URL` is **inlined at build time** into the server bundle (verified: a standalone server started with a different runtime env var still hit the build-time API), so the failure path was tested with a temporary `.env.local` (`http://127.0.0.1:59999`) and a dedicated rebuild — `.env.local` deleted afterward, and the final build re-verified (§5). [TESTED]

| Case (API dead) | Result |
|---|---|
| `/question_answer/282366` | **HTTP 502**; body = 3.4 kB shell with `pageProps: {}`, site chrome present, no fabricated question content; server log: `[question_answer/282366] question API failed: Request to "user/question" failed: fetch failed` |
| `/question_answer/999999999` | **HTTP 502** (question fetch fails before the empty-result 404 path — correct precedence) |
| `/question_answer/abc` | **HTTP 404** — route validation short-circuits, no API call attempted |

---

## 7. Browser Verification (OpenCode in-app browser, standalone server, final build)

All [TESTED]. Fresh tab per locale, single document load, no interaction before capture:

| Check | fa 282366 | en 332008 | ar 282366 | fr 282366 |
|---|---|---|---|---|
| Console errors | **0** | **0** | 1 — pre-existing streaming-translate 404¹ | 1 — same pre-existing 404 |
| Console warnings | 0 | 0 | 0 | 0 |
| Hydration errors/mismatches | none | none | none | none |
| `lang`/`dir` | `fa`/`rtl` | `en`/`ltr` | `ar`/`rtl` | `fr`/`ltr` |
| `document.title` correct | ✔ | ✔ | ✔ | ✔ (origin fallback) |
| Question + answer in DOM | ✔ | ✔ | ✔ (fa-origin answer, per design) | ✔ |
| Similar panel rendered | ✔ | — | — | — |
| Full-page spinner visible | **no** | — | — | — |
| Screenshot | full content, no spinner | — | — | — |

¹ `POST https://api.t.parsaqa.com/user/general/translate` returns 404 — this is the page's **pre-existing** streaming-translation call (unchanged code; not in the diff) and it only fires when the answer's origin language ≠ locale. It 404s the same way it did pre-migration whenever that flow runs.

**Network behavior on a clean load (fa) [TESTED]:**

- **0** client GETs of `user/question?id=282366` — `revalidateOnMount: false` holds; the `view_count` strategy is effective (§2.8).
- 1 GET of `user/question/answer` (client revalidation, unchanged), 1 similar GET (unchanged default), plus the pre-existing `user/action` and `user/source?size=10` calls.
- Tab-focus revalidation of the question key was observed later (pre-existing `revalidateOnFocus` behavior, unchanged).

**404 page in browser** (bogus id): standard Next 404 (`صفحه مورد نظر پیدا نشد!` + back-to-home), no crash. [TESTED]

**Logged-in flows (answer submission, like, comment, bookmark): UNVERIFIED** — no credentials available in this environment. The mutation code paths are untouched by the diff (the only nearby change is the `onSuccess`-driven `mutateQuestion()` re-fetch, which already existed); personalization state sources are unchanged (§2.8).

---

## 8. CDN / Cache Investigation

**[SOURCE — repo inspection]:** no CDN, nginx, or proxy configuration exists in the repo. `docker-compose.yml` is a plain `3001:3000` port map to the standalone Next server; `next.config.mjs` defines no `headers()`; only the sitemap pages set `Cache-Control` (Step 2). There is **no evidence of a CDN in front of the deployed origin** [UNVERIFIED for the live `parsaqa.com` deployment — no access from this environment].

**Consequences (documented, no claims made beyond evidence):**

- No cache policy was added or changed on this route (the brief's `public, s-maxage` was **not** applied).
- GSSP runs **on every render** in this environment; it cannot be claimed to run only on CDN cache misses, because no CDN layer is verifiable here. If a CDN is added later, GSSP output is cacheable by design (no per-request cookies in the render inputs).
- No `Cache-Control` was set on the page; the pre-migration cache behavior (none) is preserved.

---

## 9. view_count Investigation (summary)

- **Verdict [TESTED]:** the GET has a side effect — it increments `view_count`. Controlled: 300679 `0 → 1 → 2` across single GETs (60 s / 127 s apart); 282366 `5 → 6` (74 s apart). Closing reads 2026-11-26T11:27:22Z: 282366 = 28, 300679 = 3.
- **Strategy [TESTED]:** `revalidateOnMount: false` on the question SWR query → **1 GET per page view** (GSSP only), same as the pre-migration client-only fetch. Browser network capture confirms 0 client question GETs on a clean load.
- **Personalization [SOURCE + TESTED]:** preserved — like/bookmark state comes from client `user/action` queries + `dataMe`; the `is_user_saved` field refreshes via the pre-existing `onSuccess` mutation re-fetches (with Bearer token).
- **Residual:** focus-triggered revalidation (pre-existing `revalidateOnFocus` default) still re-GETs the question when a tab regains focus — identical to pre-migration behavior; net view_count cost per real page view is unchanged.

---

## 10. Regression Test Results

- Full suite: **51/51 pass** on the final build [TESTED].
- Production build green; all other routes unchanged in output [TESTED].
- No other page's behavior changed: `_app.js` fallback contract unchanged (pages without `ssrFallback` unaffected — covered by the Step 3 backward-compat tests, still green) [TESTED].
- Homepage spot check in browser: renders normally [TESTED].

---

## 11. Remaining Issues, Risks, and Explicitly Deferred Items

Carried over from the assessment / pre-existing, **not** introduced by this step:

1. **`fr` `translation.json` missing many keys** (`views`, `answer`, `submit_answer`, …) — pre-existing gap; `/fr/*` renders the raw key names for those strings. Out of scope (Step 4 scope is the 3 seeded endpoints + metadata). The fr page still SSRs correctly (origin-fallback title verified).
2. **Streaming translate endpoint 404s** (`user/general/translate` lacks the `/api/` prefix in the client call) — pre-existing client behavior, untouched.
3. **`user/source?size=10` dead fetch** — consumed by a handler never called in JSX (assessment grep); preserved, not seeded.
4. **`view_count` never rendered in the UI** — pre-existing.
5. **`moment(undefined)` quirk** when an answer is missing — pre-existing, preserved.
6. **Hardcoded Persian `'پسند افزوده شد'` toast** — pre-existing i18n gap.
7. **CDN layer [UNVERIFIED]** — §8; no cache-policy claim made.
8. **fr has 0 questions** (sitemap excludes fr) — fr question URLs will 404 via GSSP correctly; no fr content to SSR.
9. **Logged-in flows UNVERIFIED** (§7) — no credentials in this environment; mutation code untouched.
10. **502 body is a bare shell** (site chrome + spinner, no error message) — acceptable per the brief's "degraded render"; a friendlier 502 UI is a product decision.

---

## 12. Environment Incidents (disclosed, non-product)

1. **Stale server on port 3102** answered a "fixed-build" probe before the fix build was loaded (EADDRINUSE left the previous server running) — initially masked the 502 fix as "not working". Resolved by killing all `node server.js` before each restart; re-verified cleanly.
2. **Standalone `public/` copy nesting** — `cp -R public .next/standalone/public` nested a new `public/` inside the existing one, causing static-asset 404s in the browser (logos). Resolved by removing and re-copying flat; assets then 200. No product impact.
3. **`NEXT_PUBLIC_API_BASE_URL` build-time inlining** (documented in §6) meant runtime env overrides had no effect — an expected framework behavior, but it cost one dead-end debugging pass before the `.env.local` rebuild approach.

---

## 13. GO / NO-GO

## **GO** ✅

**Rationale:**

- All brief requirements implemented in exactly the permitted files (1 modified page, 1 new helper, 1 new test file, this report) — no scope expansion, no `_app.js`/`api.js`/helper changes.
- SSR content (question title, answer, similar panel) is in the **initial HTML** for all four locales with correct `lang`/`dir`; metadata (single-string title, sanitized ≤160-char description, canonical) present; no robots/hreflang/OG as specified.
- Error contract proven end-to-end: unknown id → 404 (notFound), non-numeric id → 404 with zero API calls, upstream failure → **true 502** via the only mechanism Next 15.2's Pages Router supports (`res.statusCode` + `{ props: {} }`), optional-endpoint failures degrade without stalling.
- 51/51 tests (30 new) and a green production build; the built server module itself is under test.
- Browser-verified: zero hydration errors, content before hydration, no spinner flash, 0 client question re-fetches (`view_count` strategy effective), all four locales, 404 page.
- `view_count` side effect measured on the live API and neutralized (1 GET/view, personalization preserved); CDN absence documented with no over-claiming.
- Git state: branch `develop`, HEAD `59d086a "phrase 3"` — **no commits, no pushes**; temporary `.env.local` deleted.

**Working tree at completion** (`git status --short`, 2026-11-26): 12 modified (the 11 pre-existing Phase-4 modifications incl. `yarn.lock` kept + `pages/question_answer/[id]/index.js`), plus the new untracked `components/seo/questionAnswerSsr.cjs`, `tests/`, and the Phase-4 report docs. No other files touched.
