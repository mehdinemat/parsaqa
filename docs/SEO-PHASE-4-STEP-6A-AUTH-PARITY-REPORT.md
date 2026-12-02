# SEO Phase 4 · Step 6A · `/questions_filter` list API authentication-parity report

**Date:** 2026-11-29
**Branch:** `develop` · **HEAD:** `59d086a "phrase 3"`
**Scope:** read-only investigation. No backend change, no frontend change, no commit, no push.
**Status:** investigation complete; implementation deliberately not started.

---

## 0. Classification

> **`GET /api/user/question` (list form): Not verifiable with available access.**
>
> Anonymous/authenticated equivalence could **not** be established, because no development credential exists in this environment and production credentials are out of scope. The evidence below is *not* a parity proof and must not be read as one.

Two independent findings carry the decision:

| # | Finding | Classification |
|---|---|---|
| F1 | Cannot compare anonymous vs. authenticated responses — no usable credential | **Not verifiable with available access** |
| F2 | The list endpoint returns an **independent random sample on every request** (unrelated to auth) | **Verified different** (a verified non-auth behaviour, new in 6A) |
| F3 | An invalid/malformed token is silently treated as anonymous (HTTP 200, no 401/403) | Verified |

F2 is not an authentication issue, but it changes the Step 6B SSR decision more than the parity question does. It is reported in §6 and drives the recommendation in §8.

---

## 1. What was compared, and against what

Request shape is taken from the actual page, not from assumptions:

- `pages/questions_filter/index.js:232-236` builds
  `user/question?lang=${locale}&page=${page}` plus optional `&source_id=`, `&public_figure_id=`, `&tags__id=`.
- `components/lib/api.js` `fetcher` = `axios.get(baseUrl + url)`, `baseUrl = NEXT_PUBLIC_API_BASE_URL + "/api/"`; a global request interceptor attaches `Authorization: Bearer <localStorage.getItem("token")>` when a token exists. No cookies, no `withCredentials`.
- The page consumes only `dataQuestion?.data?.result` and `dataQuestion?.data?.total_count` (`:519-548`, pagination `/10` at `:557`).
- Base URL in `.env`: `https://api.t.parsaqa.com` (the only configured value; no `NEXT_PUBLIC_API_BASE_URL` override was set for this session).

Because the repo contains **no backend source, no OpenAPI/Swagger file and no API contract document**, the endpoint's auth semantics cannot be derived statically. The frontend also only ever uses *header* auth, so any cookie/session-based variation is untestable from this codebase by construction.

---

## 2. Credential availability (the blocking fact)

Checked without ever reading or printing a secret value:

| Check | Result |
|---|---|
| `.env.local` / `.env.*` credential files | none (`.env` holds only the public API base) |
| Env vars matching `token\|auth\|credential\|password\|secret\|api_key` | none (only `SSH_AUTH_SOCK`) |
| Dev server on `:3000` / `:8080` (to read a dev-origin `localStorage` token) | nothing listening — the in-app browser could not connect |
| Existing browser tabs / stored origins | none |
| Token-shaped strings in `docs/`, `README*`, scripts | only prose describing the Bearer mechanism, no values |
| Test account | none documented; login is two-step (`pages/login` → `pages/two_step_login/verify_code`, `access_token` stored at `pages/login/index.js:70`) and requires real user credentials |

Conclusion: the only way to obtain a token would be real account credentials. Production credentials are explicitly out of scope, so the authenticated arm of the comparison was not executed.

---

## 3. Anonymous baseline (verified)

Six locales/pages were exercised; all returned `HTTP/2 200`.

