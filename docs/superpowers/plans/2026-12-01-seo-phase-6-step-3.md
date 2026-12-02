# SEO Phase 6 Step 3 Implementation Plan

> **For agentic workers:** Execute inline, task-by-task. No commits. Steps use checkbox syntax for tracking.

**Goal:** Improve semantic headings, crawlable internal links, and image accessibility across the existing fa/en/ar public pages without changing visual design or SEO architecture.

**Architecture:** Add semantic heading props to existing Chakra title elements; convert valid existing cross-page destinations and related question cards to Next.js links; provide alt text at existing image usages. Preserve metadata helpers and route/data behavior.

**Tech Stack:** Next.js 15.2 Pages Router, JavaScript, Chakra UI, Node `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-01-seo-phase-6-step-3-design.md`

## Global Constraints

- “Do not implement Questions Filter SSR.”
- “Do not modify backend APIs.”
- “Do not change authentication behavior.”
- “Do not change environment variables.”
- “Do not change random question ordering.”
- “Do not redesign the header, footer, navigation, or page layouts.”
- “Do not add new content sections.”
- “Do not add new image assets.”
- “Do not change canonical, hreflang, robots, sitemap, or JSON-LD behavior.”
- “JavaScript only.”
- “No commits. No pushes.”

## Review Focus

- A requested-locale question translation may be absent; assert the current SEO helper's origin/title fallback is used for the H1 and existing metadata remains untouched.
- Next Link locale behavior may add a duplicate prefix; verify fa/en/ar hrefs in raw built HTML.
- The private `/profile` header item must not become a crawlable link.
- Questions Filter’s first response omits the page and shared layout; assert the expected limitation rather than requiring a shell H1/link.
- Decorative and remote source/reference images must not receive fabricated alt descriptions; check empty alt for decoration and adjacent item names for identifying images.

---

## File map

- `components/home/header.js`: homepage hero H1 and existing section headings; add accurate alt for hero visuals.
- `components/aboutus/header.js`, `pages/aboutus/index.js`: About H1, page section headings, and existing illustration alt text.
- `pages/questions_filter/index.js`: localized H1 in the client-rendered page only.
- `pages/source_reference/index.js`: page H1, two group headings, identifying avatar alt text.
- `pages/question_answer/[id]/index.js`: question H1 with existing locale/origin/title/content fallback; related heading and native question links.
- `components/home/sideHeader.js`, `components/home/footer.js`: convert valid existing public destinations to locale-aware anchors; no private/placeholder crawl links.
- `tests/seo-content.test.cjs`: source contract tests for semantic headings, link exclusions, and image alt requirements.
- `docs/SEO-PHASE-6-STEP-3-REPORT.md`: required 11-section evidence report after verification.

## Tasks

### Task 1: Semantic headings

- [ ] Add source contract tests for one intended H1 per rendered public family, heading levels at section titles, and question-title fallback.
- [ ] Run `node --test tests/seo-content.test.cjs`; confirm expected RED due to missing semantic tags/fallback.
- [ ] Implement H1/H2/H3 semantics in the listed pages without changing visual props. For question H1 use existing precedence: requested-locale content → origin content → API title → API content.
- [ ] Run the targeted test and existing `tests/seo-metadata.test.cjs`, `tests/question-answer-ssr.test.cjs`.

### Task 2: Crawlable links

- [ ] Add source contract tests for public header/footer anchors, no `/profile` anchor, and bounded related-question Link use.
- [ ] Run targeted tests and confirm RED.
- [ ] Convert only Home/About/Questions Filter/Source Reference header destinations and Home/About/Source footer destinations to Next `Link`; keep section scroll controls as actions. Use `next/link` for related question cards with the current question id and implicit active locale; preserve existing five-item slice and card styles.
- [ ] Run tests; assert locale-aware destinations and private/placeholder exclusions.

### Task 3: Image accessibility

- [ ] Add source assertions for meaningful/localized alt, decorative empty alt, and image sizing props on modified usages.
- [ ] Run tests and confirm RED.
- [ ] Add accurate localized image alt using existing visible text; add empty alt and `aria-hidden` to decorative art; use source/reference names for item avatars. Keep existing dimensions.
- [ ] Run targeted tests and validate modified local asset paths exist.

### Task 4: Build, runtime verification, and report

- [ ] Run full `node --test tests/*.test.cjs`; compare any known stale source-reference test failure to baseline.
- [ ] Run `./node_modules/.bin/next build`.
- [ ] Serve `.next/standalone` in Dockerfile-equivalent layout and parse raw HTML for fa/en/ar public routes; check H1 counts/hierarchy, route anchors/locales, image alt/dimensions, metadata/canonicals/hreflang/robots/JSON-LD, sitemap and robots behavior.
- [ ] Record exact evidence and limitations in the required 11-section report.
- [ ] Recheck `git status --short`; preserve pre-existing user changes and do not commit/push.
