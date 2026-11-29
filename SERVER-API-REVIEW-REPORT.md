# `serverApi.cjs` — Review & Safe Fix Report

**File reviewed:** `components/lib/serverApi.cjs`
**Framework:** Next.js 15.2.0 · Pages Router · Node v26.5.0
**Branch:** `develop` (no commits, no pushes — working tree left uncommitted)

---

## 1. Files Inspected

| File | Why |
|------|-----|
| `components/lib/serverApi.cjs` | The helper under review (84 lines). |
| `tests/ssr-foundation.test.cjs` | The only current consumer; holds the existing unit tests for the helper. |
| `components/lib/api.js` | The client Axios fetcher — to compare `/api/` prefix handling and confirm the server helper is intentionally independent of it (no `localStorage` interceptor). |
| `components/seo/sitemap.js` | The project's proven server-side fetch pattern — to compare base-URL handling and confirm consistency. |

**Usage audit:** `grep` for `serverApi` / `fetchPublicApi` across all JS/JSX/CJS/MJS sources returned **only** `serverApi.cjs` itself and `tests/ssr-foundation.test.cjs`. **No production page or component imports it yet** — it is foundation-only, so a change here cannot alter any page behavior or API contract.

---

## 2. Issues Found

**One genuine bug, plus one non-issue confirmed safe.**

### 2.1 Bug — GET could be overridden by caller options (Instruction 4) ❗

The `fetch` call was:

```js
response = await fetch(buildUrl(pathname, params), {
  method: "GET",
  ...rest,                 // ← rest = everything the caller passed except params/timeoutMs/headers
  headers: { ... },
  signal: controller.signal,
});
```

`method: "GET"` was listed **before** `...rest`. Because `rest` holds every caller option that wasn't explicitly destructured (`params`, `timeoutMs`, `headers`), a caller passing `{ method: "POST" }` put `method: "POST"` into `rest`, and the spread **overrode** `"GET"` → `"POST"`.

**Reproduced before fixing** (stubbed `global.fetch` to capture options, then `fetchPublicApi("user/x", { method: "POST", body: "x" })`):

```
REPRO method seen by fetch: POST     ← GET enforcement was broken
```

This directly violated the requirement that the helper "must enforce GET" and "a caller cannot override GET with POST."

### 2.2 Non-issues verified correct (no change)

- **2. Base URL / `/api/` prefix / slashes** ✅ — `normalizeBaseUrl()` does `base.replace(/\/+$/, "") + "/api/"`: handles base with zero/one/many trailing slashes, appends `/api/` exactly once (no double slash), and `buildUrl` strips leading `/` from the endpoint. More robust than the client `api.js`, which does a naive `+ '/api/'` with no trailing-slash normalization.
- **3. Query params + `null`/`undefined`** ✅ — `url.searchParams.set(key, String(value))` encodes correctly; `null`/`undefined` values are skipped.
- **5. Timeout / `AbortController` / cleanup** ✅ — `setTimeout(() => controller.abort(), timeoutMs)` is cleared in `finally`; verified on Node v26 that an aborted fetch throws a `DOMException` with `name === "AbortError"`, so the `error.name === "AbortError"` branch is correct for this runtime.
- **6. No browser auth/cookies** ✅ — no `credentials`, no `Authorization`/`Cookie` header is ever set, and server-side Node has no browser cookie jar, so nothing is forwarded.
- **7. Node / Next compat** ✅ — native `fetch` and `AbortController` are globals on Node v26.5.0; no browser-only APIs are used.

---

## 3. Exact Changes Made

### `components/lib/serverApi.cjs` — one change (a single line moved)

Moved `method: "GET"` to **after** `...rest` so the spread can never override it:

```js
// BEFORE
response = await fetch(buildUrl(pathname, params), {
  method: "GET",
  ...rest,
  headers: { accept: "application/json", ...headers },
  signal: controller.signal,
});

// AFTER
// `method: "GET"` is placed AFTER `...rest` so a caller-supplied `method`
// (or any other option leaking through the spread) can never override it.
// This helper is a GET-only public API client.
response = await fetch(buildUrl(pathname, params), {
  ...rest,
  method: "GET",
  headers: { accept: "application/json", ...headers },
  signal: controller.signal,
});
```

**Reason:** this is the minimal change that makes GET *unconditionally* enforced. `headers` and `signal` were already placed after `...rest` (so they were already safe); only `method` was exposed. No other line was touched — no rewrite, no unrelated refactoring, no change to endpoint names, response shape, timeouts, or error messages.

> Note: a caller-supplied `body` still technically appears in the options object, but per the fetch spec a `body` on a `GET` is ignored by the implementation — the method is what matters, and it is now enforced. No change was needed for that.

### `tests/ssr-foundation.test.cjs` — two focused tests added

