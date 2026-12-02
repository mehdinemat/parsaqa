# Phase 4 — Step 2: Shared SSR Infrastructure + About Us Implementation

**Branch:** `develop` (no commits, no pushes — working tree left uncommitted)
**Framework:** Next.js 15.2.0 · Pages Router · Chakra UI · i18next/react-i18next
**Scope:** Build the shared SSR foundation and migrate **only `/aboutus`** to server-side rendering as the first validation page. No other public page received SSR.

Reference: `docs/SEO-PHASE-4-STEP-1-REPORT.md`

---

## 1. Summary of Changes

The app previously rendered a global Lottie loading spinner for every route on the server (because `_app.js` gated rendering on `isLanguageSet` + `useTranslation().ready`, neither of which resolves during SSR). That made every route — including `/aboutus` — a client-only shell, which defeats the point of SSR/SEO.

This step:

1. **Removed the server-side spinner** for pages that opt into SSR, while **preserving** the existing client-only loading gate for every legacy (non-SSR) route.
2. **Built a page-scoped i18n strategy** so an SSR page renders with real translations on the server **and** hydrates on the client with identical locale/resources — no global mutable i18next singleton, no locale leakage between static renders.
3. **Fixed an RTL/LTR bug** for French. The codebase treated only `en` as LTR; `fr` also needs LTR. A shared direction helper now drives `lang`/`dir` on `<html>`, `<body>`, and shared layout components.
4. **Migrated `/aboutus` to SSG** with `getStaticProps` (`revalidate: 3600`), real per-locale content in the server HTML, and a page `<title>`.
5. **Added French translations** for the About Us page and the shared layout strings that About Us renders (French previously had only ~14 profile keys).
6. Added focused, passing Node tests and verified production build, standalone server, raw HTML, hydration, language switching, client navigation, and regressions.

**One bug found and fixed during validation:** creating the isolated locale i18next instance with `.use(initReactI18next)` silently replaced react-i18next's *library-wide default* instance (`setI18n`), so after navigating away from an SSR page to a non-SSR route, the shared client i18n stayed pinned to the SSR page's locale (French text leaked onto the Persian homepage). The fix (Section 4) constructs the isolated instance **without** the `initReactI18next` plugin, so the global default is untouched. This is covered by a regression test.

---

## 2. Files Modified (and why)

### New files

| File | Why |
|------|-----|
| `components/lib/ssrTranslations.cjs` | Reads `public/locales/{locale}/translation.json` for `fa`/`en`/`ar`/`fr`; used in `getStaticProps`. Server-only, no browser globals. |
| `components/lib/localeI18n.cjs` | Factory for a request/page-scoped i18next instance from a locale + resource object. Isolated per render; **does not** touch the react-i18next default. |
| `components/lib/serverApi.cjs` | Server-safe public API helper (native `fetch`, no `localStorage`/`window`, `NEXT_PUBLIC_API_BASE_URL`, query params, timeout, HTTP/JSON error handling). Provided per the brief; not required by About Us (no API calls) but part of the shared foundation. |
| `components/lib/localeDirection.js` | Shared `RTL_LOCALES` (`fa`,`ar`) + `isRtlLocale()` / `getLocaleDirection()`. |
| `tests/ssr-foundation.test.cjs` | Focused Node tests for the three lib helpers (4 tests). |
| `docs/SEO-PHASE-4-STEP-2-REPORT.md` | This report. |

### Modified files

| File | Why |
|------|-----|
| `pages/_app.js` | SSR-aware loading gate; page-scoped `I18nextProvider` when `ssrTranslations` present; client-side document direction sync effect. |
| `pages/_document.js` | Derives `<html lang dir>` and `<body dir>` from the page locale via the shared direction helper (was hardcoded). |
| `pages/aboutus/index.js` | Added `getStaticProps` + `<title>`. No visual/behavioral change to the page body. |
| `components/mainLayout.js` | Main content `dir` now uses `isRtlLocale` (so `fr` renders LTR). Shared by About Us. |
| `components/home/footer.js` | Direction/font/alignment checks changed from `locale === "en"` to `!isRtlLocale(locale)` so French matches English (LTR). |
| `components/home/sideHeader.js` | Two `dir` checks changed from `locale === "en"` to `isRtlLocale(locale)`. |
| `components/home/mobileDrawer.js` | Drawer placement, `dir`, radius, close-button side, font, alignment changed to use the shared direction helper. |
| `components/aboutus/header.js` | Hero background `scaleX(-1)` flip now keyed off `isRtlLocale` instead of "is English" (French now gets the LTR flip like English). |
| `public/locales/fr/translation.json` | Added ~48 French keys for About Us content + the shared layout/footer/menu strings that About Us renders. |

