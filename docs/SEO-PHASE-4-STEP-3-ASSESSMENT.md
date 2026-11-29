# Phase 4 — Step 3: Source Reference SSR Migration — Assessment

**Status:** Assessment only. **No project files were modified, created, or committed.** No implementation started.
**Branch:** `develop` (working tree untouched)
**Scope:** Technical plan for migrating `/source_reference` to SSR/SSG using the Step 2 shared infrastructure.
**Reference reports:** `docs/SEO-PHASE-4-STEP-1-REPORT.md`, `docs/SEO-PHASE-4-STEP-2-REPORT.md`

---

## 1. Files Inspected

| File | What was checked |
|------|------------------|
| `pages/source_reference/index.js` (351 lines, single file — no sub-routes) | All imports, every `useSWR` call, response access patterns, render-time browser-API usage, `Head`/title, click handlers. |
| `pages/index.js` (homepage) | Cross-checked how `user/source` and `user/public-figure` are consumed (public page, response shapes). |
| `pages/profile/index.js`, `pages/questions_filter/index.js`, `pages/question_answer/[id]/index.js`, `pages/new_question/index.js` | Confirmed the two endpoints' response shapes and public usage elsewhere. |
| `components/lib/api.js` | Client `fetcher` (`axios.get(baseUrl + url)` → `response.data`) and `baseUrl = NEXT_PUBLIC_API_BASE_URL + '/api/'`. |
| `components/lib/serverApi.cjs` | Server `fetchPublicApi(pathname, { params, timeoutMs, headers })` — GET-only, no auth, `NEXT_PUBLIC_API_BASE_URL + /api/`, JSON parse. |
| `components/lib/ssrTranslations.cjs` | `getLocaleTranslations(locale)`, `SUPPORTED_LOCALES`, `DEFAULT_LOCALE`. |
| `components/lib/localeI18n.cjs` | `createLocaleI18n(locale, resources)`. |
| `components/mainLayout.js` | SSR-safety (localStorage only in effects/handlers) and `menuDefault` prop. |
| `pages/_app.js` | SSR gate, `I18nextProvider`, `<SWRConfig value={{ fetcher }}>` (no `fallback` yet). |
| `pages/_document.js` | Locale-derived `lang`/`dir`. |
| `components/seo/routePolicy.js` | Indexability of `/source_reference`. |
| `components/seo/sitemap.js` | Sitemap inclusion (`/source_reference` for fa/en/ar). |
| `public/locales/{fa,en,ar,fr}/translation.json` | Which of the page's translation keys exist per locale. |
| `.env` | `NEXT_PUBLIC_API_BASE_URL=https://api.t.parsaqa.com` (loaded by Next at build time). |
| Live API (`api.t.parsaqa.com`) | `curl` GET on `user/public-figure`, `user/source`, `user/category/tag` — confirmed public + shapes. |

---

## 2. Existing API Endpoints & SWR Keys

The page issues **three** `useSWR` calls, but only **two** results are rendered.

| # | SWR key (cache key) | Live? | Endpoint (GET, `baseUrl` = `{API}/api/`) | Params | Auth? | Response shape (live-verified) |
|---|---------------------|-------|------------------------------------------|--------|-------|--------------------------------|
| 1 | `user/public-figure` | ✅ **rendered** | `/api/user/public-figure` | none | **No** (public) | `{ status, message, data: { total_count, result: [ { id, full_name, bio, father_name, priority, birthday, image_url, type, website, question_count, answer_count, created_at } ] } }` — 25 items |
| 2 | `user/source` | ✅ **rendered** | `/api/user/source` | none | **No** (public) | `{ status, message, data: [ { id, fa_source_name, en_source_name, source_link, logo_link, priority, question_count, created_at } ] }` — 21 items (**direct array**, not `.result`) |
| 3 | `` `user/category/tag?name__icontains=${inputValue}` `` = `user/category/tag?name__icontains=` | ⚠️ **dead** | `/api/user/category/tag?name__icontains=` | `name__icontains` (always empty) | **No** (public) | `{ status, data: { result: [...] } }` — 10 items |

