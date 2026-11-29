# Phase 4 — Step 3: `/source_reference` SSG Migration — Implementation Report

**Date:** 2026-11-25
**Branch:** `develop` (no commit, no push — per brief)
**Reference docs:** `docs/SEO-PHASE-4-STEP-3-ASSESSMENT.md`, `docs/SEO-PHASE-4-STEP-3-VERIFICATION.md`, `docs/SEO-PHASE-4-STEP-2-REPORT.md`

**Verification-status labels used throughout:**

- **[TESTED]** — proven by an automated test or a live observation (browser, curl, proxy log) performed during this task
- **[SOURCE]** — verified by reading the relevant source/config files
- **[INFERRED]** — reasoned from the above, not directly observed
- **[UNVERIFIED]** — could not be confirmed in this environment; explicitly flagged

---

## 1. Summary of Changes

`/source_reference` is now an **SSG page with ISR** (`getStaticProps` + `revalidate: 3600`). Both lists (public figures, sources) are fetched at generation time for all four locales, seeded into the SWR cache via a `fallback` in `pages/_app.js`, and rendered in the **initial static HTML** — no client-only skeleton on first paint. The page degrades gracefully when an API endpoint fails or returns an invalid shape: the failing key is omitted from the fallback (skeleton + client fetch), the valid key is still served, and generation never throws on API failure.

| Change | File |
|---|---|
| `getStaticProps` (4 locales, both endpoints, `Promise.allSettled`, exact shape validation, `revalidate: 3600`, 30 s build-time fetch budget) | `pages/source_reference/index.js` |
| Data-based loading conditions `isLoading={!dataReferences?.data?.result}` / `isLoading={!dataSource?.data}` (mandatory per the pre-implementation verification doc) | `pages/source_reference/index.js` |
| SWR `fallback: pageProps?.ssrFallback` (one line, backward-compatible) | `pages/_app.js` |
| 4 missing `fr` keys: `Linking_based_on`, `sources`, `sources_title`, `submit_your_question` | `public/locales/fr/translation.json` |
| New test suite (16 tests: 8 module-contract incl. a slow-response regression, 8 generated-HTML + backward-compat) — **test-only, no runtime impact** | `tests/source-reference-ssg.test.cjs` (new) |

Nothing else was touched. The pre-existing dead tag `useSWR`, `postRequest`, and unused imports were **deliberately left in place** per the brief.

---

## 2. Implementation Details

### 2.1 `getStaticProps` (`pages/source_reference/index.js`)

- Uses the shared `fetchPublicApi` (`components/lib/serverApi.cjs`) + `getLocaleTranslations` (`components/lib/ssrTranslations.cjs`) — the Step-2 infrastructure. **First real page integration of `serverApi.cjs`.**
- Selects `context.locale` (falls back to `fa`); loads translations **outside** the API guard, so a translation failure fails the generation **visibly** (asserted by test).
- Both endpoints fetched via `Promise.allSettled`:

  | Key (identical to the client SWR key) | Validation predicate (exact, per brief) |
  |---|---|
  | `user/public-figure` | `body && typeof body === "object" && Array.isArray(body.data?.result)` |
  | `user/source` | `body && typeof body === "object" && Array.isArray(body.data)` |

  A fulfilled response that fails its predicate is treated exactly like a rejection: **key omitted, never fabricated, other key kept, no throw.**
- **No `lang` query parameter** is sent; the data is locale-independent.
- **Build-time timeout:** `fetchPublicApi(..., { timeoutMs: 30000 })` on both calls. The helper's 8 s default was measured to be too small: under the build's concurrent per-locale load (4 locales × 2 endpoints in one burst) the live `user/public-figure` endpoint took **8.7–10.2 s** [TESTED, 8-parallel curl/fetch load test], so the default 8 s timeout **consistently dropped `user/public-figure` from every build's fallback** (observed in two full builds before the fix). A slow-but-valid response must not be sacrificed to a client-only fallback, so a generous 30 s budget is used. This was driven by a TDD regression test: "a slow (~9 s) but valid response is still seeded" — RED at 8182 ms (abort) with the default, GREEN after the fix [TESTED].
- Returns `{ props: { ssrLocale, ssrTranslations, ssrFallback }, revalidate: 3600 }`.

