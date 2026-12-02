# Parsaqa — Complete Read-Only SEO Audit

**Audited:** `parsaqa_front` repo (branch `develop`) + live `https://parsaqa.com`
**Method:** Source code inspection + live HTML/curl verification. No files were modified.

---

## 1. Project Architecture

| Item | Finding | Evidence |
|---|---|---|
| Next.js | **15.2.0** | `package.json:29` |
| React | **19.0.0** | `package.json:33,36` |
| Router | **Pages Router** (`pages/` dir, `_app.js`, `_document.js`) | `pages/` |
| Language | **JavaScript** (`jsconfig.json`, no TS) | `jsconfig.json` |
| i18n | Next.js built-in i18n: `fa` (default), `en`, `fr`, `ar`; `localeDetection: false` | `next.config.mjs:7-11` |
| UI lib | Chakra UI 2, framer-motion, slick, lottie, echarts **and** recharts (two chart libs), moment, lodash, react-select, react-table, wavesurfer, recorder-js | `package.json` |
| Data fetching | **100% client-side**: axios + SWR/SWRInfinite. **Zero** `getServerSideProps`/`getStaticProps`/`getStaticPaths` in the entire `pages/` tree (verified by grep) | `components/lib/api.js`, all pages |
| Backend | Python API via `NEXT_PUBLIC_API_BASE_URL` (only env var; prod `https://api.t.parsaqa.com`, stage `https://stage-api.t.parsaqa.com`). All calls are browser→Python REST (`/api/...`, `/auth-pkg/v1/...`) | `components/lib/api.js:7-9`, `.drone.yml` |
| i18n strings | `i18next` + HttpBackend fetching `/locales/{lng}/translation.json` **at runtime in the browser** | `i18n.js:14-16` |
| Render gate | `_app.js:62-72` renders a **Lottie loading spinner instead of the page** until i18n is loaded client-side. So the first SSR/SSG HTML of *every* page is just the spinner (confirmed live: 4,073-byte HTML, no `<title>`, empty `pageProps`) | `pages/_app.js:40-72`, live curl |
| Build/Deploy | Docker (`output: 'standalone'`), Drone CI, Node 20. `__NEXT_DATA__` shows `autoExport: true` → pages are statically generated shells + full client hydration | `Dockerfile`, `.drone.yml`, live HTML |
| PWA | `manifest.json` + passthrough `sw.js` (no caching) | `public/` |

**Effective rendering strategy today:** static shell (loading screen) + CSR for all content, all metadata, all i18n. No SSR/SSG/ISR of real content exists anywhere.

**Folder structure notes**
- `pages/` — 27 page files (inventory below)
- `components/home|base|seo|...` — `components/seo/` is **empty**
- `hooks/useLocaleSwitch.js` — locale switcher (client-side `router.push`)
- `context/UserContext.js` — client-side auth state (localStorage token)
- Stray repo-root junk: `config`, `HEAD`, `description`, `info/`, `58049259.txt`, `npmaddress.txt` (git-bundle leftovers); `seo/audit/` empty dir

---

## 2. Complete Route Inventory

Default locale (`fa`) is unprefixed (`/`), others prefixed (`/en/...`, `/ar/...`, `/fr/...`).