1. **"server API helper always issues GET — caller options cannot override the method"** — calls `fetchPublicApi` with `{ method: "POST", body: ... }`, asserts `fetch` received `method === "GET"` and no `Authorization`/`Cookie` header. This test **failed before the fix** (`actual: 'POST', expected: 'GET'`) and **passes after**.
2. **"server API helper builds correct URLs across base/endpoint/param shapes"** — a table of representative combos (base with/without/multiple trailing slashes, endpoint with/without leading slash, `null`/`undefined` params dropped, special chars encoded) asserting the exact URL string. **Passed both before and after** (confirming URL logic was already correct).

Both tests live in the existing test file (not a page/component), within scope.

---

## 4. Tests & Commands Executed

### 4.1 Reproduce the bug (pre-fix)
```
$ node -e '... fetchPublicApi("user/x", { method: "POST" }) ...'
REPRO method seen by fetch: POST        ← confirms GET was overridable
```

### 4.2 Abort-error behavior on this Node (pre-fix)
```
$ node -e '... abort a pending fetch ...'
caught name: AbortError
caught ctor: DOMException
is AbortError (name check): true         ← existing error.name check is correct
```

### 4.3 Full test suite — before fix (expecting 1 failure)
```
node --test tests/ssr-foundation.test.cjs
✔ loads each supported locale's translation bundle including sparse French
✔ isolates initialized i18next instances without replacing the react-i18next default
✔ server API helper sends public GET with timeout and parses JSON
✖ server API helper always issues GET — caller options cannot override the method
    AssertionError: actual: 'POST', expected: 'GET'
✔ server API helper builds correct URLs across base/endpoint/param shapes
✔ server API helper rejects non-2xx and malformed JSON responses
ℹ tests 6 · pass 5 · fail 1
```

### 4.4 Full test suite — after fix
```
node --test tests/ssr-foundation.test.cjs
✔ loads each supported locale's translation bundle including sparse French
✔ isolates initialized i18next instances without replacing the react-i18next default
✔ server API helper sends public GET with timeout and parses JSON
✔ server API helper always issues GET — caller options cannot override the method
✔ server API helper builds correct URLs across base/endpoint/param shapes
✔ server API helper rejects non-2xx and malformed JSON responses
ℹ tests 6 · pass 6 · fail 0
```

### 4.5 Manual verification — after fix
```
$ node -e '... fetchPublicApi("user/x", { method: "POST", body: "x" }) ...'
1) method seen: GET | has body leaked: true     ← GET enforced; body ignored per spec

$ node -e '... fetchPublicApi("user/x", { timeoutMs: 300 }) against hanging server ...'
timed out in 306ms -> Request to "user/x" timed out after 300ms   ← timeout path works
```

### 4.6 Production build
```
$ npm run build
✔ Build succeeded (all routes prerendered; /aboutus SSG; shared first-load JS 256 kB)
```

**Result: all 6 tests pass, GET is enforced, timeout works, build is green.**

---

## 5. Remaining Risks / Unverified Assumptions

1. **`body` still appears in the options object** (harmless). Per the fetch spec, a `body` on a `GET` request is ignored by the implementation, so it cannot change the request. I chose *not* to strip it to keep the change minimal, but if the team wants a hard guarantee, explicitly destructuring `method`/`body`/`signal` out of `rest` would be the belt-and-suspenders version. Not required for correctness.
2. **Other `rest`-leaked options** (e.g. `credentials`, `redirect`, `referrer`) could still be passed through by a caller. For a server-side public GET on Node (no cookie jar), `credentials`/`cookie` leakage is inert. This is out of scope for the stated requirement (enforce GET) and left untouched to avoid unrelated refactoring.
3. **Live backend integration not exercised.** The helper has no page consumer yet, so it was verified with stubbed `fetch` and a local hanging HTTP server (timeout path), not against the real `NEXT_PUBLIC_API_BASE_URL` backend. The first page that uses `fetchPublicApi` in a real `getStaticProps` will be the integration test.
4. **`.cjs` extension.** The helper uses CommonJS `require`/`module.exports`. This matches the sibling `ssrTranslations.cjs` and `localeI18n.cjs` and is consumed only in server/build contexts (never bundled into the client), so the extension is consistent with the existing pattern and does not affect the build.

---

## Confirmation

- **One genuine bug found and fixed** (GET overridable via `...rest`), with a failing-then-passing test proving it.
- **All other reviewed behaviors verified correct** (base URL/prefix/slashes, query encoding, `null`/`undefined`, timeout/`AbortController`/cleanup, no auth/cookie forwarding, Node/Next compatibility).
- **No page, component, env var, or unrelated file was modified.** Only `components/lib/serverApi.cjs` (1-line move) and `tests/ssr-foundation.test.cjs` (2 focused tests) changed.
- **Working tree left uncommitted** on `develop`, existing user changes preserved.