### 2.2 `pages/_app.js`

One line inside the existing `SWRConfig`: `fallback: pageProps?.ssrFallback`. Pages without `ssrFallback` (all other routes) pass `undefined` — behavior unchanged [TESTED: backward-compat test over `fa.html`, `fa/aboutus.html`, `fa/login.html`; none contains `ssrFallback`].

### 2.3 Data-based loading conditions

`isLoading={!dataReferences?.data?.result}` and `isLoading={!dataSource?.data}` (with explanatory comments). Per the pre-implementation verification doc, `fallback` alone is **insufficient** — with the old condition the seeded data would still render skeletons. Default SWR revalidation is preserved; **no** global `revalidateOnMount: false` anywhere.

### 2.4 French translations

| Key | Value |
|---|---|
| `Linking_based_on` | `Liaison basée sur` |
| `sources` | `Sources` |
| `sources_title` | `Références` |
| `submit_your_question` | `Poser une question` |

Chosen consistent with the file's existing style and the en slot mapping.

---

## 3. Results for All Four Locale Tests

Automated suite: `node --test tests/*.test.cjs` → **23/23 pass** (16 new + 6 pre-existing SSR-foundation tests) [TESTED].

New suite highlights (all [TESTED] against the compiled page module / real build output):

- `getStaticProps` present, `revalidate: 3600`
- locale selection for `fa/en/ar/fr` + fallback to `fa`
- both endpoints valid → both keys in `ssrFallback`, bodies preserved **verbatim**
- one endpoint fails → only that key omitted, other kept, no throw
- both endpoints fail → empty `ssrFallback`, no throw, no fabricated data
- HTTP 200 with wrong shape → omitted, never seeded
- slow (~9 s) valid response → still seeded (timeout headroom regression)
- translation failure → generation fails visibly
- per-locale generated HTML: real list content present (not skeletons), `lang`/`dir` correct, no `noindex`
- backward compatibility: non-SSR pages carry no `ssrFallback`

Production build: `NEXT_TELEMETRY_DISABLED=1 npm run build` → green, **143 pages**, `/source_reference` listed as `● (SSG)` at 4.94 kB / 368 kB [TESTED].

---

## 4. Actual HTML Verification Results (raw, per locale)

From the post-fix build's generated files (`.next/server/pages/{loc}/source_reference.html`) [TESTED]:

| Locale | `html` tag | Real content in initial HTML | Translated UI strings | Raw i18n keys leaked |
|---|---|---|---|---|
| `fa` | `lang="fa" dir="rtl"` | figure[0] + source[0] names present | `مراجع و منابع`, `مرتبط سازی بر اساس`, `مراجع`, `منابع` | no |
| `en` | `lang="en" dir="ltr"` | same real names | `References &amp; Sources` (correct HTML escaping), `Link based on`, `Sources`, `References` | no |
| `ar` | `lang="ar" dir="rtl"` | same real names | `المراجع والمصادر`, `الربط بناءً على`, `المراجع`, `المصادر` | no |
| `fr` | `lang="fr" dir="ltr"` | same real names | `Références et sources`, `Liaison basée sur`, `Sources`, `Références` | **no** (checked `sources_title`, `Linking_based_on` explicitly) |

`ssrFallback` in `__NEXT_DATA__` for all four locales: `user/public-figure` (25 items) + `user/source` (21 items). Persian `fa_source_name` values render in **all** locales — preserved by design (content decision deferred, see §10).

Note: `<title>` is not present in the static HTML because it is applied by `next/head` at hydration — same behavior as every other page (pre-existing; see §10).

---

## 5. Hydration & Real-Browser Verification [TESTED]

Performed in the OpenCode in-app browser against the **standalone production server** (`node .next/standalone/server.js`, port 3100, built exactly as the Dockerfile recipe does):