| Route | File | Purpose | Auth | Public/Private | Dynamic content | Should index? | Needed rendering |
|---|---|---|---|---|---|---|---|
| `/` | `pages/index.js` (694 L) | Homepage: AI hero, features, source/reference sliders, infinite-scroll Q&A feed, literal/semantic search via **query params** (`?search=&search_type=&category_id=&model=e5&...`) | No | Public | Yes (API, client) | **Yes** — top priority | SSR shell + first N questions; meta server-side |
| `/aboutus` | `pages/aboutus/index.js` | About page; static i18n text + 3 hardcoded scholar cards | No | Public | No (static) | **Yes** | SSG |
| `/questions_filter` | `pages/questions_filter/index.js` | Question list w/ source/reference/tag filters (query params); **`page` is React state, not URL** | No | Public | Yes | Yes (base state) | SSR/ISR + URL-ized pagination |
| `/question_answer?id=N` | `pages/question_answer/index.js` (740 L) | Question detail fetched by **query param** | No | Public | Yes (API) | **No** — redirect to path form | — |
| `/question_answer/[id]` | `pages/question_answer/[id]/index.js` (1282 L) | Question detail (answers, comments, likes, similar) — **the core SEO asset** | No | Public | Yes (API) | **Yes** — most important URL type | SSR/ISR per question |
| `/source_reference` | `pages/source_reference/index.js` | Sources & مراجع lists | No | Public | Yes (API) | **Yes** | SSR/ISR |
| `/new_question` | `pages/new_question/index.js` | Ask-a-question form; gated by login (shows `IsLogin` panel) | Action needs login | Public page | Partial | Noindex (utility/form) | CSR fine |
| `/profile` | `pages/profile/index.js` | AI chat assistant + chat history | Partial (features gated) | Private-ish | Yes | **No** (personal/sessional) | CSR fine |
| `/assistant` | `pages/assistant/index.js` | **Empty shell** (`<MainLayout/>` only) | No | Public | No | No — remove | — |
| `/connection` | `pages/connection/index.js` | Demo table with hardcoded test data (Fitzgerald etc.) | No | Public | No | No — remove/noindex | — |
| `/result_search` | `pages/result_search/index.js` (2,200+ L) | Search/chat results; **also imported as a component by the homepage (`pages/index.js:44`) but never rendered** → dead import that bloats the homepage bundle; route itself reachable directly | No | Public | Yes | **No** (duplicates home search state) | CSR/noindex |
| `/login`, `/register`, `/forget_password`, `/login/reset_password`, `/two_step_login`, `/two_step_login/verify_code` | respective `pages/` | Auth flows | No | Public | No | **No** (noindex) | CSR |
| `/admin_dashboard/{login,dashboard,users,questions,questions2,answers,comments,chats,tickets}` | `pages/admin_dashboard/` | Admin panel; guarded **only client-side** (`adminAuthGuard.js` reads localStorage) | Yes (client-only) | Private | Yes | **No** (noindex; ideally server-protected) | — |
| `/[locale]` | `pages/[locale]/index.js` | **Catch-all dynamic segment — renders `<h1>{t('title')}</h1>` stub with HTTP 200 for ANY unknown top-level URL** (verified live: `/xyzabc123` → 200, `/robots.txt` → 200 serving this stub!) | No | Public | No | **No — infinite soft-404s** | Remove file |
| `/api/hello` | `pages/api/hello.js` | Leftover stub returning `{name:"John Doe"}` | No | Public | No | n/a — remove | — |
| `/404` | `pages/404.js` | Custom 404 (renders inside MainLayout) | No | Public | No | n/a | — |

**Broken internal links found**
- Footer (`components/home/footer.js:220,231`): links to `/users` and `/news` — **neither route exists → 404**
- `pages/question_answer/index.js:132`: `router.replace('/questions?source=...')` — `/questions` route doesn't exist → 404
- Main nav on subpages (`components/home/sideHeader.js:489-510`) and all footer nav items are `onClick` handlers on `<Text>`/`<ListItem>` — **not `<a href>` elements → invisible to crawlers**
- Only `components/questionCars.js:47` (question cards) use real `next/link` — these *are* crawlable

---

## 3. Current SEO Status