### Out-of-scope pages that were **not** modified
`/` (homepage), `/questions_filter`, `/question_answer/[id]`, `/source_reference`, sitemap generation, `robots.txt`, API contracts, and auth behavior were all left untouched. The only shared-component edits above are **direction-logic corrections** (a bug fix so `fr` is LTR) and are inert for `fa`/`ar`/`en`, which were already correct — they change nothing for those locales.

---

## 3. SSR Infrastructure Architecture

### 3.1 The rendering gate (`pages/_app.js`)

Before, `isLoading = !isLanguageSet || !ready`, so the server always emitted the Lottie spinner. Now:

```js
const hasSsrTranslations = Boolean(pageProps?.ssrTranslations);
const pageI18n = useMemo(
  () => (hasSsrTranslations ? createLocaleI18n(ssrLocale, ssrTranslations) : null),
  [hasSsrTranslations, ssrLocale, ssrTranslations],
);
const isLoading = !hasSsrTranslations && (!isLanguageSet || !ready);
```

- **SSR pages** (have `ssrTranslations`): `isLoading` is `false`, so the real page renders on the server and on the first client render. No spinner.
- **Legacy pages** (no `ssrTranslations`): `isLoading` keeps the original expression, so the existing client-only spinner experience is fully preserved. Private/authenticated routes (login, profile, admin) all still hit this branch and keep their current behavior.

The gate is **not** bypassed with `typeof window === "undefined"`. It is driven purely by whether the page supplied SSR resources. Server and first client render produce identical markup because the same `pageI18n` (built from the same serialized `ssrTranslations`) is used for both.

### 3.2 Page-scoped i18n, not global

When `pageI18n` exists it is passed via `<I18nextProvider i18n={pageI18n} key={ssrLocale}>` wrapping the app content. `key={ssrLocale}` forces a clean provider remount when the locale changes client-side, so a stale locale instance is never reused across a locale switch.

Every other route renders **without** the provider, so those components keep using the global i18next instance exactly as before.

### 3.3 Client-side direction sync

`_document` only runs on the server, so a client-side `router.push({ locale })` would otherwise leave `<html dir>` stale. A `useEffect` in `_app` now sets `document.documentElement.lang/dir` and `document.body.dir` from `router.locale` on every locale change. This is client-only and does not affect the initial render.

### 3.4 Why a fresh i18next instance per render is safe

`createLocaleI18n` is called inside `useMemo` keyed on the serialized props, so it runs once per SSR page render with stable resources. It is intentionally **not** registered as the react-i18next global (see Section 4).

---

## 4. Translation Loading Strategy