| Check | Result |
|---|---|
| First load `/source_reference` (fa) | Lists rendered from SSR data, 0 console errors/warnings, correct `lang`/`dir`, correct title |
| Hydration | **Zero** hydration-mismatch / React errors across all tested states (the only console errors are pre-existing 404/504s on external CDN image assets — `hamtaa.org`, `minio.aiparsa.ir` — identical on legacy pages) |
| Background revalidation after hydration | Exactly **1** `user/public-figure` + **1** `user/source` request (+ the pre-existing dead `user/category/tag` call, preserved) — no duplicate fetches |
| Click-through | Clicking a reference navigates client-side to `/en/questions_filter?public_figure_id=1&filter=reference` — query params preserved |
| Client-side back navigation | List re-renders, no errors |
| Language switch → `en` | `/en/source_reference`, `lang=en dir=ltr`, English strings, Persian data preserved |
| Language switch → `ar` | `/ar/source_reference`, `lang=ar dir=rtl`, Arabic strings |
| `fr` via direct URL | `/fr/source_reference`, `lang=fr dir=ltr`, **all 4 new French strings render, no raw keys** |
| Non-SSR regression | Homepage and other pages unaffected |

French is **not** offered in the language switcher menu — **pre-existing** [SOURCE: `hooks/useLocaleSwitch.js` `LOCALE_OPTIONS = [en, ar, fa]`; file not touched by this migration]. `/fr/*` URLs are directly reachable and indexable.

---

## 6. API Request Count per Build [TESTED]

Measured through an instrumented counting proxy (`api` → local proxy on `:3200` → upstream, every request logged) with `NEXT_PUBLIC_API_BASE_URL` overridden in a throwaway copy of the project:

- **Exactly 8 requests** per build = 4 locales × 2 endpoints, all in **one concurrent 6 ms burst** during static generation.
- **No dedupe/share cache**: each locale's `getStaticProps` runs independently (Next runs one generation per locale) — the same data is fetched 4×/build. This matches the correction established in the pre-implementation verification doc.
- **No additional requests** from any other page or endpoint during the build.
- The counting build's output was independent of the incident in §11: the 8-request burst occurred during the generation phase (12:53:35Z) and is fully valid.

**Consequence (inherent, documented):** a full production rebuild re-fetches 8×; ISR revalidation fetches 2× per revalidated locale page. The API load is modest, but the 4× duplication is real and is the accepted trade-off of per-locale SSG (data is locale-independent but Next has no cross-locale `getStaticProps` cache).

---

## 7. Failure-Scenario Verification [TESTED]

Same proxy with `FORCE_SOURCE_500=1` (proxy returns HTTP 500 for `/api/user/source`), full build of the copy:

- Build **exit 0** — generation never fails on an API error.
- `ssrFallback` in all four locales = `{"user/public-figure": 25 items}` only; the 500'd key is **omitted, never fabricated**.
- Visible HTML: figure list **rendered**, sources section **skeleton** (no source names, no crash); headings/labels intact.
- This is exactly the graceful-degradation contract from the plan.

A related real-world instance of the same path occurred during verification: with the old 8 s timeout, the live `public-figure` endpoint (8.7–10.2 s under build load) was dropped on **two consecutive production builds** while `source` survived — the guard worked as designed, and the timeout fix (§2.1) resolved it (afterwards both keys present in all four locales, verified in the final build and all 8 HTML assertions).

---

## 8. ISR (On-Demand Revalidation) Verification [TESTED]

