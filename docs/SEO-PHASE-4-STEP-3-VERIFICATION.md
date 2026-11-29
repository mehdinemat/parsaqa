# Phase 4 — Step 3: Pre-Implementation Technical Verification

**Status:** Verification/clarification only. **No project files were modified, created, or committed.** No implementation started.
**Purpose:** Verify or correct the claims in `docs/SEO-PHASE-4-STEP-3-ASSESSMENT.md` against the **actually installed** dependencies and source, and confirm the implementation scope.
**Method:** Every load-bearing claim below was verified by reading the installed source or by running a focused test against the real dependencies — not assumed. Verified facts are marked ✅; inferences are marked **inference**; anything not confirmable is marked **UNVERIFIED**.

---

## 0. Environment (verified, not assumed)

| Dependency | Declared (`package.json`) | Resolved (lockfile / installed on disk) |
|------------|---------------------------|------------------------------------------|
| `swr` | `^2.3.3` | **2.3.3** (`package-lock.json` `node_modules/swr` → `2.3.3`; `require('swr/package.json').version` → `2.3.3`) |
| `next` | `15.2.0` | **15.2.0** |
| `react` / `react-dom` | `^19.0.0` | **19.0.0** |

All SWR behavior findings below are from the **SWR 2.3.3** source in `node_modules/swr/dist/index/index.mjs` (the CJS/ESM build actually used).

---

## 1. Verified findings

### 1.1 API request count across locales — **the assessment's claim is INCORRECT** ❗

The assessment stated: *"the data is identical across `fa`/`en`/`ar`/`fr` → **one server fetch per endpoint is shared by all four locales**."*

**This is wrong as an implementation statement.** Verified by an empirical build:

- I built a minimal Next.js 15.2.0 i18n app (4 locales, `localeDetection: false`) whose `getStaticProps` writes a counter file, reusing the project's `node_modules`.
- **Result:** `getStaticProps` was called **exactly 4 times** during `next build` — once per locale, with `context.locale` = `fa`, `en`, `ar`, `fr` (in that order). The build also emitted **4 separate static files** (`fa.html`, `en.html`, `ar.html`, `fr.html`).
- The project's own Step 2 build confirms the same: `.next/server/pages/{fa,en,ar,fr}/aboutus.html` — four independent static generations.

**Therefore:**
- **Each endpoint is called once per locale → 4× per endpoint per build → 8 API calls per production build** (2 endpoints × 4 locales), **not 2**.
- **Each locale gets its own independent static generation** (separate `getStaticProps` invocation + separate HTML output).
- **There is no caching mechanism that shares a fetch across locales.** Next.js's Pages Router i18n does not deduplicate `getStaticProps` across locale variants. The assessment conflated *"the response is identical across locales"* (true — the endpoints take no `lang` param) with *"the fetch is shared/called once"* (false — it is called 4 times).