| Element | Status |
|---|---|
| Page titles | Partial, **client-side only** (set via i18next `t()` after hydration; absent from initial HTML). Missing entirely on `/aboutus`, `/assistant`, `/connection`, admin pages. Live `/` and `/en` HTML contain **no `<title>`** |
| Meta descriptions | **None anywhere** (grep verified) |
| Canonical URLs | **None anywhere** |
| Open Graph | **None** |
| Twitter Cards | **None** |
| `lang` attribute | **Hardcoded `lang="en"`** on a Persian-default site (`_document.js:5`) — wrong for 3 of 4 locales |
| `dir` | **Hardcoded `dir="rtl"`** on `<body>` (`_document.js:10`) — wrong for `en`/`fr` |
| hreflang | **None** — 4 locales with zero alternate signals |
| H1 | **Effectively none on any public page** (public pages use Chakra `Text`/`Heading as="h2"`; only H1 in the repo is `admin_dashboard/chats` and the `[locale]` stub) |
| Image alt | Only 7 auth-page images have alt — all the meaningless `"Centered Image"`. All other ~126 images (headers, cards, backgrounds) have no alt; **`next/image` is used nowhere** |
| Internal links | Question cards: good. Site nav + footer: click handlers, not anchors; 2 broken 404 links |
| Robots directives | **Global `<meta name="robots" content="noindex, nofollow">` + `googlebot` injected on EVERY page via `_app.js:76-79`** — the entire site is explicitly de-indexed |
| robots.txt | **Does not exist** — `/robots.txt` currently serves the `[locale]` soft-404 stub (HTTP 200, HTML) |
| Sitemap | **Does not exist** — `/sitemap.xml` serves the same stub (HTTP 200, HTML) |
| Structured data / JSON-LD | **None** |
| Duplicate content risks | ① `/question_answer?id=N` vs `/question_answer/N` (same content, 2 URLs); ② 4 locale copies without hreflang; ③ `/questions_filter` pagination not in URL → all pages share one URL; ④ homepage query-param states (`?search=...`, `?category_id=28`, `?model=e5`) create near-duplicate URLs; ⑤ `/result_search` duplicates home search |
| URL structure | Key content behind query params (`?id=`); default params baked into URLs; catch-all `[locale]` turns every typo'd URL into a 200 |
| CSR SEO risk | **Total.** Initial HTML = loading spinner (verified live). Content, titles, i18n, everything depends on JS execution + browser→API round-trips |

---

## 4. Critical SEO Problems (detail)

### C1. Entire site is `noindex, nofollow`
- **What:** `pages/_app.js:76-79` injects `<meta name="robots" content="noindex, nofollow">` and `<meta name="googlebot" content="noindex, nofollow">` into every page's `<Head>`.
- **Why it matters:** This single block is why parsaqa.com ranks for nothing. No page can ever be indexed until it's removed.
- **Files:** `pages/_app.js`
- **Fix:** Delete these two meta tags. Add explicit `noindex` only on private routes (auth, admin, profile, result_search) — better via a small shared `Seo`/`Head` component or `next.config` headers.

### C2. Zero server-rendered content (pure CSR behind a loading gate)
- **What:** No `getServerSideProps`/`getStaticProps` exists. `_app.js:40-72` renders a Lottie spinner until i18next (fetched over HTTP in the browser) is ready, so even the static shell HTML contains no real content, no title, no meta. Live HTML is 4 KB of spinner + scripts.
- **Why it matters:** Google can execute JS, but every page's meaningful HTML (titles, question Q&A text, headings) appears only after hydration + i18n fetch + API calls. This makes indexing slow, flaky, and crawl-budget-inefficient; it also kills Core Web Vitals (LCP = first content paint).
- **Files:** `pages/_app.js`, `i18n.js`, every page, `components/lib/api.js`
- **Fix (stays on Pages Router):** Add `getServerSideProps`/`getStaticProps` to public pages (fetch Python API server-side, pass `pageProps`); load translation JSON server-side and pass to components (or preload/inline) so the render gate no longer blocks first paint; remove the app-wide loading-screen gate (render the page with skeletons instead).

### C3. Catch-all `pages/[locale]/index.js` = infinite soft-404s
- **What:** This dynamic-segment page renders a 200 page for **any** unknown top-level URL. Verified live: `/xyzabc123`, even `/robots.txt` and `/sitemap.xml`, all return HTTP 200 with `"page":"/[locale]"`.
- **Why it matters:** Endless indexable garbage URLs; crawlers waste budget; it masks real 404s; and it hijacks the canonical paths `robots.txt`/`sitemap.xml` (so even if you add files, this route can shadow them depending on server config — they must be removed or served statically).
- **Files:** `pages/[locale]/index.js`
- **Fix:** Delete the file. Let Next serve its real 404 (`pages/404.js`) for unknown paths.

