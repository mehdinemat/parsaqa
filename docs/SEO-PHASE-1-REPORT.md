# Phase 1 Report — Fix Global Indexing Directives

**Date:** 2026-11-18
**Branch:** `develop`
**Scope:** Remove the site-wide `noindex, nofollow` and introduce a centralized, route-specific indexing policy. No metadata (titles, descriptions, canonical, OG) was touched. No routes deleted. No dependencies added. Architecture unchanged (Pages Router).

---

## 1. Files Modified

| File | Change type |
|---|---|
| `pages/_app.js` | **Modified** — global noindex removed; route-conditional noindex injected |
| `components/seo/routePolicy.js` | **Created** — centralized indexing policy utility (the previously empty `components/seo/` folder) |

Nothing else was changed. All 27 pre-existing uncommitted file deletions in the working tree (`pages/audio`, `pages/dashboard/*`, `pages/news/*`, `pages/users/*`, etc.) were preserved exactly as found and are untouched by this phase.

---

## 2. Exact Changes Made

### 2.1 `pages/_app.js`

**Removed** (previously rendered unconditionally on every page):

```jsx
<Head>
  <meta name="robots" content="noindex, nofollow" />
  <meta name="googlebot" content="noindex, nofollow" />
</Head>
```

**Added:**

```jsx
import { isNoindexRoute } from "@/components/seo/routePolicy";
```

```jsx
  // Route-based indexing policy (centralized in components/seo/routePolicy.js):
  // public pages render without any robots meta, private pages render
  // "noindex, nofollow". Emitted in both render branches so the directive is
  // present in the initial server-rendered HTML of private routes.
  const robotsHead = isNoindexRoute(router.pathname) ? (
    <Head>
      <meta name="robots" content="noindex, nofollow" />
      <meta name="googlebot" content="noindex, nofollow" />
    </Head>
  ) : null;
```

The `{robotsHead}` element is rendered in **both** render branches of `MyApp`:

1. The loading-screen branch (rendered during SSR before i18n is ready) — this is what matters for crawlers, because the initial HTML of every page is this branch (see audit C2). Private routes therefore carry the noindex directive in the **initial server-rendered HTML**, verified with `data-next-head` attributes in the raw curl output.
2. The main app branch (post-hydration DOM stays consistent with the SSR HTML).

For indexable public routes `robotsHead` is `null` — no robots meta is emitted at all (absence = indexable by default).

### 2.2 `components/seo/routePolicy.js` (new)

Centralized policy with two lists and one exported function:

- `NOINDEX_EXACT` (Set, exact route-pattern match):
  `/login`, `/login/reset_password`, `/register`, `/forget_password`,
  `/two_step_login`, `/two_step_login/verify_code`, `/profile`, `/new_question`,
  `/assistant`, `/connection`, `/result_search`, `/question_answer` (the bare
  query-param form — see decision note in §3), and `/[locale]` (the catch-all
  stub page, so unknown top-level URLs can never be indexed).
- `NOINDEX_PREFIXES` (prefix match): `/admin_dashboard` — covers every
  admin sub-route (`/admin_dashboard/login`, `/admin_dashboard/dashboard`,
  `/admin_dashboard/rightSidebar`, …) including any added in the future.
- `isNoindexRoute(pathname)`:
  - Matches on `router.pathname`, which in the Pages Router is the **route pattern without the locale prefix** — e.g. `/en/login` resolves to pathname `/login`, so localized variants (fa/en/fr/ar) automatically inherit the same policy. Dynamic segments work the same way: `/en/question_answer/123` resolves to pathname `/question_answer/[id]`.
  - **Fails closed:** if the pathname is missing/empty, the function returns `true` (noindex), so a new route can never accidentally become indexable by omission.

### Design notes

- Matching against `router.pathname` (route pattern) instead of `router.asPath` (full URL) makes the policy immune to query parameters and locale prefixes — a single list covers all 4 locales and all dynamic instances.
- `router.pathname` is available during SSR in the Pages Router (the same file already relies on `router.locale` server-side), so the condition is correctly evaluated when the HTML is generated.
- No per-page `Head` edits were needed — the policy is applied once, centrally, which keeps it maintainable and guarantees no public page can inherit noindex from a global component.

---

## 3. Route Indexing Policy

**Indexable (no robots meta emitted), including all localized variants (`/en`, `/ar`, `/fr`):**

| Route | Notes |
|---|---|
| `/` | Homepage |
| `/aboutus` | Static about page |
| `/questions_filter` | Question list (pagination URL-ization is a later phase) |
| `/question_answer/[id]` | Canonical question detail (path form) |
| `/source_reference` | Sources & references |

**`noindex, nofollow` (robots + googlebot meta emitted in SSR HTML), including localized variants:**

| Route | Reason |
|---|---|
| `/login`, `/login/reset_password` | Auth |
| `/register` | Auth |
| `/forget_password` | Auth |
| `/two_step_login`, `/two_step_login/verify_code` | Auth |
| `/profile` | Personal AI chat / chat history (sessional) |
| `/new_question` | Utility form |
| `/assistant` | Empty shell page |
| `/connection` | Demo/test page |
| `/result_search` | Duplicates homepage search state |
| `/question_answer` (bare, `?id=` form) | Duplicate of `/question_answer/[id]`; scheduled for a 301 redirect to the path form in a later phase. **Decision beyond the explicit task list:** it was not in the provided indexable list, so it is noindexed now to avoid indexing duplicate content. |
| `/admin_dashboard/*` (all sub-routes, prefix match) | Private admin area |
| `/[locale]` (catch-all stub) | Unknown top-level URLs — must never be indexable |

**Not applicable:** `/api/hello` (API route, no HTML robots meta needed — per task).

