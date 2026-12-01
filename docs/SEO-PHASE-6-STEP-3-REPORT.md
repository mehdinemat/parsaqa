# SEO Phase 6 Step 3 — Content SEO Report

Date: 2026-12-01 · Branch: `develop` · No commits, no pushes.

## 1. Executive Summary

Step 3 applied content-SEO semantics to the five public route families (fa/en/ar) without any visual redesign: each rendered public page now has exactly one meaningful H1, section titles use semantic H2s, valid existing cross-page destinations in the shared header/footer and the related-question cards are real native links (locale-preserving), and every image rendered in scoped first-response HTML declares alt text (`alt=""` + `aria-hidden` for decorative, identifying alt for source/reference avatars). Phase 5 metadata (canonicals, hreflang, JSON-LD), Step 1 sitemap/robots, and Step 2 indexing policy are untouched. The production build passes 137/137 static pages; the test suite is 70/71 with the sole failure being the pre-existing stale `non-SSR pages do not receive ssrFallback` assertion documented in prior phases. The Questions Filter H1 is client-rendered only (absent from its initial shell) by design, since Questions Filter SSR is out of scope.

## 2. Initial Repo State

- Branch `develop`, HEAD `7483e13`, ahead of `origin/develop` by 2 commits (Phase 5/6 work).
- Pre-existing uncommitted change preserved: `M pages/result_search/index.js` (whitespace-only edit from an earlier phase). It was not touched and its diff is unchanged.
- Untracked before this step: `docs/SEO-PHASE-6-STEP-2-REPORT.md`, `docs/superpowers/plans/`, `docs/superpowers/specs/` — preserved.
- A large pre-existing working-tree condition: 168 tracked `public/` assets were absent from disk (git reported them as deleted). These are not deletions made by this work, and they break `next build` (missing `public/animations/loading.json`, `public/locales/*/translation.json`). They were restored to their committed state so the production build and raw-HTML verification could run; the deletion state later recurred intermittently (OS-level storage behavior on this `~/Documents` tree) and was re-restored each time. Zero tracked deletions remain at the end of this step.
- `next build` baseline from Phase 6 Step 2: 137/137 static pages. Full suite baseline: 65/66 (sole stale `source-reference-ssg` failure).

## 3. Files Inspected

All five route families, their shared layout and data plumbing, plus translation and SEO-support files:

- Pages: `pages/index.js`, `pages/aboutus/index.js`, `pages/source_reference/index.js`, `pages/questions_filter/index.js`, `pages/question_answer/[id]/index.js`
- Shared layout/components: `components/mainLayout.js`, `components/home/header.js`, `components/home/sideHeader.js`, `components/home/mobileHeader.js`, `components/home/headerSlider.js`, `components/home/footer.js`, `components/aboutus/header.js`
- SEO/data support: `components/seo/questionAnswerSsr.cjs` (seeds the question and `user/question/similar-questions` SWR fallback), `components/seo/*` metadata helpers (read-only), Step 1 sitemap/robots routes (build manifest only)
- Locales: `public/locales/{fa,en,ar}/translation.json` — keys confirmed present: `filter_questions`, `menu_resources`, `parsa_team`, `about_parsa_title`, `Parsa_features`, `Parsa_AI`, `FAQ_title`, `related_questions1`, and every footer/nav label used.
- Tests: `tests/seo-metadata.test.cjs`, `tests/question-answer-ssr.test.cjs`, `tests/source-reference-ssg.test.cjs` (read; baseline behavior), new `tests/seo-content.test.cjs`.

## 4. Files Modified

In-scope (9 source files + 1 test file):