**ISR revalidation across locale variants (verified behavior + inference):** ISR revalidation is triggered **per locale variant, on demand** — a request to `/en/source_reference` revalidates only the English variant (2 API calls); a request to `/ar/...` revalidates only Arabic. Locale variants are not revalidated together. *(Per-variant, on-demand ISR is Next.js's documented behavior; the per-locale static generation is the verified basis for it.)*

**Does the plan introduce "unnecessary duplicate" requests?** The 4× per-endpoint build-time fetches are **inherent** to per-locale `getStaticProps` and are not a defect of the plan. They are a one-time build cost; the live API served these endpoints fine under `curl`. Whether to reduce them (e.g., a build-time in-memory dedupe cache in `getStaticProps`) is an **optimization**, not a correctness requirement, and carries a caveat: a module-level cache only dedupes if all four locale generations run in the **same Node process** — Next may parallelize static generation across workers, which is **UNVERIFIED** for this setup. **Recommendation: accept the 4× build-time cost** (simplest, matches Next's natural behavior); treat dedup as optional and only if the backend is rate-limit-sensitive.

### 1.2 SWR `fallback` + `isLoading` + the current render condition — **the assessment's plan is INSUFFICIENT** ❗

This is the most important correction. I ran focused tests with the **actual SWR 2.3.3 + React 19** mirroring `pages/source_reference`'s `isLoading ? <Skeleton> : <list>` condition.

**Verified source facts (SWR 2.3.3, `index.mjs`):**
- Line 148: the global `SWRConfig` `fallback` is resolved per key → `config.fallback[key]`. ✅ (So adding `fallback` to `_app.js` **does** reach the hooks.)
- Line 245: on render with no cache, `data` = the fallback. ✅ (Fallback data **is** available on the first client render — `hasData: true` in my test.)
- Lines 170–179: `shouldStartRequest = revalidateIfStale !== false` → **`true` by default** (independent of whether fallback exists).
- Lines 181–192: when `shouldStartRequest` is true and there's no cached entry, the snapshot is forced to `{ isValidating: true, isLoading: true, ... }`.
- Line 272: `isLoading = cached.isLoading ?? defaultValidatingState`.

**Empirical result (server `renderToString`):**

| Scenario | Current `isLoading ? <Skeleton> : <list>` | `data ? <list> : <Skeleton>` |
|----------|------------------------------------------|------------------------------|
| **Fallback present** | **`SKELETON`** ❌ (data exists but `isLoading: true`) | **`LIST(n=2)`** ✅ |
| **No fallback** (build fetch failed) | `SKELETON` ✅ | `SKELETON` ✅ |

**Conclusions:**
- **`fallback` alone does NOT put the list in the initial SSR HTML.** Because `revalidateIfStale` defaults to `true`, the initial snapshot forces `isLoading: true`, so the page's current `isLoading ? <Skeleton> : <list>` renders the **skeleton** in the server HTML even though the data is present. The data would only appear on the client after the background revalidation — a skeleton flash, and **no list content for crawlers**. This defeats the SEO purpose.
- **The fix is to change the page's render condition to be data-based** (`data ? <list> : <Skeleton>`), **keeping the SWR key unchanged**. This renders the list on the server (from fallback) and on the first client render, and still shows a skeleton when there is genuinely no data (build-time fetch failure). This is the standard SWR+SSG pattern and is the smallest safe change.
- **`isLoading` can indeed remain `true` while fallback data is available** — confirmed (`{ isLoading: true, isValidating: true, hasData: true }`). So the assessment's implicit assumption that `fallback` would suppress the loading state is false; the render condition must key off `data`.

**Initial HTML ↔ first client render consistency (verified/inference):** With the data-based condition, both the server render and the first client render resolve `data` to the same fallback (line 245 uses the same code path on both), so **no hydration mismatch**. *(First-render parity is inferred from the shared `data` resolution; a full `hydrateRoot` run was not possible — no DOM library (jsdom/happy-dom) is installed, see §5.)*

**Background revalidation after hydration — VERIFIED (source, lines 516–524):** After mount, because `shouldDoInitialRevalidation` is true and fallback `data` is defined, SWR takes the `else` branch: `rAF(softRevalidate)` — a **deferred background revalidation** (next animation frame). So **yes, the client issues one background revalidation request after hydration** (the "duplicate" request), but it is deferred so it does not block rendering. This is stale-while-revalidate and preserves the existing client-side refetching. To suppress it entirely you'd set `revalidateOnMount: false` (changes revalidation semantics globally) — **not recommended**; keep the single deferred revalidation.

### 1.3 Error handling / `Promise.allSettled` — **partially sufficient, needs refinement** ⚠️

Reviewed against the actual `serverApi.cjs` and `ssrTranslations.cjs`:

| Failure mode | Protected by `Promise.allSettled`? | Notes |
|--------------|-----------------------------------|-------|
| **Build-time network/HTTP/JSON error** (fetch rejects) | ✅ Yes | `serverApi.cjs` throws on non-2xx and on bad JSON (verified, lines 69–82). `allSettled` catches the rejection. |
| **ISR revalidation failure** | ✅ Yes | Same code path re-runs on revalidation; a rejection is caught the same way. |
| **Invalid / unexpected response structure** (HTTP 200 but wrong shape, e.g. `data.result` is `null` or `data` not an array) | ❌ **No** | `allSettled` marks it `fulfilled` and seeds it into the fallback. The page's `dataReferences?.data?.result?.map(...)` would then throw at render (`.map` on `null`) → React error / broken HTML. **A 200-with-wrong-shape is NOT caught by `allSettled`.** |
| **Non-serializable `getStaticProps` values** | ✅ Not a real risk here | `serverApi.cjs` returns `response.json()` — always JSON-serializable by construction. Omitting a failed key is also fine. (Low risk; noted for completeness.) |
| **Translation-loading failure** | ❌ **No** (separate concern) | `getLocaleTranslations` **throws** on a missing/invalid `translation.json` (verified, `ssrTranslations.cjs` lines 19–30). It is **not** inside `allSettled`. |

**The "do not fabricate empty data" constraint is respected by omission, but only for rejections** — a structurally-invalid 200 response would still be seeded. **Refinement required:** after each fetch resolves, **validate the expected shape** (`user/public-figure` → `body.data` is an object with `result` an array; `user/source` → `body.data` is an array). If validation fails, **omit that key from `ssrFallback`** (let the client do its normal SWR fetch) rather than seeding malformed data or substituting an empty array. This preserves current client-side behavior and never ships fabricated data.

**Recommended safe fallback strategy (per key):**
1. `Promise.allSettled([ fetchPublicApi("user/public-figure"), fetchPublicApi("user/source") ])`.
2. For each: if `fulfilled` **and** the shape validates → include in `ssrFallback`. Otherwise → **omit** that key (client falls back to its existing SWR fetch + skeleton; identical to today's behavior when data is absent).
3. Never replace a failed/invalid response with a fabricated `[]`/empty object.

**Translation loading:** `getLocaleTranslations` throwing at build time is **acceptable as fail-fast** (it reads a local file; a missing/corrupt locale file is a genuine deployment defect that should surface at build). Do **not** silently swallow it — but it must be **separate from** the API `allSettled` guard so an API failure doesn't mask a real translation problem. (If the team prefers resilience over fail-fast for translations, that is an explicit decision to document — default recommendation: fail-fast.)

---

## 2. Corrections to the original assessment

| # | Original assessment claim | Correction |
|---|---------------------------|------------|
| C1 | "one server fetch per endpoint is shared by all four locales" | **Incorrect.** `getStaticProps` runs **once per locale (4×)**; each endpoint is fetched **4× per build (8 total)**. No cross-locale caching exists. The *response* is locale-independent, but the *requests* are not shared. |
| C2 | Step 3: "Pass the server-fetched bodies as SWR `fallback` … makes the first client render use the server data (no skeleton/empty flash)." | **Insufficient as written.** With the page's current `isLoading`-based render condition, `fallback` alone still renders a **skeleton** in the SSR HTML (verified). The plan must **also change the page's render condition to be data-based** (`data ? <list> : <Skeleton>`), keeping the SWR key unchanged. |
| C3 | Step 5: "`Promise.allSettled` … a failure … is simply omitted from `ssrFallback`." | **Partially correct.** `allSettled` handles *rejections* but **not** a 200-with-wrong-shape response. Add **per-response shape validation**; omit the key on invalid shape (never fabricate). Also, translation loading is a **separate** failure path not covered by `allSettled`. |

*(Everything else in the assessment — endpoint list, public accessibility, response shapes, dead-code findings, fr translation gap, layout SSR-safety, SEO/indexability — remains **accurate** and is re-confirmed below.)*

---

## 3. SWR loading behavior — recommended implementation

**Verified behavior summary (SWR 2.3.3):**
- `fallback` (global `SWRConfig`) makes server data available on the first client render (`data` = fallback). ✅
- `isLoading` is forced `true` in the initial snapshot when `revalidateIfStale` is default (`true`), **regardless of fallback**. So the current `isLoading ? <Skeleton> : <list>` shows a skeleton in the SSR HTML.
- A **single deferred background revalidation** fires after hydration (`rAF(softRevalidate)`).

**Smallest safe solution (no SWR-key change, no legacy-page breakage):**

1. **`pages/_app.js`:** `<SWRConfig value={{ fetcher, fallback: pageProps?.ssrFallback }}>` — backward-compatible (non-SSR pages pass `undefined`).
2. **`pages/source_reference/index.js`:** change the two render conditions from `isLoading`-based to **data-based**:
   - References `GroupBox`: `isLoading={!dataReferences?.data?.result}` (i.e. "loading" ⇔ no list data).
   - Sources `GroupBox`: `isLoading={!dataSource?.data}`.
   - (Equivalently, render `data ? <list> : <Skeleton>`.) The `useSWR("user/public-figure")` / `useSWR("user/source")` **keys are unchanged**; only the boolean passed to `GroupBox` changes.
   - This preserves the skeleton for the genuine no-data case (build fetch failed → key omitted → client fetches → skeleton until it resolves) and shows the list whenever data (server or client) is present.
3. **Keep the default `revalidateIfStale`/`revalidateOnMount`** — accept the single deferred background revalidation (stale-while-revalidate). Do **not** set `revalidateOnMount: false` (would change global revalidation semantics).

**Why this is the minimal safe fix:** it touches only the page's render condition (one boolean per box) plus the already-planned `_app` `fallback` line. It does not alter any SWR key, does not add config that affects legacy pages, and it is what actually gets the list into the SSR HTML.

---

## 4. Error-handling recommendations

- **Wrap both fetches** in `Promise.allSettled`; treat each independently.
- **Per-key gate = `fulfilled` AND shape-valid:**
  - `user/public-figure`: `body && typeof body === "object" && Array.isArray(body.data?.result)`.
  - `user/source`: `body && typeof body === "object" && Array.isArray(body.data)`.
  - If a key fails to fetch **or** fails validation → **omit it from `ssrFallback`**. The client then runs its existing SWR fetch and shows the skeleton until it resolves — identical to today's behavior when data is absent.
- **Never substitute fabricated empty data** for a failed or malformed response.
- **Translation loading** stays **outside** the API guard (fail-fast on a bad locale file is correct); an API failure must not mask a translation failure or vice versa.
- **Result:** a flaky API at build/ISR time never fails the build and never ships malformed/fabricated data; the page degrades to its current client-side behavior.

---

## 5. Remaining risks

| # | Risk | Status / mitigation |
|---|------|---------------------|
| R1 | **4× per-endpoint build-time fetches** (8 total) from per-locale `getStaticProps`. | Inherent to Next i18n SSG; one-time build cost. Accept by default. Optional build-time dedupe cache only if the backend is rate-limit-sensitive — and only effective if all 4 locale generations share one process (**UNVERIFIED** whether Next parallelizes them here). |
| R2 | **`fallback` alone does not render the list in SSR HTML** with the current condition. | **Mandatory** data-based render-condition change (§3). Verified empirically. |
| R3 | **First client render / hydration parity** for the data-based condition. | Inferred from the shared `data` resolution (line 245) on server and client. A full `hydrateRoot` run was **UNVERIFIED** — no DOM library (jsdom/happy-dom) is installed in this repo. Low risk (same code path both sides), but should be confirmed in the browser during implementation. |
| R4 | **200-with-wrong-shape API response** not caught by `allSettled`. | Add per-response shape validation (§4). Verified gap in source. |
| R5 | **ISR `revalidate: 3600` only meaningful on an ISR-capable host.** | Same caveat as Step 2; deployment target must support ISR. |
| R6 | **fr translation gap** (4 of 5 keys missing) + **title content mismatch** (`"Submit Question"` on a Sources page) + **hardcoded Persian sort `<Select>`**. | Pre-existing content issues; deferred to the implementation phase. fr must get the 4 keys before fr SSR ships. |
| R7 | **Localized source names** — page renders `fa_source_name` in all locales; API provides `en_source_name` (no ar/fr names). | SSR **preserves** current behavior. A product/content decision, not an SSR blocker. |

**Explicitly UNVERIFIED (not assumed):** (a) whether Next parallelizes the 4 locale `getStaticProps` runs across worker processes (affects the optional dedupe-cache option); (b) the exact default `size`/pagination ceiling of `user/source` with no `size` param (live call returned 21; full count unknown — does not affect correctness since server and client use the same key); (c) a full client-side `hydrateRoot` parity check (no DOM lib installed).

---

## 6. Implementation scope reconfirmation

Reconfirmed against the current source (no changes made this step):

- ✅ **Only `/source_reference`** is migrated. (No other page's `getStaticProps`/rendering is touched; the only shared edit is the backward-compatible `_app` `fallback` line.)
- ✅ **Existing SWR keys remain unchanged.** The plan changes only the *boolean* passed to `GroupBox` and adds a `fallback` to `SWRConfig`; the `useSWR("user/public-figure")` and `useSWR("user/source")` keys are untouched.
- ✅ **Existing client-side interactions remain unchanged.** The single deferred background revalidation preserves the current client refetching; click-through to `/questions_filter` with `public_figure_id`/`source_id` + `filter` is untouched.
- ✅ **Existing Persian source-name rendering is preserved** (`fa_source_name` stays).
- ✅ **Sitemap and robots remain unchanged.** No change to `sitemap.js`, `robots.txt`, or `routePolicy.js` proposed.
- ✅ **No unrelated cleanup/refactoring.** The dead tag `useSWR`, `postRequest`, and unused imports are noted as a **separate, optional, later** task — explicitly excluded from the migration itself.

---

## 7. Final GO / NO-GO decision

## **GO — with two mandatory plan corrections** ✅

**Rationale:** The migration is still a clean, low-risk fit (two public, locale-independent endpoints; proven SSR-safe layout; Step 2 infrastructure in place; env var present at build time). However, verification surfaced **two corrections that must be folded into the implementation plan before GO is valid**:

1. **(Correction C2 / Risk R2 — mandatory):** `fallback` alone is **not** sufficient. The plan **must** also change the page's render condition from `isLoading`-based to **data-based** so the list actually appears in the SSR HTML. (Verified: without it, the SSR HTML ships a skeleton.)
2. **(Correction C3 / Risk R4 — mandatory):** The `Promise.allSettled` guard **must** be augmented with **per-response shape validation** and a "omit key on invalid shape" rule, so a 200-with-wrong-shape response is never seeded and no empty data is fabricated.

**Also documented (non-blocking):** the build makes **8 API calls (2 endpoints × 4 locales)**, not 2 (Correction C1) — accepted as inherent build cost, dedupe optional; `revalidate: 3600` requires an ISR-capable host (R5).

**Gate before implementation:** confirm the deployment target supports ISR (R5) and get a product decision on localized source names (R7). Neither blocks the core migration. R3 (client hydration parity) should be confirmed in the browser during implementation since it could not be fully verified here.

---

*Verification complete. No project files were modified, created, or committed. No implementation was started.*
