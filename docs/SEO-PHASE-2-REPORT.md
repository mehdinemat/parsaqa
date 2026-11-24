# Phase 2 Report — Fix Soft 404 and Unknown Routes

**Date:** 2026-11-18
**Branch:** `develop`
**Scope:** Remove the soft-404 catch-all `pages/[locale]/index.js` so unknown URLs return a real HTTP 404 with the existing custom 404 page, while keeping built-in Next.js i18n (fa/en/fr/ar) fully intact. No SEO metadata, robots.txt, or sitemap was added in this phase.

---

## 1. Files Modified and Deleted

| File | Change | Reason |
|---|---|---|
| `pages/[locale]/index.js` | **Deleted** (file + now-empty `[locale]/` directory) | It was a dynamic single-segment route that matched **any** unknown top-level URL and rendered a generic `<h1>{t('title')}</h1>` stub with **HTTP 200** — the soft-404 source. It is *not* part of the built-in i18n mechanism (i18n is driven entirely by the `i18n` block in `next.config.mjs`), so deleting it removes the soft-404 without affecting locale routing. |
| `components/seo/routePolicy.js` | **Modified** — removed the obsolete `"/[locale]"` entry from `NOINDEX_EXACT` | The route pattern no longer exists. Unknown routes are now protected by the HTTP 404 status code itself (never indexable), which supersedes the noindex workaround that Phase 1 had added for this stub. All other policy entries are unchanged. |

**Not modified (inspected only):** `pages/_app.js` (Phase 1 change untouched), `pages/404.js` (custom 404 preserved as-is), `next.config.mjs` (no rewrites/redirects exist; i18n config untouched), `pages/_document.js`.

**Git state:** the 27 pre-existing uncommitted deletions (`pages/audio`, `pages/dashboard/*`, `pages/news/*`, …) are preserved untouched. The only new working-tree change from this phase is ` D pages/[locale]/index.js` (plus the `routePolicy.js` edit inside the still-untracked `components/seo/` folder created in Phase 1).

---

## 2. How Built-in i18n Routing Works Here (inspection notes)

- `next.config.mjs` declares `i18n: { locales: ["fa","en","fr","ar"], defaultLocale: "fa", localeDetection: false }` and contains **no** `rewrites`, `redirects`, or `headers`.
- With built-in i18n, Next.js automatically serves every page under each locale prefix (`/aboutus`, `/en/aboutus`, …). This is handled by the framework from the config block — it does **not** depend on a `[locale]` page file.
- `pages/[locale]/index.js` was an ordinary dynamic route that happened to be named `[locale]`. It only matched paths that no real page handles, i.e. it acted as a catch-all for unknown single-segment URLs (at both the top level and under locale prefixes, e.g. `/en/xyz` consumed `en` as the locale and `xyz` as the `[locale]` segment).
- Multi-segment unknown paths (`/random/nested/path`) never matched the single-segment `[locale]` route and already returned a real 404 — confirmed in the before-baseline.

---

## 3. HTTP Status Results for Every Tested URL

### Before (baseline, production build of unmodified code, `node .next/standalone/server.js`)

| URL | HTTP | Rendered page | Verdict |
|---|---|---|---|
| `/xyzabc123` | **200** | `page:"/[locale]"` (generic stub) | ❌ soft-404 |
| `/random-page` | **200** | `page:"/[locale]"` | ❌ soft-404 |
| `/en/random-page` | **200** | `page:"/[locale]"` | ❌ soft-404 |
| `/robots.txt` | **200** | `page:"/[locale]"` | ❌ soft-404 (hijacked reserved path) |
| `/sitemap.xml` | **200** | `page:"/[locale]"` | ❌ soft-404 (hijacked reserved path) |
| `/random/nested/path` | 404 | `page:"/404"` | ✅ (already correct — multi-segment) |
| `/` | 200 | `page:"/"` | ✅ control |

### After (fresh production build with the fix, same server mode)