Run in the throwaway copy with `revalidate: 2` (production value stays **3600** — only the throwaway copy's page was patched) and the counting proxy:

| Observation | Result |
|---|---|
| Response headers | `x-nextjs-cache: STALE` once stale; `Cache-Control: s-maxage=2, stale-while-revalidate=31535998` — standard ISR semantics |
| Stale request | Serves stale HTML **and** triggers a background revalidation — proxy log shows exactly one `public-figure` + `source` fetch pair per stale page request |
| Revalidation while endpoint failing (500) | Revalidated page keeps the skeleton; no crash, no fabricated data |
| Revalidation after endpoint recovery | **Next revalidated request serves the restored source list** — without any rebuild or redeploy (verified for `fa` and `en`) |

**Deployment support for ISR [SOURCE]:** `Dockerfile` runner stage copies `.next/standalone` and runs `CMD ["node", "server.js"]` — Next.js's own standalone server, which implements on-demand ISR. `docker-compose.yml` maps `3001:3000`, `NODE_ENV: main`, no read-only filesystem or volume restrictions, so `.next/server` is writable and revalidation cache writes work. Deployed via Drone → Kubernetes (`kubectl set image`) [SOURCE: `.drone.yml`].

**Caveat [INFERRED]:** each new container starts with the build-time prerender; the first hit within an hour serves that and revalidates on demand. ISR cache is per-container (no shared volume) — acceptable for `revalidate: 3600`.

**Not tested [UNVERIFIED]:** ISR behavior on the actual `main`/`stage` Kubernetes deployments (no access from this environment); everything above was demonstrated on the locally-run Next standalone/built server, which is the same `server.js` the Docker image runs.

---

## 9. Regression Test Results

- `node --test tests/*.test.cjs` → **23/23 pass** [TESTED] (re-run after the §11 recovery to rule out environment drift).
- Production build green, page count unchanged (143) [TESTED].
- Client interactions preserved: SWR keys unchanged, click-through params unchanged, dead code untouched, default SWR revalidation intact (§2.3, §5) [TESTED].
- No behavioral change to any other page: backward-compat test confirms no `ssrFallback` on non-SSR pages; homepage verified in browser [TESTED].

---

## 10. Remaining Issues, Risks, and Explicitly Deferred Items

Carried over from the assessment (unchanged by this migration):

1. **Title mismatch** — `submit_your_question` ("Submit Question") is the page title on a Sources page; content decision deferred to the SEO-metadata step.
2. **Hardcoded Persian `جدیدترین`** ×3 in the sort `Select` — pre-existing i18n gap, out of scope.
3. **`fa_source_name` rendered in all locales** — the API only provides `en_source_name` besides Persian; localized names are a content decision. SSR **preserves** current behavior (verified in §4).
4. **`/fr` indexable but absent from `sitemap.js`** — pre-existing, out of scope.
5. **External CDN image 404/504s** (`hamtaa.org`, `minio.aiparsa.ir`) — pre-existing content issue, unrelated to SSR.
6. **Backend default page size of `user/source`** (no `?size` param; 21 items observed live) — [UNVERIFIED] ceiling; no effect on SSR correctness (server and client use the identical key).
7. **`<title>` not in static HTML** (applied by `next/head` at hydration) — pre-existing pattern on all pages; crawlers execute JS on this site's pages (established in earlier phases). [SOURCE]
8. **Build-time API latency** — `user/public-figure` at 8.7–10.2 s under load is an **API-side** issue; the 30 s build budget absorbs it, but the backend should be asked to look at this endpoint. [TESTED timings]

---

## 11. Environment Incident (disclosed, non-product)

While measuring the API request count, a throwaway copy of the project (in the OS temp dir) used a **symlinked `node_modules`** pointing at the real repo. During a build of the copy, Next.js's automatic "install missing `@types`" step (`npm install @types/mdast @types/lodash.mergewith`, confirmed in npm debug logs) reified **through the symlink** and wiped the main repo's `node_modules`.

- **Impact:** main-repo `node_modules` emptied; no product files, git state, or build output affected.
- **Recovery:** `npm ci --legacy-peer-deps` (exit 0; `next` 15.2.0 restored; 23/23 tests re-run green).
- **Lesson applied:** all subsequent copy builds used a **real** `node_modules` copy. No further incidents.

Disclosed for transparency; it has no bearing on the implemented feature.

---

## 12. GO / NO-GO

## **GO** ✅

**Rationale:**
- All brief requirements implemented in exactly the 3 permitted files (+ 1 test-only file), verified by 16 new automated tests and live observations — no scope expansion.
- SSR data is in the initial HTML of all four locales with correct `lang`/`dir` and translations (including the 4 fixed `fr` keys, no raw keys).
- Hydration, navigation, click-through, and language switching verified in a real browser against the standalone production server; zero hydration errors.
- Failure paths proven: API 500 → skeleton + valid data kept, generation never fails; wrong shape → omitted; slow-but-valid → kept (with a regression test); translation failure → fails visibly.
- ISR semantics proven end-to-end on the same `server.js` the Docker image runs, including recovery from an endpoint failure without redeploy.
- API cost documented and measured: 8 requests/build, 2 per revalidated locale.

**Gate status (from the assessment):** (a) deployment supports ISR — **confirmed by source** (standalone `server.js`, writable FS) and empirically on the identical server; (b) localized source names — still an open content decision, non-blocking (behavior preserved).
