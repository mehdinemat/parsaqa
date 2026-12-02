# SEO Phase 4 — Step 4: Final Verification & Targeted Corrections

**Date:** 2026-11-26
**Branch:** `develop` (HEAD `59d086a "phrase 3"`, unchanged — no commits, no pushes)
**Scope:** Final verification pass over the Step 4 implementation (GSSP + 3-key SWR
seeding for `/question_answer/[id]`) plus minimal, targeted corrections for the
defects found. JS only. No backend changes. No unrelated pages/infra changes.

The Step 4 implementation was accepted conditionally. This report resolves the
four open items (§1–§4), re-verifies everything (§5), and records the final
state (§6).

---

## §1 — 502 + SWR: confirmed regression, fixed (minimal change)

### Finding

**CONFIRMED [source + browser-tested, pre-fix]:** the Step 4 page rendered a
fixed `revalidateOnMount: false` on the question SWR query. Against swr@2.3.3
(`node_modules/swr/dist/index/index.mjs`):

- `:257` — an **explicit** `revalidateOnMount` overrides the default "no stale
  data → must fetch on mount" rule on the initial mount.
- `:245` — `ssrFallback` values are **initial render data only**; they are never
  written to the SWR cache.

Consequence: on a 502 page (GSSP returns `{ props: {} }`) the question was
**never fetched client-side**. `isLoading` resolved to `false` (not a spinner),
so the data-aware gate rendered the content branch with `undefined` data —
**permanently empty question card, zero client question GETs**. Browser
reproduction on the dead API base (pre-fix build) showed exactly this: only
`question/answer`, `user/action…like`, `user/source?size=10` were attempted —
no `user/question?id=282366` at all. Pre-SSR behavior (`useSWR(key, null, {})`)
always fetched on mount, so this was a **real regression** requiring a fix.

### Fix (smallest safe conditional strategy)

New pure function `questionRevalidateOnMount(hasSsrQuestion)` returning
`!hasSsrQuestion`:

- **Seeded question (normal SSR):** success GSSP props carry
  `hasSsrQuestion: true` (the question fallback is always seeded on success) →
  page renders `revalidateOnMount: false` → **no mount revalidation** (the GET
  endpoint increments `view_count` on every call — verified live: a single
  anonymous GET raised `view_count` by 1). Personalization is preserved by the
  existing `user/action` re-fetches and the mutation `onSuccess` handlers
  (`mutateQuestion`).
- **Not seeded (GSSP 502 → empty props):** props stay **exactly `{}`** (no
  `hasSsrQuestion`) → page renders `revalidateOnMount: true` → **normal client
  fetch on mount**, byte-identical to pre-SSR failure behavior.

**Success path stays `revalidateOnMount: false` — no duplicate question GET.**

### Why a second small module (important build subtlety found during this pass)

The page uses `questionRevalidateOnMount` in **client-rendered code**. Next.js's
`next_ssg` SWC transform (`crates/next-custom-transforms/src/transforms/next_ssg.rs`)
drops import specifiers that are referenced **only inside `getServerSideProps`**
from the client bundle — but any other specifier keeps its **whole CommonJS
module, with all of its `require()`s**, in the client bundle. Importing the
function from `questionAnswerSsr.cjs` therefore dragged
`ssrTranslations.cjs` (`require("node:fs")` / `require("node:path")`) into the
**web** compilation, which fails with `UnhandledSchemeError` (verified: cold
`next build` failed exactly there; reproducible in a minimal project).

Fix: the function lives in a **client-safe** module
`components/seo/questionRevalidate.cjs` (no Node builtins, no server deps).
`questionAnswerSsr.cjs` re-exports it so the test suite exercises the whole
contract from one place. The page imports each symbol from its own module:

```js
import { buildQuestionAnswerServerProps } from "@/components/seo/questionAnswerSsr.cjs";
import { questionRevalidateOnMount } from "@/components/seo/questionRevalidate.cjs";
```

`buildQuestionAnswerServerProps` is referenced only inside GSSP → dropped from
the client bundle (verified in the built chunk: 0 references to the heavy
helper, 1 to the client-safe function).

### Regression tests (TDD: written before the page change, watched fail)

In `tests/question-answer-ssr.test.cjs`:

1. `questionRevalidateOnMount(true) === false` (seeded → no mount revalidation)
2. `questionRevalidateOnMount(undefined|null|false) === true` (missing SSR
   fallback → normal client fetch)
3. GSSP success props carry `hasSsrQuestion === true` and the seeded key; the
   page-side mapping yields `false`