### C4. No robots.txt, no sitemap.xml
- **What:** Neither exists in `public/` nor anywhere else; both URLs currently return the soft-404 stub HTML (verified live).
- **Why it matters:** No crawl guidance, no discovery of the ~N question pages or locale variants.
- **Files:** (new) `public/robots.txt`; `pages/api/sitemap.js` (generated from Python API for question URLs) or `public/sitemap.xml` + per-locale entries
- **Fix:** Add `robots.txt` pointing to the sitemap; generate a sitemap containing all 4 locales of static routes + all `/question_answer/[id]` URLs (fetched from API at build/ISR time).

### C5. Wrong `lang` and no per-locale `dir`; no hreflang
- **What:** `_document.js:5,10` hardcodes `<html lang="en">` and `<body dir="rtl">` for all locales; no `hreflang` alternates exist anywhere (grep verified) despite 4 locales.
- **Why it matters:** Google treats the Persian homepage as English content (wrong language targeting); `en`/`fr` pages are told to be RTL; the 4 locale versions look like 4x duplicate content with no alternates → cross-locale cannibalization.
- **Files:** `pages/_document.js`, `next.config.mjs`, `hooks/useLocaleSwitch.js`
- **Fix:** Set `lang`/`dir` per locale (server-side via `getServerSideProps` locale + `_document` props where possible, or a minimal `useEffect` as fallback); emit `hreflang` for fa/en/fr/ar + `x-default` on every public page via the shared Head component.

### C6. Titles (and all metadata) are client-side only
- **What:** Every `<title>` is built with i18next `t()` (e.g. `pages/index.js:269-272`) and only exists after hydration; initial HTML has no title at all. `/aboutus` has no `<Head>` at all.
- **Why it matters:** Title is the #1 on-page ranking signal; a crawler snapshot without a title is a near-empty document.
- **Files:** `pages/index.js`, `pages/question_answer/index.js:141-147`, `pages/question_answer/[id]/index.js:492-498`, `pages/aboutus/index.js`, etc.
- **Fix:** With C2's SSR in place, titles resolve server-side (pass translated strings or server-side i18n). Add one shared `<Head>`/`Seo` component: title, description, canonical, OG, Twitter, hreflang, JSON-LD.

### C7. Duplicate question URLs (`?id=` vs path)
- **What:** Same question is reachable at `/question_answer?id=123` (used by `pages/question_answer/index.js:125` similar-question links) and `/question_answer/123` (used by cards).
- **Why it matters:** Split signals, duplicate indexing, ambiguous canonical.
- **Files:** `pages/question_answer/index.js`, `pages/question_answer/[id]/index.js`
- **Fix:** Keep only `/question_answer/[id]`; 301-redirect (server-side) `/question_answer?id=N` → `/question_answer/N`; update `handleSimilarClick`.

### C8. Pagination/filter state not in URL
- **What:** `/questions_filter` keeps `page` in React state (`pages/questions_filter/index.js:165`); pagination buttons are `<Button onClick>` (`components/pagination.js:31-83`), not links; "صفحه آخر" is hardcoded Persian. Homepage keeps search/filters as query params that don't change the canonical document.
- **Why it matters:** Page 2+ of any list is unreachable by crawlers and non-shareable; one URL shows different content depending on state → duplicate/near-duplicate content and orphaned results.
- **Files:** `pages/questions_filter/index.js`, `components/pagination.js`, `pages/index.js:103-113`
- **Fix:** Move `page` (and meaningful filters) into the URL as real links (`/questions_filter?page=2&source_id=1`), emit self-canonical per page, or `noindex` deep filter states; canonicalize the homepage to bare `/`.

### C9. No H1 on any public page; weak heading structure
- **What:** Public pages use `Text`/`Heading` without semantic `as="h1"`; the only H1s in the repo are an admin page and the `[locale]` stub.
- **Why it matters:** H1 is a primary topical signal; its absence weakens on-page relevance.
- **Files:** `pages/index.js`, `pages/aboutus/index.js`, `pages/question_answer/[id]/index.js`, `pages/source_reference/index.js`, `pages/questions_filter/index.js`
- **Fix:** One semantic `<h1>` per page (question title on detail pages, section heading on home, etc.), logical H2/H3 below.