| Request | Envelope | `data.total_count` | items returned |
|---|---|---|---|
| `lang=fa&page=1` | `{status:true, message:"", data:{total_count, result[]}}` | 281,674 | 10 |
| `lang=en&page=1` | same shape | 8,223 | 10 |
| `lang=ar&page=1` | same shape | 69,308 | 10 |
| `lang=fa&page=1&size=5` | same shape | 281,674 | 5 |
| `lang=fa&page=1&size=25` | same shape | 281,674 | 25 |
| `lang=fa&page=1` (no `size`) | same shape | 281,674 | **10** (matches the page's `/10` pagination) |

`total_count` was stable across repeated calls per locale (fa 281674/281674, en 8223/8223, ar 69308/69308).

**Item key set** — identical for every item in every locale sample (one distinct key set per locale, 100 items inspected):

```
answer_count, categories, content, created_at, highlight, id,
is_user_liked, is_user_saved, lang, other_contents, public_figure,
source, source_link, tags, title, user_id, view_count
```

Notes:
- The payload is **user-dependent by design**: `is_user_liked`, `is_user_saved`, and `user_id` are first-class fields.
- `like_count` is **absent** from list items even though both cards render `data?.like_count` (`components/questionCars.js:164`, `components/home/mobile/questionMCard.js:145`) — pre-existing, unrelated to auth.
- `highlight` was `null` and `other_contents` an array in all sampled locales.
- Anonymous values: `is_user_liked=false`, `is_user_saved=false` for **100/100** sampled items.

---

## 4. Filter parameters (verified functional, anonymously)

Valid ids were resolved first from the page's own lookup endpoints (`pages/questions_filter/index.js:222-230`):

| Lookup | Shape | Size |
|---|---|---|
| `user/source?size=100` | `data` is a **bare array** (not `{result,total_count}`) | 21 |
| `user/public-figure` | `{result[], total_count}` | 25 |
| `user/category/tag?name__icontains=&size=50` | `{result[], ...}` | 50 |

Then `user/question` with each filter:

| Query | `total_count` | Items | Cross-check |
|---|---|---|---|
| `lang=fa&page=1&source_id=2145` | 26,448 | 10 | all 10 items' `source` = «پایگاه اطلاع رسانی حوزه» |
| `lang=fa&page=1&public_figure_id=1` | 6,452 | 10 | all items' `public_figure` = «آیت الله ناصر مکارم شیرازی» |
| `lang=fa&page=1&tags__id=1` | 1,544 | 10 | — |
| `lang=fa&page=1&source_id=99999999` | 0 | 0 | unknown id → `200`, empty `result[]`, no error |

Envelope and key set were identical in all filter cases. Filters are applied server-side and do not change the response contract.

---

## 5. Authentication-related observations

### 5.1 Transport

Header-only Bearer token, assembled in the browser from `localStorage`. The frontend never sends cookies, so:
- a cookie/session-scoped variant of this endpoint cannot be probed from this app;
- SSR must not forward either channel (and cannot, since the token never leaves the browser).

### 5.2 CORS permits the authenticated call

| Probe | Result |
|---|---|
| `GET` with `Origin: http://localhost:3000` | `access-control-allow-origin: *`, `access-control-allow-credentials: true`, `expose-headers: *` |
| `OPTIONS` preflight for `authorization` from `http://localhost:3000` | `200`, `allow-headers: authorization`, `allow-methods` includes `GET` |

So an authenticated browser call is *permitted by the API* — it simply could not be produced here for lack of a token.

### 5.3 Invalid tokens are ignored, not rejected

| Request | Status | Body |
|---|---|---|
| `Authorization: Bearer invalid-parity-probe-token` | **200** | normal envelope, `total_count` 281674, `is_user_liked/saved` all `false`, identical key set |
| `Authorization: Token invalid-parity-probe-token` (malformed scheme) | **200** | anonymous behaviour |
| `user/question?id=282366` with the fake Bearer | **200** | identical envelope to anonymous, `liked/saved` `false` |
| `user/source?size=100`, `user/public-figure`, `user/category/tag?...` with the fake Bearer | 200 | item id lists **identical** to anonymous (21 / 25 / 50) |

This proves the endpoint is *tolerant* of junk auth. It does **not** prove it ignores *valid* auth: the usual implementation pattern — "if the token resolves to a user, annotate `is_user_liked`/`is_user_saved`" — is exactly what the payload's shape suggests, and would leave an invalid-token response indistinguishable from anonymous.

### 5.4 Response headers

Anonymous vs. fake-token headers were identical apart from content-dependent values:

```
content-type: application/json        x-cache: BYPASS
vary: Accept-Encoding                 x-xss-protection: 1; mode=block
accept-ranges: bytes                  x-request-id, x-sid
(no Cache-Control, no ETag, no Vary: Authorization)
```

Two consequences worth recording:
- **No `Vary: Authorization`.** Any *shared* HTML/API caching added later would not be keyed on the user; it must be keyed explicitly and only after parity is settled.
- **No cache directives from the API.** Freshness is currently decided entirely by the SWR options in the page, not by upstream headers.

---

## 6. Verified non-auth finding: the list is non-deterministic per request

This was discovered while checking whether responses were stable enough to diff across auth states. It is the single most consequential finding of 6A.

### 6.1 Evidence

Six identical requests (`lang=fa&page=1`, same `x-sid: 6101`), all `HTTP 200`, all `total_count=281674`:

| Run | First id |
|---|---|
| 1 | 40888 |
| 2 | 207697 |
| 3 | 1690 |
| 4 | 41357 |
| 5 | 190663 |
| 6 | 70966 |

Pairwise comparison of all 15 run pairs: **no two full id-lists matched.**
Two further page-1 pairs (independent of the six above): **0 of 10 ids shared** in each pair, out of 281,674 available.

The same happens with filters — `source_id=2145` twice → 26,448 both times, completely different id lists.
Passing ordering hints does not help: `order_by=id`, `order_by=-id`, `ordering=id`, `ordering=-id`, `sort=id` each still produced two different lists.

### 6.2 Pagination windows are real but sampled

| Page (`lang=fa`, size 10) | Items |
|---|---|
| 1 | 10 |
| 2 | 10 |
| 28,168 (`ceil(281674/10)`) | **4** |
| 28,169 | **0** |
| 99,999 | **0** |

So `LIMIT/OFFSET` is applied to a **freshly randomised ordering on every request**, not to a stable order. The tail arithmetic stays correct, but page 1 of one request and page 2 of another are *independent samples* of the same pool: duplicates across pages are possible and full coverage of the pool is not guaranteed.

### 6.3 Why this matters

- The page's pagination is currently cosmetic: turning to page 2 does not continue the list the user was reading; it reshuffles. This is a pre-existing product/backend defect, **not** introduced by Step 6A and not caused by auth.
- Any SSR seed freezes one arbitrary sample. SSR output is therefore not reproducible, and "SSR content == what the client would fetch" can never hold. SSR QA would have to compare *shape*, not ids.
- It also explains why a naive authenticated-vs-anonymous id diff would have produced a false "different" conclusion had a token been available. Only shape/counts/key-sets/`is_user_*` values would be comparable.

---

## 7. Catalogue of unknowns

| Unknown | Why it is still open | Impact if wrong |
|---|---|---|
| Does a **valid** token change `is_user_liked`/`is_user_saved`? | No credential available | A seeded anonymous page 1 would show `false` for a logged-in user until the key changes |
| Does a valid token change ordering, `total_count`, or item visibility (moderation/blocking)? | No credential available | Could make server content differ from what a logged-in user should see |
| Are permission/personalisation filters applied to search-type params? | None of the page's params appear user-scoped; cannot confirm server-side | Low, but unproven |
| Does `GET user/question` (list form) increment `view_count`? | `?id=` form is confirmed to increment (44→45→46→47 across four calls); list items all report `view_count: 0` across 80 samples, including ids whose detail counter is also 0, so the list field is not the live counter and the increment question stayed inconclusive | Bot/SSR renders could inflate counters, as recorded in Step 4 |
| Session/cookie-scoped behaviour | Frontend never sends cookies | Not applicable to this client, but a real API surface |

---

## 8. Safest SSR / SWR recommendation

### 8.1 Primary recommendation — do **not** implement SSR for `/questions_filter` in Step 6B yet

Two independent blockers, both cheap to clear:

1. **Parity is unverified and the payload is user-dependent by design.** Step 6's own risk note (`docs/SEO-PHASE-4-STEP-6-ASSESSMENT.md:54`) is still live: with `revalidateIfStale: false` (`pages/questions_filter/index.js:243`) a seeded page 1 suppresses the mount fetch, so an authenticated visitor would keep anonymous annotations for that key.
2. **The upstream is non-deterministic (§6).** Server-rendered page 1 is an arbitrary sample; that is not a correctness failure, but it removes the ability to verify SSR output, makes hydration-refetch produce a visible content swap, and makes any cache/revalidation design guesswork.

### 8.2 If the product insists on shipping SSR before parity can be verified

Minimum-safe shape, in priority order:

- **Server fetches anonymously only.** Never read `localStorage`, never forward cookies, never accept a token in props. Seed the *unchanged* envelope under the existing key (`user/question?lang=<locale>&page=1[&filters]`).
- **Seed page 1 only.** Page state is client-only (`useState`, `:165`) and pagination is randomised anyway; seeding deeper pages adds risk for no SEO value.
- **Do not suppress the mount fetch silently.** Because content is randomised, a mount refetch visibly swaps the list; because `is_user_liked`/`is_user_saved` are **not rendered** by either card (`components/questionCars.js`, `components/home/mobile/questionMCard.js` — verified), keeping the seeded sample is visually safe. Whichever way it is decided, make it an explicit prop (Step 4's `hasSsrQuestion` / `questionRevalidateOnMount` pattern), not an implicit consequence of a successful fetch.
- **Failure path returns empty props**, never a fabricated empty list with `total_count: 0`, mirroring the Step 4 `502 → {}` rule. Client SWR must remain able to recover.
- **No shared caching.** No `s-maxage`, no CDN rule, no `Cache-Control` on the HTML, until parity is confirmed *and* the dataset is explicitly declared public *and* the cache key includes locale + every filter. The API sends no `Vary: Authorization` (§5.4), so it offers no protection.
- **Feature-gate it.** An env flag that restores pure client rendering without a code change.
- **Do not forward route `locale` blindly into a server fetch for unsupported locales** — keep Step 6's French rule (empty props, no SSR API call) intact.
- Re-check the list `view_count` increment before shipping (§7); a server render of 10 items is 10 into an unverified counter, on every bot hit.

### 8.3 Beyond SSR — recommend reporting the ordering defect

Random ordering per request is a user-visible pagination bug independent of this SEO phase: "page 2" is not the continuation of page 1. A stable default ordering (e.g. `-created_at, -id`, or any deterministic tiebreak) from the backend would:

- make pagination meaningful;
- make SSR seeding reproducible and verifiable;
- make any future caching sound;
- and remove the only reason 6A could not produce a clean id-level diff.

This is a backend recommendation; nothing was changed here.

---

## 9. Minimal procedure that would close the parity question

Requires a **non-production** account (a throwaway dev user is enough). No code change needed:

1. Point a local checkout at the dev API base and log in through the normal flow; keep the token inside the browser (`localStorage`), never print it.
2. In the page context, issue the same `user/question` URLs twice with `fetch` — once bare, once with `Authorization: Bearer <token>` — for: `lang=fa|en|ar&page=1`, plus one `source_id`, one `public_figure_id`, one `tags__id`.
3. Compare, in this order: HTTP status → envelope keys → `data.total_count` → per-item key set → `is_user_liked`/`is_user_saved`/`user_id` values → item ids (ids only *shape-checked*, given §6).
4. Record at least one question the dev user has liked and one saved, so `true` is observable rather than inferred.
5. Also confirm behaviour after the token is invalidated (expect a silent downgrade to anonymous, per §5.3) — this matters because the frontend's interceptor would otherwise keep sending a dead token.

Any deviation in `total_count`, item key set, or item visibility should be treated as **Verified different** and SSR seeding blocked until resolved.

---

## 10. Reproduction appendix

All probes were read-only `GET`/`OPTIONS` against `https://api.t.parsaqa.com`; artefacts live in a session temp directory outside the repo. Representative commands:

```bash
# baseline + envelope
curl -sS "https://api.t.parsaqa.com/api/user/question?lang=fa&page=1" | jq -c '{status, total:.data.total_count, n:(.data.result|length), keys:(.data.result[0]|keys)}'

# non-determinism: six identical requests, compare id lists
for i in 1 2 3 4 5 6; do curl -sS "https://api.t.parsaqa.com/api/user/question?lang=fa&page=1" | jq -c '[.data.result[].id]'; done

# pagination boundary
curl -sS "https://api.t.parsaqa.com/api/user/question?lang=fa&page=28168" | jq -c '{n:(.data.result|length), total:.data.total_count}'

# invalid-token tolerance (clearly fake value, not a credential)
curl -sS -H "Authorization: Bearer invalid-parity-probe-token" "https://api.t.parsaqa.com/api/user/question?lang=fa&page=1" | jq -c '{status, total:.data.total_count}'

# detail endpoint does increment view_count
for i in 1 2 3; do curl -sS "https://api.t.parsaqa.com/api/user/question?id=282366" | jq -r '.data.result[0].view_count'; done
```

No token, cookie, credential, or personal record was printed, stored, or transmitted at any point. `x-request-id`, `x-sid`, and `date` were redacted when headers were diffed.

---

## 11. Change verification

Step 6A produced **zero repository changes**:

- `git rev-parse --abbrev-ref HEAD` → `develop`; `git log -1` → `59d086a phrase 3` (unchanged).
- `git status --short` shows only the pre-existing Step 1–6 working tree (14 tracked modifications that predate this step + untracked Phase 4 files). No file was edited by 6A; the only new file is this report.
- No server was started or left running; no browser tab was left open.

---

## 12. Bottom line

- **Parity: Not verifiable with available access.** No dev credential exists here, and the payload's `is_user_liked`/`is_user_saved` fields mean an authenticated response is *designed* to be able to differ. Invalid tokens silently degrade to anonymous, which is reassuring for resilience but is not evidence of equivalence.
- **A second, verified blocker: the list endpoint reshuffles on every request**, so pagination does not paginate and SSR output is an arbitrary sample.
- **Recommendation: hold SSR for `/questions_filter`.** Clear the parity check with a dev account (§9) and, ideally, get deterministic ordering from the backend (§8.3) before Step 6B seeds anything. If SSR must ship first, follow §8.2 exactly — anonymous-only, page 1 only, empty props on failure, no shared caching, feature-gated.
- No code was changed and no implementation was started, per Step 6A scope.