4. GSSP 502 props stay **exactly `{}`** (`hasSsrQuestion === undefined`); the
   page-side mapping yields `true`
5. Compiled E2E success test additionally asserts `props.hasSsrQuestion === true`

**Result: 55/55 tests pass** (pre-existing 51 + 4 new).

### Post-fix browser verification (real Chromium, post-fix build)

**Dead API base (port 3102, `NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:59999`,
rebuilt with temp `.env.local`, deleted afterwards):**

- Document status **502** ✓
- Client **did attempt** `user/question?id=282366` (failed with
  `net::ERR_FAILED`) — the regression is gone ✓
- **No stuck spinner** — degraded empty state (empty question card, `1405/09/05`
  date from `moment(undefined)`, answer/comment sections, related-questions
  header) identical to pre-SSR fetch-error behavior ✓
- Console: only resource-load errors (502 document + dead-API failures);
  **no hydration errors** ✓

**Real API base (port 3100, final build):**

- Clean single-document load: **0 client question GETs** (no duplicate) ✓
- `user/question/answer` and `user/question/similar-questions`: 1 client GET
  each (revalidation not prevented — see §4) ✓
- **Zero console errors, zero warnings** (no hydration errors) ✓
- SSR content present in initial HTML and rendered (screenshot captured) ✓

---

## §2 — French locale: 200 vs sitemap 404 — product decision required

### Facts (tested against the live stage API + the final build)

- `/fr/question_answer/282366` → **HTTP 200** (and `/fr/questions_filter` → 200).
  The GSSP has **no locale-content check**: any valid question id renders in
  any of the 4 supported locales (`fa`, `en`, `fr`, `ar`), with origin
  fallback for missing translations.
- The question sitemap uses `LOCALES = ["fa", "en", "ar"]` — **fr is fully
  excluded** (verified: sitemap index has no fr chunks; API
  `user/question?lang=fr` returns `total_count: 0`).
- The sitemap convention is therefore: **a URL is emitted only for ids that
  have content in that locale**.

### Assessment

The GSSP returning 200 for `fr` + fa-origin content is **inconsistent with the
sitemap's content-based locale policy**: fr question URLs are reachable and
renderable (200) but never discoverable via the sitemap, and there is no fr
question content at all. Whether fr question URLs are *intended* to be public,
and whether fr + Persian-origin content should be indexable, is a **product
decision this step does not make** (no locale behavior was changed).

**Options for the product owner:**

a. **404 `/fr/question_answer/*`** — make GSSP locale-content-aware (return
   `notFound` when the id has no fr content).
b. **Keep 200 + `noindex`** fr question pages — reachable but excluded from
   indexing (per-page or per-locale `robots` meta in the page `<Head>`).
c. **Keep as-is** — fr URLs are discoverable (direct link / crawl) but
   unsitemapped; accept the 200-vs-sitemap mismatch.

Until a decision is made, option (c) is the de-facto current behavior and is
documented here.

### Arabic case (documented, no change)

For `/ar/question_answer/282366` (fa-origin question):

- `<title>` is the **translated** ar title from `other_contents[ar]` —
  "ما هي آثار الاعتقاد بالمهدوية في رأيك؟ | بارسا" (verified in final build
  raw HTML) ✓
- The **answer body in the initial HTML is fa-origin**: answers have no
  `other_contents` translations. Client-side streaming translation is supposed
  to swap it in after hydration — and `user/general/translate` currently
  **404s** (pre-existing, out of scope). So an ar visitor currently sees the
  Persian answer body until/unless that endpoint is fixed.
- Same mixed-language situation applies to `en` for fa-origin content (title is
  translated; answer body is not).

---

## §3 — `view_count` semantics under GSSP

### Current behavior (tested)

- The `user/question?id=…` GET **increments `view_count` on every call**
  (verified: 300679 went 0→1→2 across anonymous GETs; 282366 5→6; closing read
  282366=28, 300679=3 @ 2026-11-26T11:27:22Z).
- Under GSSP, the question GET now happens **server-side, on every render**:

| Visitor | Before (CSR) | After (GSSP) |
|---|---|---|
| Human, page view | 1 GET on mount (client) | 1 GET server-side at render; client mount revalidation **prevented** by `revalidateOnMount: false` → still **1 total** ✓ |
| Human, window/tab refocus | +1 GET (SWR focus revalidation, pre-existing) | +1 GET (unchanged) |
| Googlebot / plain crawler (no JS) | 0 GETs (JS never ran) | **+1 GET per render** (new) |
| Link-preview bots (Facebook/Slack/iMessage, no JS) | 0 GETs | **+1 GET per render** (new) |
| SEO tools / audit crawls | ~0 GETs | **+1 GET per render** (new) |