### C10. Non-crawlable navigation + broken links
- **What:** Main nav (side header subpage menu, mobile drawers) and footer links use `onClick={() => router.push(...)}` on non-anchor elements; footer points to nonexistent `/users` and `/news`; `question_answer` source links go to nonexistent `/questions`.
- **Why it matters:** Site structure isn't link-discoverable beyond question cards; 404 links waste crawl budget and signal quality.
- **Files:** `components/home/sideHeader.js:489-510`, `components/home/mobileDrawer.js`, `components/home/footer.js:212-241`, `components/mainLayout.js:115-217`, `pages/question_answer/index.js:131-137`
- **Fix:** Convert nav/footer items to `next/link` (keeps identical UX); fix or remove dead links.

### C11. Images: no optimization, massive files, no alt
- **What:** `next/image` used nowhere; Chakra `<Image>`/CSS `bg-image` used with raw `public/` files — including `homeheader.jpg` **12 MB**, `bgaboutus.png` **7.9 MB**, `newphoto.png` 5.9 MB, `Ellipse-Chat.png` 4 MB (used on `/profile`); homepage alone pulls `bg2.jpg` (672K) + `bg3.jpg` (672K) + `homebg.jpg` (1.1 MB) as backgrounds; 126 image files / ~60 MB in `public/`.
- **Why it matters:** Direct LCP and mobile data cost killers; no responsive sizes, no lazy loading, no compression pipeline; missing alt = accessibility + image-search gap.
- **Files:** `public/*`, `pages/index.js:325,393,629`, `components/home/header.js:396`, `pages/profile/index.js:793`, all card components
- **Fix:** Migrate to `next/image` (or at minimum compress/resize assets to webp, add `loading="lazy"` + `width/height`); descriptive alt text (localized).

### C12. Font loading
- **What:** `components/base/global.js` declares ~20 `@font-face` rules pointing at raw OTF/TTF files in `public/fonts` (2.2 MB total; IRANSans alone has 9 OTF weights). Injected at runtime via Emotion `Global` (not in initial HTML), no preload/subsetting; `font-display: swap` is set (good).
- **Why it matters:** Large unoptimized font payloads on every page; runtime injection causes FOUT/CLS.
- **Files:** `components/base/global.js`, `public/fonts/`
- **Fix:** Convert to woff2, subset to used weights (likely 2-3), self-host via `<link rel="preload">` or `next/font`-style static serving.

### C13. JS bundle weight
- **What:** Homepage loads ~28 deferred JS chunks before any content; heavy deps co-loaded (echarts **and** recharts, framer-motion, lottie, slick, moment, lodash, react-select, react-table, wavesurfer). `pages/index.js:44` imports the 2,200-line `result_search` component and never renders it — it's still bundled into the homepage. No page-level `next/dynamic` except Lottie.
- **Why it matters:** Slow hydration → late content → worse LCP/INP and weaker crawl render.
- **Files:** `pages/index.js:44`, `package.json`, page files
- **Fix:** Remove dead import; `next/dynamic` (ssr:false) for chat/AI, charts, recorder, tables; consolidate chart lib to one; defer non-critical widgets.

### C14. Admin & auth pages exposed with client-only guard
- **What:** `/admin_dashboard/*` and user pages are served publicly; protection is `localStorage` check in `adminAuthGuard.js` and axios 401 handling.
- **Why it matters:** If C1's global noindex is removed, admin pages become indexable candidates; client-side-only auth is also a security smell.
- **Files:** `components/base/adminAuthGuard.js`, `pages/admin_dashboard/*`, `components/lib/api.js`
- **Fix:** Explicit `noindex` on all private routes (meta + optionally `next.config` `headers` for 401/403 on server), and eventually an API-layer/edge check.

### C15. Incomplete French locale
- **What:** `public/locales/fr/translation.json` is 417 bytes (~15 admin-only keys) while fa/en/ar are ~24-32 KB.
- **Why it matters:** `/fr/*` pages will render raw keys/fallbacks — thin, broken-looking localized content that, once indexed, hurts quality signals.
- **Files:** `public/locales/fr/translation.json`, `next.config.mjs`
- **Fix:** Complete fr translations, or temporarily drop `fr` from `locales` (and hreflang) until content is real.

