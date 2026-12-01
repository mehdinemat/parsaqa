# SEO Phase 6 Step 3 — Content SEO design

## Intent

Improve content semantics, crawlable discovery, and image accessibility on the five supported public route families (fa/en/ar), while preserving the existing visual design and the approved Phase 5 SEO architecture. Production is not deployed; the local standalone build is the verification target.

## Goals

- Give each rendered public page one meaningful, localized H1 using its existing visible title/question.
- Make the current title hierarchy semantic where it represents page sections, without restyling or introducing keyword-heavy copy.
- Add crawlable, locale-preserving links among the existing public pages through the shared public header/footer; make related question cards real links where existing data supports them.
- Add accurate alt text for informative images and empty alt for decorative images; preserve explicit image dimensions already used for layout.
- Review metadata/content and first-response HTML, verify all five routes and locales, and record the remaining limitations in `docs/SEO-PHASE-6-STEP-3-REPORT.md`.

## Non-goals and constraints

- Do not alter Phase 5 metadata helpers, canonicals, hreflang, JSON-LD, Step 1 sitemap/robots, or Step 2 indexing policy.
- Do not change backend APIs, auth behavior, Questions Filter SSR, environment variables, random question ordering, or page visual design.
- Do not add French SEO targets, new image assets, broad navigation redesign, or mass-generated links.
- JavaScript only. No commit or push.

## Approaches considered

1. **Per-page-only semantics and links.** Add H1/section heading elements on the five pages, then add local links separately where they appear. This limits shared component risk but leaves the global navigation/footer without consistent crawler-readable destinations.
2. **Targeted shared discovery (selected).** Add the page H1/section semantics at the existing visual title locations, then convert existing public header/footer destinations and already-rendered related-question cards to native Next.js links, retaining their labels and styles. Add alt text at existing meaningful image usages. This improves discovery across routes without redesigning navigation or generating links.
3. **SSR/content expansion.** Add a server-rendered listing or richer content block to Questions Filter and other data routes. Rejected because Questions Filter SSR is explicitly out of scope and this would broaden the architecture and failure surface.

## Design decisions

- Use existing localized translation strings and existing page/question titles. If a current visual title lacks a semantically correct key, prefer the visible translated label already rendered there; do not create keyword-heavy or SEO-only copy.
- Use Chakra `Text`/layout components with `as="h1"`, `as="h2"`, etc., so appearance remains unchanged. Keep heading levels ordered by page meaning, not font size. Heading map:
  - Home: existing hero title → H1; About, Features, Parsa AI, FAQ and contact section titles → H2 where they are actual section labels.
  - About Us: combined “About Parsa” hero title → one H1; Features and Team titles → H2.
  - Questions Filter: existing localized Questions label → H1 in the current page component only.
  - Source Reference: existing localized Resources/References title → H1; its two list-group titles → H2.
  - Question Detail: question title → H1; existing related-question group title → H2 if present in the current render.
- The question detail heading follows the same source precedence as the existing SEO title helper: requested-locale text → origin text → API title → API content. This only changes a currently blank heading on a missing-translation variant to the existing meaningful fallback; canonical selection and the Phase 5 metadata remain unchanged.
- Make existing public shared-header page destinations and footer Home/About/Source destinations actual Next.js `Link` anchors, preserving the active locale by default. The homepage hides the shared header, and Questions Filter’s initial shell omits both page and shared layout; link verification will be route-specific. Keep homepage section-scroll controls as in-page actions. Do not expose private `/profile` as a crawlable link. Do not turn placeholder/broken destinations (for example `/news`, `/users`, `/references`) into crawlable links or change their visible behavior.
- Use existing server-provided related-question data for detail links only where the current UI already presents the bounded list. Do not add API calls or render an unbounded list.
- Give informative existing imagery concise localized alt descriptions where the subject is known; use `alt=""` and `aria-hidden` where an image is purely decorative. Do not infer descriptions for unknown remote logos; use the adjacent source/reference name as alt when that image identifies the item.
- Preserve metadata titles/descriptions unless the audit demonstrates a clear defect. The known Phase 5 titles/descriptions remain the baseline.

## Verification

- Run the production build and relevant SEO/SSR regression tests.
- Start the standalone artifact and parse raw HTML for fa/en/ar. Verify heading count/order on SSR routes. Record that Questions Filter’s H1 is client-rendered and absent from its initial shell; do not treat that as a regression.
- Check initial raw HTML anchors per route: shared header/footer where rendered, locale-aware destinations, and bounded question links where server-rendered. The homepage only has the footer for cross-page links; Questions Filter has no shared layout in its initial shell.
- Check image `alt`, dimensions where relevant, and each local image path for existence; verify canonical/hreflang/indexing metadata remains unchanged.
- Write the requested 11-section report. Preserve pre-existing working-tree changes and do not commit/push.