So `view_count` is no longer a pure *human* counter: **any** render of the
page (including bots) increments it. The human path is unchanged (exactly 1 per
page view, plus the pre-existing focus-revalidation quirk).

### Recommendation (future backend task — NOT implemented here)

Separate the read from the counter:

- A **non-incrementing** read endpoint for GSSP (or a flag/header such as
  `X-Count-View: false` used by the server-side fetch), **and**
- A lightweight **`POST`/`PATCH` "view" event** fired by the client on genuine
  human page views (throttled per user+session+question) for analytics.

This keeps `view_count` meaningful (human views) while SSR/crawler renders stay
free of side effects. Requires backend changes — out of scope for this step.

---

## §4 — API request counts: corrected, with network evidence

Network capture from a **clean single-document load** of
`/question_answer/282366` on the final real-base build (Chromium,
`network.list`):

| Endpoint | Server (GSSP) | Client (post-hydration) | Total | Prevented by `revalidateOnMount`? |
|---|---|---|---|---|
| `user/question?id=282366` | 1 | **0** | **1** | **Yes** (`revalidateOnMount: false` via `questionRevalidateOnMount(true)`) |
| `user/question/answer?question_id=282366` | 1 | 1 | 2 | **No** — client revalidates on mount (pre-existing SWR default) |
| `user/question/similar-questions?id=282366` | 1 | 1 | 2 | **No** — same |
| `user/action…like` (question+answer), `user/source?size=10`, answer comment action | 0 | pre-existing client calls | unchanged | n/a (not seeded) |

**Correction to the Step 4 implementation report:** it implied all three seeded
endpoints eliminate client revalidation. That is **not** the case — only the
**question** endpoint is fully deduplicated (1 request per page view). Answers
and similar-questions are seeded (content appears pre-hydration) but the client
still revalidates them on mount. This matches the original scope (only the
question fetch increments `view_count`); the other two revalidations are
harmless and pre-existing behavior. No claim is made without network evidence.

---

## §5 — Full re-verification (final build)

Environment: dead-base rebuild via temp `.env.local`
(`NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:59999`, deleted after use);
final real-base build `NEXT_TELEMETRY_DISABLED=1 npm run build` (cold,
`rm -rf .next` — the cold build that previously failed with
`UnhandledSchemeError` now compiles cleanly).

| Check | Result |
|---|---|
| Unit + integration + compiled E2E (`node --test tests/*.test.cjs`) | **55/55 pass** |
| Production build (cold) | ✓ Compiled successfully, 138/138 static pages |
| `/question_answer/282366` (valid id) | 200; SSR title/desc/canonical in raw HTML; 3 seeded keys + `hasSsrQuestion` in `__NEXT_DATA__` |
| `/question_answer/999999999` (unknown id) | **404** |
| `/question_answer/abc` (non-numeric) | **404** |
| Dead base: `/question_answer/282366` | **502**; client question GET attempted; degraded render; no stuck spinner; no hydration errors |
| Real base: clean load | **0 client question GETs**; 1 client GET each for answers + similar; zero console errors/warnings |
| `document.title` (fa) | "به نظر شما آثار اعتقاد به مهدويت چيست ؟ \| پارسا" (server-set) |
| ar title (fa-origin content) | translated: "ما هي آثار الاعتقاد بالمهدوية في رأيك؟ \| بارسا" |
| en title | "What do you think are the effects of believing in the Mahdi's advent? \| Parsa" |
| canonical (fa default, unprefixed) | `https://parsaqa.com/question_answer/282366` |
| `/fr/question_answer/282366` | 200 (documented in §2 — product decision pending) |
| Client chunk composition | 0 refs to heavy helper (`MAX_DESCRIPTION_LENGTH`/`translation.json`/`SITE_ORIGIN`); client-safe function present |
| Screenshot of rendered page | captured (question, 1 answer, full answer body visible) |

---

## §6 — Final state

### Minimal changes made in this pass (exact files)

1. `components/seo/questionAnswerSsr.cjs` (new file, untracked) —
   + `hasSsrQuestion: true` in success props
   + `questionRevalidateOnMount` re-export (defined in the client-safe module)
   + comments documenting the 502/`revalidateOnMount` contract
2. `components/seo/questionRevalidate.cjs` (**new file, untracked**) — the pure
   `questionRevalidateOnMount(hasSsrQuestion)` in a client-safe module