---

## 5. Rendering Strategy Recommendations (Pages Router — no migration)

| Route group | Strategy | Rationale |
|---|---|---|
| `/question_answer/[id]` | **SSR** (`getServerSideProps` fetches Python API server-side; pass question + answers + similar as `pageProps`; SWR `fallback` keeps client interactivity/likes) | Core indexable content; freshness of answers favors SSR; per-URL cacheable at CDN if desired |
| `/` (homepage) | **SSR shell + server-fetched first page(s) of questions** (or SSG+ISR 30-60s) with static meta | Best crawl value per URL; keep live feel via SWR revalidation |
| `/aboutus` | **SSG** (static) | Content is static |
| `/source_reference`, `/questions_filter` (page 1) | **SSG + ISR** (revalidate 60-300s); deeper pages **SSR** from URL params | List content is quasi-static |
| `/login`, `/register`, `/forget_password`, `/two_step_login*`, `/profile`, `/new_question`, admin | **CSR as-is** (noindex) | No SEO value; avoid extra server cost |
| i18n | Stop gating render on browser-side i18n init: load `translation.json` **server-side** in `getServerSideProps`/`getStaticProps` and pass down (or inline as `__NEXT_DATA__`); keep `useTranslation` for client updates | Makes titles/content/meta server-renderable; removes the spinner-gate |
| Auth | Keep client-side for UX; add explicit per-route noindex | n/a |

---

## 6. Indexing Strategy per Route

| Route | robots | Canonical | Notes |
|---|---|---|---|
| `/` (+`/en`, `/ar`, `/fr`) | index | self + hreflang×4 | Bare `/` canonical; strip/default query-param states |
| `/aboutus` (+locales) | index | self + hreflang | SSG |
| `/question_answer/[id]` (+locales) | index | self (path form) | 301 from `?id=` form; Q&A JSON-LD |
| `/question_answer?id=` | — | **301 → `/question_answer/[id]`** | |
| `/questions_filter` | index (page 1 & URL-ized pages) | self per page | noindex for deep filter combos if not URL-stable |
| `/source_reference` | index | self | |
| `/new_question` | noindex | — | utility form |
| `/profile`, `/assistant` | noindex | — | assistant: remove page |
| `/result_search`, `/connection` | noindex (or remove) | — | dead/duplicate |
| `/login`, `/register`, `/forget_password`, `/login/reset_password`, `/two_step_login`, `/two_step_login/verify_code` | noindex | — | |
| `/admin_dashboard/*` | noindex | — | + server-level protection |
| `/api/hello` | remove | — | |
| `/[locale]` | **delete file** | — | restores real 404s |

---

## 7. Performance Problems (Core Web Vitals risks)

1. **LCP:** first paint is the loading spinner; real content only after i18n HTTP fetch + hydration + API calls; 12 MB header image candidates; 28 JS chunks on home. (Files: `_app.js`, `public/*.jpg`, all pages)
2. **CLS:** full-page swap from spinner→content; runtime-injected font CSS (FOUT); Chakra `Image` without intrinsic dimensions on many usages; `100vh` scroll-snap containers.
3. **INP/TTI:** heavy JS (two chart libs, moment, lodash, slick, framer-motion, wavesurfer on a question site); unused `result_search` in home bundle.
4. **Images:** no `next/image`, no compression/responsive sizes, eager backgrounds (bg2/bg3/homebg on home), 60 MB `public/`.
5. **Fonts:** 2.2 MB raw OTF/TTF, ~20 faces, all weights, runtime-injected.
6. **Service worker:** passthrough only (no benefit, no harm) — `public/sw.js`.
7. `reactStrictMode: false` (dev double-render off — minor).
8. Note: production chunk sizes should be re-verified with a fresh `next build` (the checked-in `.next/` is a stale dev build — 829 MB of dev chunks — not representative).

---

## 8. Recommended SEO Implementation Roadmap (proposal — nothing implemented)