---

## 4. Validation Results

Method: production build (`next build` → `next start -p 3100`) + raw `curl` of each URL (this is the **server-rendered HTML before any client-side hydration**, not the browser DOM). Each response was checked for `name="robots" content="noindex, nofollow"` and `name="googlebot" content="noindex, nofollow"`.

**Result: 33/33 checks passed (0 failures).**

### Public routes — expected: zero noindex meta

| Route | robots | googlebot | Result |
|---|---|---|---|
| `/` | 0 | 0 | OK |
| `/en` | 0 | 0 | OK |
| `/ar` | 0 | 0 | OK |
| `/aboutus` | 0 | 0 | OK |
| `/en/aboutus` | 0 | 0 | OK |
| `/ar/aboutus` | 0 | 0 | OK |
| `/questions_filter` | 0 | 0 | OK |
| `/en/questions_filter` | 0 | 0 | OK |
| `/question_answer/123` | 0 | 0 | OK |
| `/en/question_answer/123` | 0 | 0 | OK |
| `/source_reference` | 0 | 0 | OK |
| `/en/source_reference` | 0 | 0 | OK |

### Private routes — expected: both robots and googlebot noindex present

| Route | robots | googlebot | Result |
|---|---|---|---|
| `/login` | 1 | 1 | OK |
| `/en/login` | 1 | 1 | OK |
| `/login/reset_password` | 1 | 1 | OK |
| `/register` | 1 | 1 | OK |
| `/forget_password` | 1 | 1 | OK |
| `/two_step_login` | 1 | 1 | OK |
| `/two_step_login/verify_code` | 1 | 1 | OK |
| `/profile` | 1 | 1 | OK |
| `/en/profile` | 1 | 1 | OK |
| `/new_question` | 1 | 1 | OK |
| `/assistant` | 1 | 1 | OK |
| `/connection` | 1 | 1 | OK |
| `/result_search` | 1 | 1 | OK |
| `/question_answer` | 1 | 1 | OK |
| `/admin_dashboard/login` | 1 | 1 | OK |
| `/admin_dashboard/dashboard` | 1 | 1 | OK |
| `/en/admin_dashboard/dashboard` | 1 | 1 | OK |
| `/admin_dashboard/users` | 1 | 1 | OK |
| `/admin_dashboard/rightSidebar` | 1 | 1 | OK |
| `/xyzabc123unknown` (catch-all) | 1 | 1 | OK |
| `/en/xyzabc123unknown` (catch-all) | 1 | 1 | OK |

### Raw-HTML spot check (pre-hydration)

`/login` raw HTML contains, inside the initial document:

```html
<meta name="robots" content="noindex, nofollow" data-next-head=""/>
<meta name="googlebot" content="noindex, nofollow" data-next-head=""/>
```

The `data-next-head` attribute confirms the tags were emitted by `next/head` during server rendering (initial HTML), not injected after hydration. Public pages (`/`, `/en/question_answer/123`) contain zero occurrences of "noindex" in the raw HTML.

**Task acceptance criteria:**
- [x] Homepage has no noindex directive
- [x] About page has no noindex directive
- [x] Question detail pages (`/question_answer/[id]`) have no noindex directive
- [x] Login page has noindex
- [x] Profile page has noindex
- [x] Admin dashboard pages have noindex
- [x] Localized routes follow the same policy (`/en/*`, `/ar/*` verified)
- [x] Unknown routes do not become indexable (catch-all + fail-closed matching)

---

## 5. Build / Test Results

| Check | Result |
|---|---|
| Baseline `next build` **before** changes (unmodified code) | ✅ PASS — 150/150 static pages generated |
| `next build` **after** changes | ✅ PASS — 150/150 static pages generated; identical route table; `_app` chunk 147 kB → 148 kB (+1 kB from the policy import) |
| Production server (`next start -p 3100`) | ✅ Served all 33 validation URLs with HTTP 200 |
| Robots-meta matrix (raw SSR HTML) | ✅ 33/33 OK, 0 failures |
| Lint | No ESLint config exists in the repo; `next build` reported no lint/type errors ("Compiled successfully") |
| No unit test suite exists in the project | n/a |

No test failures occurred. Nothing was hidden.

---

## 6. Remaining Problems (out of Phase 1 scope, carried from the audit)

1. **No server-rendered content** (audit C2): initial HTML is still the loading spinner; all *content* (titles, question text) appears only after hydration + client-side API calls. Noindex is now correct in SSR HTML, but indexable pages still deliver no crawlable content until Phase 2 (SSR/ISR + server-side i18n).
2. **`/robots.txt` and `/sitemap.xml` still missing** — until Phase 2, crawlers get no crawl guidance or question-URL discovery. Note the `/[locale]` catch-all now emits noindex for unknown URLs, which mitigates (but does not remove) the soft-404 problem.
3. **`lang="en"` / `dir="rtl"` hardcoding** (audit C5) and **no hreflang** — unchanged in this phase.
4. **No titles/descriptions/canonical/OG/JSON-LD** — deliberately untouched per task scope.
5. **Duplicate question URL** `/question_answer?id=` is noindexed now but the 301 redirect to `/question_answer/[id]` is pending (later phase).
6. **Admin protection is still client-side only** (`adminAuthGuard.js`); noindex is in place, but server-level access control remains a security follow-up.
7. Build observation (pre-existing, not caused by this phase): `pages/question_answer/[id]` and `pages/[locale]` are dynamic routes **without `getStaticPaths`**, yet Next 15.2.0 prerenders them as static (build passes, baseline confirmed identical behavior). This is unusual and worth re-checking if routing behavior is changed later.

---

**Status: Phase 1 complete. Awaiting approval before starting Phase 2.**