1. **Source of truth:** `public/locales/{locale}/translation.json` — the same files the client `i18next-http-backend` already loads, so there is no second corpus to keep in sync.
2. **Server:** `getStaticProps` calls `getLocaleTranslations(locale)` (reads the JSON with `fs`, validates it's a non-array object) and returns it as `ssrTranslations` alongside `ssrLocale`.
3. **Hydration:** the serialized `ssrTranslations` round-trips in `__NEXT_DATA__`; the client builds the identical page-scoped instance from it, so the first client render matches the server HTML → **no hydration mismatch**.
4. **Isolation / no locale leakage:**

   This is the subtle part, and it caused a real bug that was caught in validation. The initial implementation did:

   ```js
   instance.use(initReactI18next).init({ ... });
   ```

   In react-i18next, `initReactI18next.init(instance)` calls **`setI18n(instance)`**, which replaces the **library-wide default** instance. Because About Us is the first SSR page, building its instance on load overwrote the global default that every non-provider route relies on. Concretely: after visiting `/fr/aboutus` then client-navigating to `/` with `locale: "fa"`, the homepage rendered French strings and raw keys (`Persan`, `Interroger un expert`, `home_parsa_header_title`) even though the router was on `fa`.

   **Fix:** `createLocaleI18n` no longer attaches `initReactI18next`. `I18nextProvider` delivers the instance through React context, so the library default is never touched:

   ```js
   function createLocaleI18n(locale, resources) {
     const instance = i18next.createInstance();
     instance.init({
       lng: locale,
       fallbackLng: false,
       supportedLngs: [locale],
       resources: { [locale]: { translation: resources } },
       interpolation: { escapeValue: false },
       initImmediate: false,
       react: { useSuspense: false },
     });
     return instance;
   }
   ```

   `tests/ssr-foundation.test.cjs` asserts `getI18n()` is unchanged after creating instances, and the browser navigation regression (Section 10) confirms the leak is gone.

5. **French content:** `fr/translation.json` was expanded with the About Us strings and the shared layout strings About Us renders, so the French SSR output is fully translated rather than showing raw keys.

---

## 5. API Helper Implementation (`components/lib/serverApi.cjs`)

Provided per the brief as part of the shared foundation (About Us needs no API calls, so it is not used there yet — it is the vehicle for the next pages, e.g. `question_answer/[id]`):

- **Native `fetch`**, `GET` only, no `localStorage`/`window`/cookies → safe in `getStaticProps`.
- Base URL from `process.env.NEXT_PUBLIC_API_BASE_URL`, normalized to `{base}/api/` (mirrors the client `api.js` path structure).
- **Query params** via `URL.searchParams` (values coerced to strings; `undefined`/`null` dropped).
- **Timeout** via `AbortController` (default 8000 ms, configurable), with a distinct "timed out" error.
- **Error handling:** non-2xx throws `HTTP {status}`; malformed JSON throws a distinct error; network errors are wrapped. No auth token is ever attached.
- Reuses the proven standalone-SSG mindset from `components/seo/sitemap.js` (server-only fetch, no browser globals).

The client Axios fetcher in `components/lib/api.js` was **not** changed.

---

## 6. About Us SSR Implementation (`pages/aboutus/index.js`)

- Added `getStaticProps({ locale })`:
  - Selects the locale from `context.locale`, falling back to `fa` for anything outside `fa/en/ar/fr`.
  - Returns `{ ssrLocale, ssrTranslations: getLocaleTranslations(locale) }`.
  - `revalidate: 3600` so static output picks up translation-file changes hourly without a full rebuild.
- Added a `<title>` via `next/head`: `` {t("about_page")} {t("parsa")} `` → e.g. `درباره پارسا` / `About Parsa` / `حول بارسا` / `À propos de Parsa`. The page previously had **no** title.
- The page body, styling, grid, cards, and images are **unchanged**. All imported components (`MainLayout`, `Header`, `AboutUsCard`) are server-safe (pure presentational + `useTranslation`/`useRouter`, no `window`/`localStorage` at render time).
- **No API calls** were introduced (the page has none, per the Step 1 finding).

The page is now `● (SSG) prerendered as static HTML (uses getStaticProps)` in the build output.

---

## 7. Results for All Four Locale Tests

Validated against a **production standalone server** (`node .next/standalone/server.js` on `127.0.0.1:3100`). For each of `/aboutus`, `/en/aboutus`, `/ar/aboutus`, `/fr/aboutus`:

| Check | fa | en | ar | fr |
|-------|----|----|----|----|
| HTTP 200 | ✅ | ✅ | ✅ | ✅ |
| `<html lang>` correct | `fa` | `en` | `ar` | `fr` |
| `<html dir>` correct | `rtl` | `ltr` | `rtl` | `ltr` |
| `<body dir>` correct | `rtl` | `ltr` | `rtl` | `ltr` |
| Page `<title>` present | ✅ | ✅ | ✅ | ✅ |
| Real translated content in raw HTML | ✅ | ✅ | ✅ | ✅ |
| Not a bare loading spinner | ✅ | ✅ | ✅ | ✅ |
| No `noindex` on the public page | ✅ | ✅ | ✅ | ✅ |
| `__NEXT_DATA__` `ssrLocale`/`ssrTranslations` present | ✅ | ✅ | ✅ | ✅ |
| No console errors (error level) | ✅ | ✅ | ✅ | ✅ |
| No broken images post-hydration | ✅ | ✅ | ✅ | ✅ |
| Client language switch works | ✅ | ✅ | ✅ | ✅ |

Titles observed: `درباره پارسا`, `About Parsa`, `حول بارسا`, `À propos de Parsa`.

---

## 8. Actual HTML Verification Results (raw HTTP)

Automated raw-HTML assertions (scripts run against `127.0.0.1:3100`, checking the `<script>`/`<style>`-stripped visible HTML):

```
fa: PASS (113483 bytes)   lang="fa" dir="rtl"  title="درباره پارسا"   strings ok, no noindex, no spinner, ssr props present
en: PASS (115608 bytes)   lang="en" dir="ltr"  title="About Parsa"    strings ok, no noindex, no spinner, ssr props present
ar: PASS (113176 bytes)   lang="ar" dir="rtl"  title="حول بارسا"    strings ok, no noindex, no spinner, ssr props present
fr: PASS (97500 bytes)    lang="fr" dir="ltr"  title="À propos de Parsa" strings ok, no noindex, no spinner, ssr props present
RESULT ALL PASS
```

Locale round-trip in `__NEXT_DATA__` confirmed: `fa→fa`, `en→en`, `ar→ar`, `fr→fr`.

**Note on an artifact that was *not* an app bug:** an early standalone run returned `400` for public assets (logos, fonts, images) and the console showed those as errors. Root cause: the standalone `public/` copy was incomplete (only 2 of 122 entries). After a full `cp -R public .next/standalone/public/` and restart, all assets return `200` and the four-locale hydration pass shows **zero** console errors and **no** broken images. This was a local standalone-setup issue, not a regression from the SSR work.

---

## 9. Hydration Test Results

Fresh tab per locale, wait for hydration, capture console at **error** level:

```
fa /aboutus      → errors: []   lang=fa dir=rtl  title="درباره پارسا"   brokenImages: []
en /en/aboutus   → errors: []   lang=en dir=ltr  title="About Parsa"     brokenImages: []
ar /ar/aboutus   → errors: []   lang=ar dir=rtl  title="حول بارسا"     brokenImages: []
fr /fr/aboutus   → errors: []   lang=fr dir=ltr  title="À propos de Parsa" brokenImages: []
```

- **No React hydration mismatch warnings or errors** in any locale.
- **No console errors** in any locale.
- Server HTML and first client render match (same `pageI18n` from identical serialized resources).

Client language switching (verified via the real language menu, fa→en→ar→fa):

- fa→en: URL `/en/aboutus`, title `About Parsa`, `lang=en`, `dir=ltr`, `bodyDir=ltr`, content `Features of Parsa`, no console errors.
- en→ar: URL `/ar/aboutus`, title `حول بارسا`, `lang=ar`, `dir=rtl`, content `فريق بارسا`, no console errors.
- ar→fa: URL `/aboutus`, title `درباره پارسا`, `lang=fa`, `dir=rtl`, content `تیم پارسا`, no console errors.

The client direction-sync effect correctly updates `document.documentElement`/`body` on each switch.

---

## 10. Regression Test Results

**Non-SSR pages must NOT receive SSR props** (verified raw HTML has no `"ssrTranslations":` and returns 200):

```
/               status=200  ssr=false
/questions_filter status=200 ssr=false
/source_reference status=200 ssr=false
/login          status=200  ssr=false
/profile        status=200  ssr=false
/question_answer/123 status=200 ssr=false
```

**`question_answer/[id]` with a real id** (id `258303`, sourced from the sitemap): HTTP 200.

**noindex / indexable policy** (raw HTML):
- Private routes **keep** `noindex, nofollow`: `/login`, `/en/login`, `/profile`, `/ar/profile`, `/admin_dashboard/login`, `/admin_dashboard/dashboard` → all emit `<meta name="robots" content="noindex, nofollow">`.
- Public/indexable routes **emit no robots meta**: `/aboutus`, `/questions_filter`, `/source_reference`, `/question_answer/123`, `/` → no `noindex`.

**Sitemap & robots** (unchanged behavior):
- `/robots.txt` → 200, `Allow: /`, `Sitemap: https://parsaqa.com/sitemap.xml`.
- `/sitemap.xml` → 200, `/sitemap-static.xml` → 200 (includes aboutus fa/en/ar entries).

**Admin guard:** `/admin_dashboard/dashboard` still returns 200 with the `noindex, nofollow` meta (auth gate renders on the client as before; behavior unchanged).

**SWR client fetching:** unchanged — the Axios fetcher and `SWRConfig` are untouched; only the SSR pages build a page-scoped i18n instance.

**Client navigation regression (the bug that was caught & fixed):** from `/fr/aboutus` → `router.push("/", {locale:"fa"})` → `/questions_filter` → back to `/aboutus`:
```
fr /aboutus → content="Équipe Parsa", no errors
/           → Persian ("پرسش از کارشناس", "پارسا؛ شبکه هوشمند پرسش و پاسخ"), no French, no raw keys, lang=fa, dir=rtl, no errors
/questions_filter → Persian, no French, no raw keys, no errors
/aboutus     → Persian, lang=fa, dir=rtl, title="درباره پارسا", no errors
```
This confirms the global-i18n leak is fully resolved and legacy routes render their correct locale after an SSR page.

**Build / lint / tests:**
- `npm run build` → **succeeds** (Next 15.2.0, all static pages generated; `/aboutus` now `● SSG`). The build's own lint/type check passes.
- `node --test tests/ssr-foundation.test.cjs` → **4/4 pass**, including the new "does not replace the react-i18next default" assertion.

> Note: `npm run lint` is interactive in this repo (no `.eslintrc` present, so `next lint` prompts to create one). The production build's built-in lint/type-check step is the authoritative lint gate here and it passed.

---

## 11. Production Build Results

`npm run build` completed successfully. `/aboutus` is reported as:

```
● (SSG)  prerendered as static HTML (uses getStaticProps)
```

All other routes remain `○ (Static)` or `ƒ (Dynamic)` exactly as before. No new dependencies were added. No lint rules were disabled and no hydration warnings were suppressed — the navigation-leak bug was fixed at the source (removing the global `setI18n` side effect) and re-verified.

---

## 12. Remaining Issues and Risks

1. **`revalidate: 3600` requires ISR to actually trigger.** Static generation runs at build time; the hourly revalidation only happens when a request hits a deployed server that supports ISR (e.g. Vercel) or an on-demand revalidation is fired. On a plain static host, translations refresh only on a full rebuild. This matches the "refresh hourly if static regeneration is needed" requirement, but the deployment target must support ISR for it to matter.
2. **Shared layout components were direction-corrected for `fr`.** `mainLayout`, `footer`, `sideHeader`, and `mobileDrawer` are shared by *all* pages, not just About Us. The change is a strict bug fix (`fr` was being rendered RTL before, matching `fa`/`ar`, which is wrong for French). It is inert for `fa`/`ar`/`en`. If the team ever wants `fr` to behave differently, the single source of truth is `components/lib/localeDirection.js`.
3. **`serverApi.cjs` is unexercised by a real page yet.** It is covered by unit tests (timeout, non-2xx, malformed JSON) but has not been called from a live `getStaticProps` in this step (About Us has no API). The first API-backed SSR page will be the real integration test.
4. **`fr` translation completeness** is scoped to About Us + shared layout strings. Other pages still reference keys that may be missing in `fr`; that is out of scope for this step and was already the case before (French was a sparse locale previously).
5. **`_document` direction is now locale-driven** for every route. Previously `<html>` had a fixed `lang`; now it reflects the active locale. This is more correct but is a global (if strictly improving) behavior change worth a quick visual pass on a few non-About Us routes in a locale other than `fa`/`en` (covered conceptually; a full visual sweep of every route in `fr`/`ar` was not part of this step's regression matrix).

**Items NOT VERIFIED (explicitly):**
- A full visual/interaction sweep of **every** route in `fr` and `ar` (only About Us + the regression set in the report were exercised in those locales).
- Live ISR revalidation on a real hosting target (only the `revalidate` interval and build-time generation were verified).
- `serverApi.cjs` against the live backend (unit-tested only).

---

## 13. Confirmation — No Other Public Page Received SSR

**Confirmed.** The only page with a `getStaticProps` that supplies SSR translations is `pages/aboutus/index.js`. Verified two ways:

1. **Build output:** only `/aboutus` is flagged `● (SSG) (uses getStaticProps)` for the SSR-translation purpose; all other public pages remain their original `○`/`ƒ` modes.
2. **Raw HTML:** every checked non-About Us public route (`/`, `/questions_filter`, `/source_reference`, `/question_answer/123`, `/login`, `/profile`) contains **no** `"ssrTranslations"` / `ssrLocale` in its `__NEXT_DATA__` — i.e. they do **not** build a page-scoped i18n instance and render exactly as before.

No homepage, `/questions_filter`, `/question_answer/[id]`, or `/source_reference` implementation was modified. No other public page was migrated to SSR in this step.