**Phase 0 — Unblock indexing (P0)**
1. Remove global `noindex,nofollow` from `pages/_app.js`.
2. Delete `pages/[locale]/index.js` (soft-404 catch-all).
3. Add `public/robots.txt` + sitemap (static routes ×4 locales first; question URLs in Phase 2).
4. Fix `lang`/`dir` per locale; add hreflang set.

**Phase 1 — Server-render the money pages (P0/P1)**
5. Server-side i18n: load translations in data-fetching, remove the app-wide loading gate (skeletons instead).
6. `getServerSideProps` for `/question_answer/[id]` (question, answers, similar); SWR fallback for interactivity.
7. Shared `Seo`/Head component: title, description, canonical, OG, Twitter, hreflang, JSON-LD (QAPage on detail, WebSite/Organization sitewide).
8. 301 `/question_answer?id=` → `/question_answer/[id]` (server-side redirect).
9. Per-route noindex for auth/admin/profile/utility routes.

**Phase 2 — Content & structure (P1)**
10. H1/H2 hierarchy on all public pages; real alt text.
11. Nav/footer → real `next/link` anchors; fix `/users`, `/news`, `/questions` dead links.
12. URL-ize pagination (`?page=`) with prev/next links + canonical; decide index/noindex policy for filter states; canonicalize home query states.
13. Dynamic sitemap including all question URLs (from Python API) + lastmod.
14. JSON-LD: `QAPage`+`Question`/`Answer` on detail pages, `BreadcrumbList`, `Organization`/`WebSite` on home.

**Phase 3 — Performance (P2/P3)**
15. Image pipeline: compress/resize `public/` assets, `next/image` migration, lazy-load below-fold, dimension attributes.
16. Fonts: woff2 + subset to used weights + preload.
17. Bundle: drop dead `result_search` import from home; `next/dynamic` for charts/chat/recorder; consolidate chart libs.
18. CWV measurement (Lighthouse CI / CrUX) after each phase; verify with URL Inspection + Rich Results test.

---

## Prioritized Problem List

**P0 — Critical (site is currently un-indexable)**
1. Global `noindex, nofollow` on all pages — `pages/_app.js:76-79`
2. Zero server-rendered content; spinner-gated CSR for everything — `pages/_app.js`, `i18n.js`, all pages
3. `/[locale]` catch-all → infinite soft-404s (200s for `/robots.txt`, `/sitemap.xml`, any URL) — `pages/[locale]/index.js`
4. No `robots.txt`, no sitemap — `public/`
5. Wrong hardcoded `lang="en"`/`dir="rtl"` + no hreflang across 4 locales — `pages/_document.js`

**P1 — High**
6. No meta descriptions / canonical / OG / Twitter / JSON-LD anywhere
7. Client-side-only titles; `/aboutus` has no title at all
8. Duplicate question URLs (`?id=` vs path) without redirect
9. No H1 on any public page
10. Pagination/filters not in URL (uncrawlable list pages, duplicate states)
11. Nav/footer not crawlable (onClick links) + broken `/users`, `/news`, `/questions` links
12. 12 MB / 8 MB / 4 MB images; no `next/image`; no alt text
13. Question detail page (core asset) has no SSR/ISR

**P2 — Medium**
14. Font delivery (2.2 MB OTF/TTF, runtime-injected, all weights)
15. JS bundle: dead `result_search` import on home, dual chart libs, no dynamic imports
16. Admin/auth pages: no server-side protection, need explicit noindex
17. Remove dead routes/files: `/assistant`, `/connection`, `/api/hello`, stray root files (`HEAD`, `config`, `description`, `info/`, `*.txt`)

**P3 — Improvements**
18. Complete `fr` locale (currently 417 B) or remove `fr` from locales
19. `reactStrictMode: true`, remove `console.log`s (e.g. `api.js:113`, `questions_filter:275`)
20. Verify production bundle sizes with a fresh build; Lighthouse/CrUX baseline; PWA polish (theme_color, icons)

---

*Note: I have not modified anything in the project. Awaiting approval to proceed to implementation — if approved, the recommended starting point is Phase 0 (items P0.1–P0.5), which is a small, low-risk set of changes that alone makes the site indexable.*