| File | Change |
| --- | --- |
| `components/home/header.js` | Homepage hero title → H1 (`as="h1"`); decorative `alt=""`/`aria-hidden` on logos and menu-icon image |
| `components/aboutus/header.js` | About hero title → H1 (`as="h1"`); decorative `alt=""`/`aria-hidden` on both background images |
| `components/home/sideHeader.js` | Public page-menu destinations and logo wraps → `Link as={NextLink}`; `/profile` stays click-only `<Text onClick>`; decorative `alt=""` on logos |
| `components/home/footer.js` | Home / Source Reference / About Us → `Link as={NextLink}`; `/users` and `/news` stay click-only; decorative `alt=""` on logo images |
| `components/home/headerSlider.js` | Decorative feature-slide images → `alt=""`/`aria-hidden` (added beyond the plan's file list to complete the homepage first-HTML alt audit; see §7) |
| `pages/index.js` | Section titles (About, Features, Parsa AI, FAQ) → H2 (`as="h2"`); decorative `alt=""` on illustrations, stars, feature icons |
| `pages/aboutus/index.js` | Features/team section titles → H2; decorative `alt=""` on hero/step illustrations |
| `pages/source_reference/index.js` | Page title → H1; two list-group titles → H2; identifying avatar images → `alt={title}` |
| `pages/questions_filter/index.js` | Client-rendered H1 = `t("filter_questions")`; decorative avatar `alt=""` |
| `pages/question_answer/[id]/index.js` | Question title → H1; related-question group title → H2; related-question cards → `NextLink` anchors (bound unchanged); decorative avatar `alt=""` |
| `tests/seo-content.test.cjs` | New TDD source-contract tests (5 tests) — wrote first (RED), finalized to GREEN |

Pre-existing change preserved untouched: `pages/result_search/index.js` (whitespace-only edit from an earlier phase).

No metadata helpers, sitemap, robots, backend, auth, locale files, or image assets were modified or added.

## 5. Heading Changes

Heading map applied per the approved design (Chakra `as="h1"/as="h2"` props — no re-styling; levels follow page meaning, not font size):

- **Homepage** (`pages/index.js` + `components/home/header.js`): hero title → H1; About Parsa, Features, Parsa AI, FAQ section titles → H2.
- **About Us** (`components/aboutus/header.js` + `pages/aboutus/index.js`): combined hero title → H1; Features and Team titles → H2.
- **Questions Filter** (`pages/questions_filter/index.js`): existing localized Questions label → H1, rendered in the page component only (client-side).
- **Source Reference** (`pages/source_reference/index.js`): Resources/References title → H1; the two list-group titles → H2.
- **Question Detail** (`pages/question_answer/[id]/index.js`): question title → H1 using the same source precedence as the SEO title helper (`selectQuestionTitle`: requested-locale → origin → API title → API content); existing related-question group title → H2.

Raw first-response HTML counts (standalone production server, fa/en/ar):

| Route | h1 | h2 | h3 | Hierarchy |
| --- | --- | --- | --- | --- |
| `/` (fa/en/ar) | 1 | 4 | 0 | OK |
| `/aboutus` | 1 | 3 | 0 | OK |
| `/ar/source_reference` | 1 | 2 | 0 | OK |
| `/fa/question_answer/266567` | 1 (question title) | 1 (Related Questions) | 0 | OK |
| `/en/question_answer/266567` | H1 = question title, H2 = "Related Questions" |  |  | OK |
| `/questions_filter` | 0 in initial HTML | — | — | H1 is client-rendered by design (expected) |

## 6. Internal Linking Changes

- **Shared sidebar header** (`components/home/sideHeader.js`): logo wraps and `pagesMenuList` public entries now render `<Link as={NextLink} href={item.path}>` (native `<a>`, locale preserved by Next.js). `/profile` deliberately stays a click-only `<Text onClick>` — not a crawlable link.
- **Shared footer** (`components/home/footer.js`): Home (`/`), Source Reference (`/source_reference`), About Us (`/aboutus`) → `<Link as={NextLink} href=...>`. Placeholder/obsolete destinations `/users` and `/news` stay click-only `<ListItem onClick>`.
- **Question Detail related cards** (`pages/question_answer/[id]/index.js`): the existing bounded list (`slice(5, 10)`) is now wrapped in `<NextLink href={/question_answer/${item.id}}>` with `HStack as="a"`, preserving the card styles; the five-item bound and the API data path are unchanged.
- **Homepage section-scroll controls** remain in-page actions, not cross-page links (per design).

Raw first-response HTML verification:

- `/en` footer anchors: `href="/en"`, `href="/en/aboutus"`, `href="/en/source_reference"` — locale-preserving. Same for `/ar`.
- 0 anchors to `/en/profile`, 0 anchors to `/en/users` or `/en/news` — private/placeholder destinations are not crawlable.
- `/en/question_answer/266567`: 5 related-question anchors in initial HTML, e.g. `href="/en/question_answer/36430"`, `href="/en/question_answer/310422"` — server-rendered via the existing SSR-seeded similar-questions fallback, now as real links.

## 7. Image Accessibility Changes

Per the design rule: informative images get concise localized/meaningful alt; purely decorative images get `alt=""` + `aria-hidden={true}`; identifying avatars use the adjacent item name.

- Decorative (`alt=""` + `aria-hidden`): about hero backgrounds (`aboutusbg.jpg`, `aboutusbg2.jpg`), homepage illustrations/stars/feature icons (`aboutus.png`, `aistarb.png`, `aistar.png`, `item.icon`), About step illustrations (`aboutus1.png`, `aboutus_list1..8.png`), header/sidebar/footer logos and menu icon (`headerquestionlogo.png`, `headerparsalogo.png`, `headerparsalogo2.png`, `headerlogo2.png`, `menuheader.png`, `question.png`, `parsaheader.png`), homepage feature-slide art (`features_slider*.png`, `h_1.png` in `headerSlider.js`), Questions Filter and detail-page avatars.
- Informative: Source Reference item avatars → `alt={title}` (the existing name identifies each item; remote logos are not described).
- Explicit width/height props already used for layout are preserved; no dimensions changed.

Verification:

- 0 `<img>` without `alt` in first-response HTML for `/` (fa/en/ar), `/aboutus`, `/source_reference`, `/en/question_answer/266567` (raw scan of each page).
- All 21 local static `src` references in the modified files resolve to existing files in `public/` (0 missing).
- No new image assets were added.

## 8. Metadata / SEO Regression Verification

Compared against the Phase 5 architecture; nothing in the metadata layer was edited.

- Canonical: present per route in raw HTML — `/` → `https://parsaqa.com/`, `/en`, `/ar`, `/en/aboutus`, `/ar/source_reference` correct.
- Hreflang: each public route carries 4 alternates (fa, en, ar, x-default). React serializes them as `hrefLang` (camelCase) in the HTML attributes — verified present in raw output; the lowercase string-match "failure" during the audit was quoting/case only, not a real regression.
- Indexing: no `robots` meta on public routes; private routes (`/login`, `/en/profile`, `/question_answer`) still return `noindex, nofollow` and no canonical — Step 2 policy intact.
- JSON-LD / OG / Twitter: present on public routes unchanged (raw HTML contains `application/ld+json` and OG/Twitter tags).
- Step 1 sitemap/robots: unchanged files; build manifest still shows `/sitemap.xml`, `/sitemap-static.xml`, `/sitemap-questions/[locale]/[chunk].xml` prerendered/dynamic routes.
- Title/description helper precedence for the detail page H1 reuses `selectQuestionTitle` — canonical selection and Phase 5 metadata remain byte-for-byte untouched.

## 9. Build and Test Results

- New contract tests: `tests/seo-content.test.cjs` (5 tests) written first, RED against untouched code, then finalized to GREEN:
  - each public page renders its existing visible title as a single semantic H1
  - page section titles use semantic H2 headings
  - shared public navigation uses locale-aware links and excludes private/obsolete destinations
  - related-question items use native locale-aware links without changing the five-item bound
  - informative and decorative page images declare alt text
- Full suite: `node --test tests/*.test.cjs` → **71 tests, 70 pass, 1 fail**. The single failure is `non-SSR pages do not receive ssrFallback (backward compatibility)` (`tests/source-reference-ssg.test.cjs:324`) — the same pre-existing stale assertion documented as the baseline in prior steps; it fails against an unchanged, out-of-scope API response shape and is independent of this step's edits.
- SEO/SSR regression focus: `tests/seo-content.test.cjs` + `tests/seo-metadata.test.cjs` + `tests/question-answer-ssr.test.cjs` → 48/48 pass.
- Production build: `next build` (Next.js 15.2.0) → **compiled successfully, Generating static pages (137/137)**, matching baseline. Route table unchanged (same `●`/`○`/`ƒ` set, sitemap routes intact).
- Raw-HTML verification was performed against `.next/standalone` served with the project `public/` and `.next/static` linked (the layout `next export`/standalone expects; asset requests returned 200).

## 10. Remaining Limitations

- **Questions Filter H1 is client-rendered only** — absent from its initial shell by design (Questions Filter SSR is explicitly out of scope). Crawlers that do not run JS will not see the H1; this is a recorded, accepted limitation, not a regression.
- **Related-question links are data-bound**: `/en/question_answer/266567` renders 5 locale-prefixed related links in first HTML, but `/fa/question_answer/266567` renders the Related Questions H2 with zero links at request time because the similar-questions API returned fewer than six items for that question then (the `slice(5, 10)` bound and data path are unchanged). Card links appear whenever the API supplies ≥ 6 items.
- **Pre-existing stale test**: `non-SSR pages do not receive ssrFallback` fails on an out-of-scope API shape; documented since earlier phases, unchanged.
- **Recurring external `public/` eviction**: 168 tracked assets (including animations and locale bundles) intermittently disappear from disk in this workspace, breaking any build in progress; they were restored to committed state (0 deletions remain) and have no functional relationship to this step's code changes. If the environment still evicts them, re-run `git ls-files -z -d | xargs -0 git checkout --` before building.
- **Non-scoped mobile variant** (`components/home/mobileHeader.js`) and any non-SSR components were not modified; the fetched desktop first-response HTML for all public routes shows no missing-alt images.
- No French SEO targets and no new content/image assets were added, per design.

## 11. Final Assessment

Step 3 is complete: the five public route families now expose one meaningful localized H1 each (Questions Filter client-rendered by design), semantic H2 section structure, crawlable locale-preserving links between real public destinations (and for server-rendered related questions), and complete alt text on all images in scoped first-response HTML — all with zero visual redesign, zero metadata/sitemap/indexing changes, and zero backend/auth/env changes. The production build matches baseline (137/137) and the only failing test is the pre-existing, unrelated stale assertion. The remaining limitations are documented above; the Questions Filter SSR limitation is a scope decision, not a defect.

---

**Summary**

- **Files changed (this step):** `pages/index.js`, `pages/aboutus/index.js`, `pages/source_reference/index.js`, `pages/questions_filter/index.js`, `pages/question_answer/[id]/index.js`, `components/home/header.js`, `components/aboutus/header.js`, `components/home/sideHeader.js`, `components/home/footer.js`, `components/home/headerSlider.js`, and new `tests/seo-content.test.cjs`. Pre-existing `pages/result_search/index.js` edit preserved untouched.
- **Main improvements:** one H1 per public page; semantic H2 section headings; crawlable locale-aware footer/sidebar links (private `/profile` and placeholder `/users`, `/news` remain unlinked); related-question cards are native links; all scoped images declare alt (`alt=""` for decorative, item-name alt for avatars).
- **Build/tests:** `next build` 137/137; full suite 70/71 (sole failure = pre-existing stale `source-reference-ssg` assertion); SEO/SSR focus suites 48/48; raw fa/en/ar HTML audits pass for headings, hierarchy, links, alt text, canonicals, hreflang, and indexing.
- **Remaining limitations:** Questions Filter H1 client-rendered (absent from initial shell, per design); related links data-bound to the similar-questions API; pre-existing stale test; intermittent external `public/` file eviction in this workspace (restored).
- **Report:** `docs/SEO-PHASE-6-STEP-3-REPORT.md`.
- **No commit, no push.** Working tree holds only the in-scope edits, the preserved pre-existing `pages/result_search/index.js` change, and untracked docs/tests; `git status` confirms 0 tracked deletions.