**Public routes — expected HTTP 200 + correct page:**

| URL | HTTP | Rendered page | Locale | Correct page? |
|---|---|---|---|---|
| `/` | 200 | `/` | fa | ✅ |
| `/en` | 200 | `/` | en | ✅ |
| `/ar` | 200 | `/` | ar | ✅ |
| `/fr` | 200 | `/` | fr | ✅ |
| `/aboutus` | 200 | `/aboutus` | fa | ✅ |
| `/en/aboutus` | 200 | `/aboutus` | en | ✅ |
| `/ar/aboutus` | 200 | `/aboutus` | ar | ✅ |
| `/fr/aboutus` | 200 | `/aboutus` | fr | ✅ |
| `/questions_filter` | 200 | `/questions_filter` | fa | ✅ |
| `/en/questions_filter` | 200 | `/questions_filter` | en | ✅ |
| `/source_reference` | 200 | `/source_reference` | fa | ✅ |
| `/en/source_reference` | 200 | `/source_reference` | en | ✅ |
| `/question_answer/123` | 200 | `/question_answer/[id]` | fa | ✅ |
| `/en/question_answer/123` | 200 | `/question_answer/[id]` | en | ✅ |
| `/login` | 200 | `/login` | fa | ✅ |
| `/en/login` | 200 | `/login` | en | ✅ |
| `/profile` | 200 | `/profile` | fa | ✅ |
| `/admin_dashboard/login` | 200 | `/admin_dashboard/login` | fa | ✅ |
| `/new_question` | 200 | `/new_question` | fa | ✅ |
| `/result_search` | 200 | `/result_search` | fa | ✅ |
| `/api/hello` | 200 | (JSON API route) | — | ✅ |

**Unknown routes — expected HTTP 404 + custom 404 page:**

| URL | HTTP | Rendered page | Custom 404? |
|---|---|---|---|
| `/xyzabc123` | **404** | `/404` | ✅ |
| `/random-page` | **404** | `/404` | ✅ |
| `/en/random-page` | **404** | `/404` | ✅ |
| `/ar/random-page` | **404** | `/404` | ✅ |
| `/fr/random-page` | **404** | `/404` | ✅ |
| `/random/nested/path` | **404** | `/404` | ✅ (unchanged) |

**Reserved SEO paths — expected HTTP 404 (files intentionally not created yet):**

| URL | HTTP | Rendered page | Correct (no longer the locale stub)? |
|---|---|---|---|
| `/robots.txt` | **404** | `/404` | ✅ |
| `/sitemap.xml` | **404** | `/404` | ✅ |

**Matrix total: 29/29 checks passed, 0 failures** (21 public + 6 unknown + 2 reserved paths).

Notes on "correct page rendered":
- Page identity was verified via the `page` field in `__NEXT_DATA__` of the raw server-rendered HTML (pre-hydration).
- The custom 404 page (`pages/404.js`, unmodified) is confirmed served by the HTTP 404 status + `page:"/404"`. Its visual content (404 images, "page not found" text) renders after client-side i18n hydration, exactly like all other pages on this site (audit C2 — spinner-gated SSR); that architecture is unchanged and out of scope for this phase.

### i18n regression test results

Locale resolution verified via the `locale` field in `__NEXT_DATA__` of the raw HTML:

| URL | Resolved locale | Expected | Result |
|---|---|---|---|
| `/` | `fa` | fa | ✅ |
| `/en` | `en` | en | ✅ |
| `/ar` | `ar` | ar | ✅ |
| `/fr` | `fr` | fr | ✅ |
| `/en/aboutus` | `en` | en | ✅ |
| `/ar/aboutus` | `ar` | ar | ✅ |
| `/fr/aboutus` | `fr` | fr | ✅ |
| `/en/question_answer/123` | `en` | en | ✅ |
| `/en/login` | `en` | en | ✅ |