3. `pages/question_answer/[id]/index.js` (tracked, modified) —
   + `Index = ({ seo, hasSsrQuestion })`
   + split import (GSSP-only symbol from the helper; client-safe symbol from
     the new module)
   + `revalidateOnMount: questionRevalidateOnMount(hasSsrQuestion)` + comment
4. `tests/question-answer-ssr.test.cjs` (new file, untracked) — +4 regression
   tests, +1 assertion in the compiled E2E success test
5. `docs/SEO-PHASE-4-STEP-4-FINAL-VERIFICATION-REPORT.md` — this report

(Pre-existing from the Step 4 implementation: the GSSP wrapper in the same
page, the helper's GSSP/SEO/fallback logic, the test file's 27 earlier tests,
and the Step 4 implementation report.)

### Test evidence

- `node --test tests/question-answer-ssr.test.cjs` → 32/32 (file)
- `node --test tests/*.test.cjs` → **55/55, 0 fail** (full suite, final build)
- Browser: see §1 post-fix verification and §5 table

### Remaining product decisions

1. **fr locale policy** (§2): 404 vs noindex vs as-is — product owner to decide
2. **`view_count` semantics** (§3): whether bot-inflated counts are acceptable
   in the interim; approve the backend read/counter split as a future task
3. **Arabic/English answer bodies** for origin-foreign content (§2): accept the
   mixed-language interim state, or fix `user/general/translate` (currently
   404 — pre-existing backend issue)

### Remaining risks / known pre-existing issues (out of scope, unchanged)

- `user/general/translate` 404s → client streaming translation of answer bodies
  does not work (ar/en visitors see fa answer text)
- `moment(undefined)` renders `1405/09/05` on the 502 degraded state
  (pre-existing cosmetic behavior, identical to pre-SSR)
- `user/source?size=10` dead fetch on degraded state (pre-existing)
- fr missing translation keys in `public/locales/fr/translation.json`
  (pre-existing; page falls back to fa strings via `_app` i18n scope)
- SWR focus-revalidation re-fetches seeded answers/similar on every
  window refocus (pre-existing; harmless but adds requests)
- No CDN cache layer verifiable in the repo → GSSP runs on every render; the
  §3 bot-traffic implication scales with crawl volume
- 502 path relies on the Pages Router preserving pre-set status ≥ 400
  (verified on Next 15.2.0)

### `git status --short` (final, verified)

```
 M components/aboutus/header.js
 M components/home/footer.js
 M components/home/mobileDrawer.js
 M components/home/sideHeader.js
 M components/mainLayout.js
 M pages/_app.js
 M pages/_document.js
 M pages/aboutus/index.js
 M pages/question_answer/[id]/index.js
 M pages/source_reference/index.js
 M public/locales/fr/translation.json
 M yarn.lock
?? SERVER-API-REVIEW-REPORT.md
?? components/lib/localeDirection.js
?? components/lib/localeI18n.cjs
?? components/lib/serverApi.cjs
?? components/lib/ssrTranslations.cjs
?? components/seo/questionAnswerSsr.cjs
?? components/seo/questionRevalidate.cjs
?? docs/SEO-PHASE-4-STEP-1-REPORT.md
?? docs/SEO-PHASE-4-STEP-2-REPORT.md
?? docs/SEO-PHASE-4-STEP-3-ASSESSMENT.md
?? docs/SEO-PHASE-4-STEP-3-FINAL-AUDIT.md
?? docs/SEO-PHASE-4-STEP-3-IMPLEMENTATION-REPORT.md
?? docs/SEO-PHASE-4-STEP-3-LOCKFILE-AUDIT.md
?? docs/SEO-PHASE-4-STEP-3-VERIFICATION.md
?? docs/SEO-PHASE-4-STEP-4-ASSESSMENT.md
?? docs/SEO-PHASE-4-STEP-4-FINAL-VERIFICATION-REPORT.md
?? docs/SEO-PHASE-4-STEP-4-IMPLEMENTATION-REPORT.md
?? tests/
```

(12 tracked modifications — 11 pre-existing user work + the question page —
plus untracked Phase 4 files, including this report. **No commits, no
pushes.** Branch `develop`, HEAD `59d086a "phrase 3"` — both verified.)

### Cleanup performed

- `.env.local` (dead-base override) **deleted**
- Dead-base test server (3102) and real-base test server (3100) **stopped**
- Stale 3101 standalone process **killed**
- VS Code auto-launched `next dev` (port 3000) **killed** (it had clobbered
  `.next` mid-session — the true cause of the first build failure)
- `/tmp/next-repro` scratch project left for reference (outside the repo)