**Critical finding — dead data dependency (#3):**
- `inputValue` is `useState("")` and `setInputValue` is **never called** (there is no input control in the JSX). So the key is always `user/category/tag?name__icontains=`.
- `dataTag` and `isLoadingTag` are **never referenced** in the render output.
- The endpoint is public (live-verified: `status: true`, 10 tags) but the fetch is a pure client-side side effect that renders nothing.

**Dead code (imported/declared, never used):** `postRequest` (an `axios.post` that reads `localStorage.getItem("token")` — defined at line 31, **never called**), plus unused imports `IsLogin`, `MultiSelectComboBox`, `useSWRMutation`, `useEffect`, `useRef`, `yupResolver`, `useForm`, `Yup`, `GoArrowLeft`.

**Response-shape difference (must be mirrored exactly by the SSR helper's fallback):**
- `user/public-figure` → list is at `data.result[]` (items read as `val.id`, `val.image_url`, `val.full_name`).
- `user/source` → list is the `data[]` array itself (items read as `val.id`, `val.logo_link`, `val.fa_source_name`, `val.question_count`).

---

## 3. SWR Integration Details

| Question | Answer |
|----------|--------|
| Cache keys | Plain relative endpoint strings: `"user/public-figure"`, `"user/source"`, and the dead tag key. No params object form. |
| Client fetcher | `fetcher = (url) => axios.get(baseUrl + url).then(r => r.data)` — i.e. the SWR cache stores the **JSON body** `{ status, message, data }`. |
| `useSWRInfinite` / custom cache | **None.** Plain `useSWR`; no `mutate`, no `dedupingInterval`, no `revalidateOnMount`, no `fallbackData`. |
| Server-prefetchable? | **Yes** — both live keys are public, locale-independent, and stable. Ideal for `getStaticProps` + `revalidate`. |
| How to seed the client cache | Pass the server-fetched bodies as SWR `fallback` (see §6, Step 3). The fallback value per key must be the full JSON body (matching what the client `fetcher` returns), keyed by the **relative** SWR key (e.g. `"user/public-figure"`), not the full URL. |
| Duplicate request after hydration? | **Yes, one background revalidation** (stale-while-revalidate) — by SWR design. See §6, Step 4 for the exact behavior and the optional suppression. |

**Locale-independence (important for SSG simplicity):** neither live endpoint takes a `lang` parameter. The data is identical across `fa`/`en`/`ar`/`fr` → **one server fetch per endpoint is shared by all four locales.** No per-locale API variant is needed.

---

## 4. Shared SSR Infrastructure (current state) & Integration Risks

| Component | Current state | Source-Reference-specific risk |
|-----------|---------------|-------------------------------|
| `serverApi.cjs` — `fetchPublicApi` | GET-only (method enforced), native `fetch`, `NEXT_PUBLIC_API_BASE_URL + /api/`, `params`/`timeoutMs`/`headers`, JSON parse, no auth. **Not yet integrated into any page** — this page would be its **first real consumer**. | Low. It matches both endpoints (public GET, no params needed). The two endpoints need **no** params here, so the simple call form suffices. Must be wrapped in `try/catch`/`allSettled` so a build-time API failure doesn't fail the build (see Step 5). |
| `ssrTranslations.cjs` | `getLocaleTranslations(locale)` reads `public/locales/{locale}/translation.json`. | **fr gap:** the page uses 5 keys; `fr` has only `menu_resources`. Missing in fr: `Linking_based_on`, `sources`, `sources_title`, `submit_your_question`. Without adding them, the fr SSR HTML would show raw keys. |
| `localeI18n.cjs` | `createLocaleI18n` builds an isolated instance (does not touch the react-i18next default — fixed in Step 2). | None. Same pattern as About Us. |
| `_app.js` | SSR gate `isLoading = !hasSsrTranslations && (!isLanguageSet \|\| !ready)`; wraps SSR pages in `I18nextProvider`; **`<SWRConfig value={{ fetcher }}>` has no `fallback`.** | **The one required shared-infra change:** add `fallback: pageProps?.ssrFallback` to `SWRConfig`. This is backward-compatible (non-SSR pages pass `undefined`). It is the enabling piece for seeding SWR from server data. |
| `_document.js` | Locale-derived `lang`/`dir`. | None. `fa`/`ar` RTL, `en`/`fr` LTR already correct. |
| `mainLayout.js` | `localStorage` only inside effects/handlers; `menuDefault` prop. | None — About Us already SSRs through the identical `<MainLayout menuDefault={true}>`, proving server-safety. |

**Render-time safety of the page itself:** the page has **no** render-time `window`/`document`/`localStorage` access (the only `localStorage` reference is inside the unused `postRequest`). All Chakra components used (`Box`, `HStack`, `VStack`, `Flex`, `Text`, `Select`, `Avatar`, `Skeleton`, `Container`, `Center`) are SSR-safe. The `<Skeleton>` loading state is a normal SSR-fallback UI, not a blocker.

---

## 5. SEO Requirements

- **Content that must be in the initial HTML:** the two lists — مراجع (`user/public-figure`: 25 figures with image + name) and منابع (`user/source`: 21 sources with logo + name + question count), plus the page heading (`t("menu_resources")`) and intro line. This is the entire indexable value of the page.
- **Title:** present but **content-mismatched** — currently `t("parsa") | t("submit_your_question")` = e.g. `Parsa | Submit Question`, which does not describe a Sources/References page. **Recommend** (as a plan step, not now) switching to the `menu_resources` key (e.g. `Parsa | References & Sources`) and adding a `meta name="description"`.
- **Canonical:** **Not needed** — the page has **no pagination or query-parameter variants** (the sort `<Select>` is decorative with three identical hardcoded Persian "جدیدترین" options and does not change the URL; the tag input is dead). Single canonical URL per locale.
- **Indexability / query params:** No query-string behavior to preserve or deduplicate. `/source_reference` is already **indexable** (not in `routePolicy`'s noindex list) and in the sitemap for `fa`/`en`/`ar`.
- **Sitemap / robots:** **Must remain unchanged** (per scope). No change proposed.

**Pre-existing content gaps (note, out of scope to fix now):**
1. `<title>` uses the wrong key ("Submit Question" for a Sources page).
2. The sort `<Select>` options are hardcoded Persian (`جدیدترین` ×3), untranslated and non-functional.
3. `user/source` items render `fa_source_name` in **all** locales, even though the API also returns `en_source_name`. So `/en/`, `/ar/`, `/fr/` show **Persian** source names. (No `lang` param exists; `ar`/`fr` names are not available from this endpoint at all.) This is a content decision for the team, not an SSR blocker — SSR must **preserve** current behavior (Persian names) and not silently change it.
4. `/fr/source_reference` is indexable (route policy) but **excluded from the sitemap** (fr is omitted in `sitemap.js` STATIC_PAGES) — a pre-existing inconsistency, out of scope.

---

## 6. Proposed Implementation Plan (7 steps)

> This is a **plan only** — no files changed in this step. The sequence is ordered so each step is independently verifiable.

### Step 1 — Server-side data fetching
**File:** `pages/source_reference/index.js`
Add `getStaticProps({ locale })` that:
- Selects locale via `SUPPORTED_LOCALES.includes(locale) ? locale : DEFAULT_LOCALE`.
- Fetches **both** live endpoints with `serverApi.cjs`: `fetchPublicApi("user/public-figure")` and `fetchPublicApi("user/source")` (no params needed).
- Returns the JSON bodies as the data source for the fallback (Step 3).
- Sets `revalidate: 3600` (lists change rarely; matches Step 2's About Us cadence).

**Why:** the page's only indexable content is these two public lists; they are locale-independent, so one fetch per endpoint serves all four locales.

### Step 2 — Translation loading (fa/en/ar/fr)
**File:** `pages/source_reference/index.js`
In the same `getStaticProps`, call `getLocaleTranslations(selectedLocale)` and return it as `ssrTranslations` (plus `ssrLocale`) — identical to the About Us pattern already in `pages/aboutus/index.js`.
**File:** `public/locales/fr/translation.json`
Add the 4 missing fr keys (`Linking_based_on`, `sources`, `sources_title`, `submit_your_question`) so the French SSR output is fully translated rather than raw-keyed.
**Why:** reuses the proven Step 2 translation strategy; closes the fr gap so no locale shows raw keys.

### Step 3 — SWR fallback / cache hydration
**File:** `pages/source_reference/index.js` — return `ssrFallback` from `getStaticProps`, an object keyed by the **relative** SWR keys:
```
{
  "user/public-figure": <public-figure body>,
  "user/source": <source body>,
}
```
(each value is the full JSON body — exactly what the client `fetcher` stores).
**File:** `pages/_app.js` — the **one shared change**: `<SWRConfig value={{ fetcher, fallback: pageProps?.ssrFallback }}>`.
**Why:** seeding SWR's `fallback` makes the first client render use the server data (no skeleton/empty flash, no hydration mismatch), and it requires **no change to the page's `useSWR` calls or their keys** (keys are preserved verbatim). Non-SSR pages pass `ssrFallback: undefined`, so this is fully backward-compatible.
**Alternative (if a shared `_app` change is undesirable):** pass `fallbackData` per `useSWR` call in the page. Recommended: the global `fallback` (reusable for every future SSR page, zero page-key edits).

### Step 4 — Client hydration & duplicate-request prevention
**File:** none required (behavior of Step 3).
**What happens:** the `fallback` data renders immediately on hydrate; SWR then performs **one** background revalidation (stale-while-revalidate) to keep data fresh. That single deduped request is **expected SWR behavior and is not a defect** — it also preserves the current client-side refetching.
**Optional suppression (team decision, not default):** add `revalidateOnMount: false` to the `SWRConfig` value to fully suppress the post-hydrate refetch. Trade-off: data stays at the build/ISR time until a manual `mutate`. **Recommendation: keep the single revalidation** (matches SWR design and "preserve existing client-side interactions").
**Why:** answers the explicit "will the client issue a duplicate request" question — yes, one, and it's the intended stale-while-revalidate refresh.

### Step 5 — Error & empty-state handling
**File:** `pages/source_reference/index.js`
Wrap the two fetches so a failure **never fails the build/ISR**:
```
const [refs, sources] = await Promise.allSettled([
  fetchPublicApi("user/public-figure"),
  fetchPublicApi("user/source"),
]);
const ssrFallback = {};
if (refs.status === "fulfilled")  ssrFallback["user/public-figure"] = refs.value;
if (sources.status === "fulfilled") ssrFallback["user/source"] = sources.value;
```
- If a fetch fails at build/ISR time, that key is simply omitted from `ssrFallback`; the client then runs its **normal** SWR fetch (current behavior) and fills the list — graceful degradation, no build failure.
- The existing `Skeleton` (`GroupSkeleton`) already handles the empty/loading state when a key has no fallback.
**Why:** a flaky API at build time must not break static generation; the page degrades to today's client-side behavior.

### Step 6 — SEO metadata (metadata only; not to be applied in this assessment)
**File:** `pages/source_reference/index.js`
- Change `<title>` from `t("parsa") | t("submit_your_question")` to the `menu_resources` key (e.g. `Parsa | References & Sources`) so the title matches the page.
- Add `<meta name="description" content={t(...)} />` (a new `source_reference_description` key in all four locales).
**Why:** fixes the content-mismatched title and adds the missing meta description for crawlers. **Explicitly deferred** — the assessment scope says "do not change SEO metadata yet," so this is a planned step for the implementation phase.

### Step 7 — Regression testing
**No file changes** — verification checklist:
- Raw HTML for `/source_reference`, `/en/...`, `/ar/...`, `/fr/...`: both lists present with translated content, correct `lang`/`dir`/title, no spinner, no `noindex`, `ssrFallback` present in `__NEXT_DATA__`.
- Hydration: zero console errors/mismatch on all four locales; no broken images.
- Client language switch + navigation back to a non-SSR page (e.g. `/`) renders the correct locale (regression guard, same class of bug fixed in Step 2).
- **Non-SSR regression:** `/`, `/questions_filter`, `/question_answer/[id]`, `/aboutus`, `/login`, `/profile` still 200 with **no** `ssrFallback` in their `__NEXT_DATA__` (confirm the `_app` `fallback` change is inert for them).
- Click-through from a مرجع/منبع item to `/questions_filter` with the correct preselect query (`public_figure_id`/`source_id` + `filter`) still works.
- `npm run build` succeeds; `/source_reference` reports `● (SSG) (uses getStaticProps)`; `node --test tests/ssr-foundation.test.cjs` still green.
- Optional cleanup (separate, low-risk task): remove the dead tag `useSWR`, `postRequest`, and unused imports — **only after** the SSR migration is verified, and as its own reviewable change.

---

## 7. Exact Proposed File Changes (summary)

| File | Change | Type |
|------|--------|------|
| `pages/source_reference/index.js` | Add `getStaticProps` (fetch 2 endpoints + translations, return `ssrLocale`/`ssrTranslations`/`ssrFallback`, `revalidate: 3600`); import `getLocaleTranslations` + `fetchPublicApi`. (Step 6 title/meta change is a separate planned edit.) | Modify |
| `pages/_app.js` | Add `fallback: pageProps?.ssrFallback` to `<SWRConfig value={{ fetcher }}>`. | Modify (only shared-infra edit) |
| `public/locales/fr/translation.json` | Add 4 missing fr keys. | Modify |
| *(optional, later)* `pages/source_reference/index.js` | Remove dead tag `useSWR` + `postRequest` + unused imports. | Modify (separate task) |
| *(optional, later)* `public/locales/{fa,en,ar,fr}/translation.json` | Add `source_reference_description` key (Step 6). | Modify |

**No changes to:** `sitemap.js`, `robots.txt`, `routePolicy.js`, `api.js`, `serverApi.cjs`, `ssrTranslations.cjs`, `localeI18n.cjs`, `_document.js`, or any other page.

---

## 8. Recommended Implementation Sequence

1. **`public/locales/fr/translation.json`** — add the 4 missing fr keys (independent, low risk, done first so translations are complete before the page is wired).
2. **`pages/_app.js`** — add the SWR `fallback` (the enabling shared change; safe/backward-compatible on its own).
3. **`pages/source_reference/index.js`** — add `getStaticProps` (fetch + translations + fallback, with the `allSettled` error guard).
4. **Build + raw-HTML verification** for all four locales (Step 7 checks).
5. **Browser verification** — hydration, language switch, navigation, click-through (Step 7).
6. **SEO metadata (Step 6)** — title + meta description (only after the SSR rendering is verified stable).
7. **Optional dead-code cleanup** — last, as its own reviewed change.

---

## 9. SSR Feasibility

**Feasible — clean fit.**
- Two public, locale-independent list endpoints, no pagination/query variants, no user-specific data → ideal for `getStaticProps` + `revalidate` (ISR).
- The exact shared infrastructure needed (`serverApi.cjs` for data, `ssrTranslations.cjs`/`localeI18n.cjs` for i18n, the `_app` SSR gate) already exists from Step 2. `serverApi.cjs` would get its **first real page integration** here.
- Layout (`MainLayout`) is proven SSR-safe (About Us precedent). No render-time browser APIs in the page.
- The **only** new shared-infrastructure surface is adding `fallback` to `SWRConfig` in `_app.js` — small, backward-compatible, and reusable for every future SSR page.

---

## 10. Risks & Unresolved Questions

| # | Item | Type | Mitigation / status |
|---|------|------|---------------------|
| 1 | **Build-time API failure** breaks SSG generation if `getStaticProps` throws. | Risk | `Promise.allSettled` guard (§Step 5): omit the failed key, let the client fetch. Verified approach. |
| 2 | **fr translation gap** — 4 of the page's 5 keys missing in `fr`. | Risk | Add the 4 keys (§Step 2). Otherwise fr SSR shows raw keys. |
| 3 | **`revalidate: 3600` (ISR) only triggers on an ISR-capable host.** | Risk / caveat (same as Step 2) | On a plain static host, data refreshes only on rebuild. Deployment target must support ISR. |
| 4 | **Localized source names** — page renders `fa_source_name` in all locales; API provides `en_source_name` (no `ar`/`fr` names). | Open question (content) | SSR **preserves** current behavior. Whether to show `en_source_name` on the en locale (and what for ar/fr, where no localized name exists) is a product/content decision, **not** an SSR blocker. |
| 5 | **Title content mismatch** (`"Submit Question"` on a Sources page) + hardcoded Persian sort `<Select>`. | Open question (content) | Deferred to Step 6 (title) / noted (select). Not an SSR blocker. |
| 6 | **`/fr/source_reference` indexable but absent from sitemap** (fr omitted in `sitemap.js`). | Open question (pre-existing) | Out of scope; noted only. |
| 7 | **Public accessibility of endpoints** — assumed public. | Verified | Live `curl` (no auth) returned `status: true` for all three endpoints, and the public homepage consumes #1/#2. **Confirmed.** |
| 8 | **`user/source` default page size** — this page calls `user/source` with **no** `?size`, while other pages pass `?size=10`/`?size=100`. | Minor | The SSR fallback must use the **same key** (`user/source`, no params) as the client to seed the exact cache entry; live call returned 21 items, matching the client's bare key. Keep the key identical. |

**Unverified (explicitly):** the backend's exact default `size`/pagination ceiling for `user/source` when no `size` param is sent (live call returned 21; the full count is unconfirmed). This does not affect SSR correctness (server and client use the same key) but is worth noting if the list is expected to grow.

---

## 11. GO / NO-GO Recommendation

## **GO** ✅

**Rationale:** Every prerequisite is met and verified from source + live API:
- Both live data endpoints are **public, locale-independent, and stable** (live-confirmed), with known response shapes — a textbook SSG/ISR fit.
- The Step 2 shared infrastructure covers i18n (`ssrTranslations`/`localeI18n`), the SSR gate, and the server API helper; the **only** new shared change is a one-line, backward-compatible `fallback` addition to `SWRConfig`.
- The layout is proven SSR-safe; the page has no render-time browser dependencies.
- The residual work is small and well-scoped: one `getStaticProps`, one `_app` line, four fr translation keys, and an optional SEO title/description fix.

**Gate before implementation:** (a) confirm the deployment target supports ISR for `revalidate` to be meaningful, and (b) get a product decision on localized source names (Risk #4) if that is desired — otherwise implement preserving current Persian-name behavior. Neither blocks the core SSR migration.

---

*Assessment complete. No files were modified, created, or committed. No implementation was started.*