**9/9 locale resolutions correct.** No regression in localized pages: all four locales serve the correct home/about/list/detail/auth pages, and unknown sub-paths under each locale (`/en/…`, `/ar/…`, `/fr/…`) now 404 instead of soft-200.

### Phase-1 regression check (noindex policy still intact)

| URL | robots-noindex count | Expected | Result |
|---|---|---|---|
| `/login` | 1 | 1 | ✅ |
| `/en/login` | 1 | 1 | ✅ |
| `/admin_dashboard/dashboard` | 1 | 1 | ✅ |
| `/profile` | 1 | 1 | ✅ |
| `/` | 0 | 0 | ✅ |
| `/en` | 0 | 0 | ✅ |
| `/aboutus` | 0 | 0 | ✅ |
| `/en/aboutus` | 0 | 0 | ✅ |
| `/question_answer/123` | 0 | 0 | ✅ |
| `/questions_filter` | 0 | 0 | ✅ |
| `/source_reference` | 0 | 0 | ✅ |

**11/11 correct** — removing the catch-all did not disturb the Phase 1 indexing policy.

---

## 4. Production Build Results

| Check | Result |
|---|---|
| Baseline `next build` (before deletion, unmodified code) | ✅ PASS — 150/150 static pages, `/[locale]` present in route table |
| Fresh `next build` (after deletion) | ✅ PASS — **145/145** static pages; `/[locale]` gone from the route table; all other routes and sizes identical (the −5 pages are exactly the deleted route × 5 locale variants) |
| Server validation | ✅ All 29 route checks + 9 locale checks + 11 noindex checks passed against the production server |
| Lint | No ESLint config in repo; build reported "Compiled successfully", no type/lint errors |

**Build/server-mode note (important for future phases):** the first validation run used `next start`, which returned HTTP 500 for *every* route (including `/`) with Next's own warning: `"next start" does not work with "output: standalone" configuration. Use "node .next/standalone/server.js" instead.` This was a test-harness artifact, not a code regression — the fresh standalone build places the server bundle under `.next/standalone/`, and `next start` could not find `.next/server/pages/index.js` (all routes failed identically, which a single deleted catch-all page could not cause). Validation was therefore re-run with the project's **actual production server** (per `Dockerfile`: `node .next/standalone/server.js`), mirroring the Dockerfile's runner stage (including the documented copy of `.next/static` into the standalone folder). All results in §3 are from that server. *In Phase 1, `next start` happened to work because the stale `.next` directory still contained older non-standalone server files; a fresh standalone build exposes the warning. For local production validation going forward, use the standalone server.*

---

## 5. Remaining SEO Issues (carried from audit/Phase 1, none newly introduced)

1. **No server-rendered content** (audit C2): initial HTML of every page — including the 404 page — is still the i18n loading spinner; real content and the custom 404 markup appear only after hydration. Indexable pages still deliver no crawlable content until the SSR phase.
2. **`/robots.txt` and `/sitemap.xml` still missing** — they now correctly return HTTP 404 (previously soft-200 stubs) and must be created in the next phase.
3. **`lang="en"` / `dir="rtl"` hardcoding** (audit C5) and **no hreflang** — unchanged.
4. **No titles/descriptions/canonical/OG/JSON-LD** — deliberately untouched per scope.
5. **Duplicate question URL** `/question_answer?id=` — noindexed, but the 301 redirect to `/question_answer/[id]` is still pending.
6. **Admin protection is client-side only** (`adminAuthGuard.js`) — noindex in place; server-level access control remains a security follow-up.
7. **Build observation (pre-existing):** `pages/question_answer/[id]` is a dynamic route without `getStaticPaths`, yet Next 15.2.0 prerenders it as static (build passes; same behavior as before this phase). The similar observation about `pages/[locale]` no longer applies (route deleted).

---

**Status: Phase 2 complete — soft-404 fixed, i18n intact, custom 404 preserved, all 29 route checks + 20 regression checks green. Awaiting approval before starting the next phase.**
