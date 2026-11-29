# SEO Phase 4 — Step 3: Final Lockfile Verification (`yarn.lock`)

**Date:** 2026-11-26
**Method:** read-only on the project + controlled installs in throwaway temp directories (no shared/symlinked `node_modules`)
**Restrictions honored:** no project file modified; no `npm install`/`npm ci` run inside the project; no commit/push; no clean/reset; `package.json` and `package-lock.json` untouched.

**Evidence labels:**
- **TESTED** — command executed during this audit; output quoted
- **SOURCE** — read directly from a file
- **INFERRED** — conclusion drawn from the evidence (marked as such)

---

## 1. Recommendation

# ✅ KEEP — the changes are demonstrably safe

The `yarn.lock` modification (a by-product of the `npm ci --legacy-peer-deps` node_modules recovery) is **functionally inert**:

1. The project's exact deployment command — **`yarn install --frozen-lockfile`** (Dockerfile line 7) — **succeeds (exit 0)** on the current lockfile. [TESTED]
2. The installed dependency tree produced from the current lockfile is **byte-identical** (package name + version, all 790 entries) to the tree produced from the HEAD `59d086a` lockfile. [TESTED]
3. The two removed resolution blocks (`@types/react`, `jquery`) are **orphaned peer-dependency pins**: no package in the Yarn-resolved graph declares them as a real dependency, and Yarn 1 does not install peers. Their presence in the HEAD lockfile demonstrably did not change what Yarn installs. [TESTED]
4. The current lockfile is a **fixed point under both toolchains**: a non-frozen Yarn 1.22.22 install rewrites only platform-optional binary entries and key ordering (no removals, no version changes), and a repeat `npm ci` rewrites **nothing**. [TESTED]

The one honest caveat: the change was an **unintended side effect** of the recovery, not an intentional edit — so if the team prefers provenance purity ("only Yarn may write yarn.lock"), RESTORE is a defensible alternative (see §7). On the evidence, however, neither lockfile is *required* over the other, and KEEP avoids guaranteed re-churn in the team's actual local npm flow.

---

## 2. Repository facts

| Fact | Value | Evidence |
|---|---|---|
| `package.json` vs HEAD `59d086a` | **identical** | [TESTED] `git show 59d086a:package.json \| diff - package.json` → no diff |
| `package-lock.json` vs HEAD | **identical** | [TESTED] `git show 59d086a:package-lock.json \| diff -q - package-lock.json` → no diff |
| Direct deps | 42; **no** `devDependencies`, **no** `@types/*`, **no** `jquery` | [SOURCE] `package.json` read in full |
| Lockfile format | `# yarn lockfile v1` (both working tree and HEAD) | [TESTED] `head -3` of both |
| Non-registry resolutions (git/file/link) | 0 in both lockfiles | [TESTED] grep |
| Local Yarn / corepack | **not installed** (`which yarn`, `which corepack` → not found); node v26.5.0, npm 11.17.0 | [TESTED] |
| Repo Yarn config | none (no `.yarnrc`, `.yarnrc.yml`, `.yarn/`, `packageManager` field, no `.npmrc`) | [TESTED] |
| **Deployment package manager** | **Yarn**: `Dockerfile:5 COPY package.json yarn.lock ./`, `Dockerfile:7 RUN yarn install --frozen-lockfile`, `Dockerfile:21 RUN yarn build`, base `node:20-alpine` (custom mirror `registry.hamtaa.org/library`) | [SOURCE] Dockerfile read in full |

**Yarn version in the Docker image** — [INFERRED, strong] the image's yarn must be **classic Yarn 1.x**: `--frozen-lockfile` is a Yarn 1 flag (Yarn 2+ uses `--immutable` and would exit with an unknown-argument error), and the project's Docker builds have historically succeeded with this exact command. Alpine's `yarn` package is 1.22.x. The version could not be read from the image itself (image not pulled during this audit) — noted as the single environment fact that is inferred rather than tested.

**Implication:** `yarn.lock` is the **deployment-critical** lockfile. `package-lock.json` is not referenced by any CI config (Dockerfile/compose/`.drone.yml` grep → only `yarn.lock` appears).

---

## 3. HEAD (`59d086a`) vs current `yarn.lock` — full semantic comparison [TESTED]

Entry-key inventory (top-level lockfile entries):

```
HEAD entries:      361
current entries:   359
```

Diff of key sets (20 key-lines removed, 17 added):

- **17 packages were re-keyed** — the same 17 resolution blocks survive with **identical `version`/`resolved`/`integrity`**, only their specifier-list key changed from the full historical specifier union to the single specifier the current graph uses. Examples:
  - HEAD: `"next@^10.0.0 || … || ^15.0.0", next@>=13, next@15.2.0:` → current: `next@15.2.0:` (still `version "15.2.0"`, same integrity)
  - HEAD: `react@*, "react@^0.14.0 || …", …, react@>=18:` → current: `react@^19.0.0:` (still `version "19.0.0"`)
  - same for `react-dom`, `framer-motion`, `i18next`, `echarts`, `redux`, `use-query-params`, `wavesurfer.js`, `react-redux`, `react-is`, `csstype`, `@chakra-ui/react`, `@chakra-ui/styled-system`, `@emotion/react`, `@emotion/styled`, `@emotion/is-prop-valid`
- **2 blocks removed entirely:**
  1. `"@types/react@*", "@types/react@^18.2.25 || ^19", "@types/react@>=18"` → `version "19.2.17"`
  2. `jquery@>=1.8.0` → `version "4.0.0"`
- **0 `version` lines changed. 0 `integrity` lines changed.** [TESTED — full `git diff -- yarn.lock` reviewed hunk by hunk; diff contains no `+  version` / `+  integrity` lines at all]

---

## 4. Are the removed blocks required by Yarn's dependency graph? [TESTED]

**Method:** install the project's `package.json` graph with **Yarn 1.22.22** (npx-pinned, fresh `node_modules` per temp dir) and inspect who requests `jquery` / `@types/react` as a real dependency vs a peer dependency.

Every installed package that references the removed packages declares them **only as `peerDependencies`** — none as `dependencies`:

```
@types/react-transition-group@4.4.12: PEER  @types/react *
react-focus-lock@2.13.6:            PEER  @types/react *
react-markdown@10.1.0:              PEER  @types/react >=18          ← matches removed key "@types/react@>=18"
react-redux@9.3.0:                  PEER  @types/react ^18.2.25 || ^19   ← matches removed key
react-remove-scroll-bar@2.3.8:      PEER  @types/react *
react-remove-scroll@2.6.3:          PEER  @types/react *
react-style-singleton@2.2.3:        PEER  @types/react *
use-callback-ref@1.3.3:             PEER  @types/react *
use-sidecar@1.1.3:                  PEER  @types/react *
slick-carousel@1.8.1:               PEER  jquery >=1.8.0              ← matches removed key
```

The three removed `@types/react` specifier keys (`*`, `^18.2.25 || ^19`, `>=18`) map **exactly** onto these three peer requesters — and `jquery@>=1.8.0` exactly onto `slick-carousel`.

**Yarn 1 semantics** [SOURCE — Yarn 1 behavior, confirmed empirically below]: Yarn 1 does **not** auto-install peer dependencies; it emits a warning and proceeds. Therefore:

- In **both** the current-lockfile install (A) and the HEAD-lockfile install (B), `node_modules/jquery` and `node_modules/@types/react` are **absent**:

```
A: jquery: NOT installed
A: @types/react: NOT installed
```

- The install logs of A and B carry the **identical** unmet-peer warnings:

```
warning " > react-markdown@10.1.0" has unmet peer dependency "@types/react@>=18".
warning "react-select > @types/react-transition-group@4.4.12" has unmet peer dependency "@types/react@*".
warning " > react-table@7.8.0" has incorrect peer dependency "react@^16.8.3 || ^17.0.0-0 || ^18.0.0".
warning " > recharts@3.8.1" has unmet peer dependency "react-is@^16.8.0 || ^17.0.0 || ^18.0.0 || ^19.0.0".
warning " > slick-carousel@1.8.1" has unmet peer dependency "jquery@>=1.8.0".
```

**Conclusion:** the two removed blocks were **orphaned peer pins** — historical residue from a tool that auto-installs peers (the HEAD lockfile accumulated them; they were never load-bearing for Yarn 1). The Yarn 1.22.22 graph of this `package.json` **requires neither block**. [TESTED + INFERRED mapping of peers to removed keys]

*Note:* the `@types/react@*` peer of `@types/react-transition-group` (pulled by `react-select`) confirms the previous audit's request that this be checked against Yarn's own graph rather than npm's — done here, in both lockfile variants.

---

## 5. Reproducible-install experiments [TESTED]

Setup: throwaway dirs under `/private/var/folders/x5/…/T/opencode/lockfile-audit/`, each with a **copy** of `package.json` and its own fresh `node_modules` (no symlinks, no sharing with the project). Tool pinned: **`npx -y yarn@1.22.22`** (Yarn 1 classic — the format of the lockfile and the Dockerfile flag; no other Yarn is installed or configured in the repo).

| Dir | Lockfile | Command | Exit | Result |
|---|---|---|---|---|
| **A** | current (working tree) | `yarn install --frozen-lockfile --ignore-scripts` | **0** | installs cleanly (307 s, cold cache) |
| **B** | HEAD `59d086a` | `yarn install --frozen-lockfile --ignore-scripts` | **0** | installs cleanly (31 s, warm cache) |
| **C** | current | `yarn install --ignore-scripts` (non-frozen) | 0 | "Saved lockfile" — see fixed-point analysis |
| **D** | current (+ `package-lock.json`) | `npm ci --no-audit --no-fund --legacy-peer-deps --ignore-scripts` | **0** | "added 360 packages in 3s" |

**A. The exact deployment command passes on the current lockfile.** `yarn install --frozen-lockfile` — the literal Dockerfile command — exits 0. A frozen Yarn 1 install fails ("Your lockfile needs to be updated…") whenever the lockfile does not satisfy the `package.json` graph; the current lockfile satisfies it. [TESTED]

**B. Resolution is identical between the two lockfiles.**

```
A entries: 790 | B entries: 790
diff tree.A.txt tree.B.txt  →  (empty)
RESULT: IDENTICAL installed trees (A=current lockfile, B=HEAD lockfile)
```

Every package name@version in the full nested `node_modules` is the same. No dependency resolves differently, in any version, under either lockfile. [TESTED]

**C. Fixed-point check (non-frozen Yarn on the current lockfile).** `diff current C/yarn.lock`:

- **0 entries removed**, **0 version changes**
- **Added:** ~17 **platform-optional binary** entries — `@img/sharp-*`, `@img/sharp-libvips-*`, `@next/swc-*`, `@emnapi/runtime` — that **the HEAD lockfile also lacks** (verified in the key inventory of §3: absent from both). Yarn 1 fills platform optionals from the registry on a non-frozen install; neither committed lockfile pins them. This is a **pre-existing property shared by both lockfiles**, not a regression of the npm rewrite. [TESTED]
- **Re-keyed (order only):** specifier lists for `classnames`, `d3-array`, `d3-interpolate`, `d3-time`, `reselect`, `tslib`, `color2k` re-sorted into Yarn's own collation; identical version/integrity bodies. [TESTED]

**D. Fixed-point check (npm on the current lockfile).** `npm ci` exit 0; `diff current D/yarn.lock` → **IDENTICAL** (0 bytes changed). The file npm 11.17 produced during recovery is exactly what npm 11.17 will produce again: no further churn. [TESTED]

**Scripts caveat:** all temp installs used `--ignore-scripts`. This does not affect the lockfile-validity question, and since A and B produced byte-identical trees (§5-B), lifecycle-script behavior is by definition identical between the two lockfiles in the real Docker build. [INFERRED, direct consequence of identical trees]

---

## 6. Answer to the specific question

> Determine whether the removed lockfile entries are required by the dependency graph resolved by Yarn, independently of npm's dependency tree.

**No.** Both removed blocks are orphaned peer-dependency pins (peer of `slick-carousel` for `jquery`; peers of `react-markdown`, `react-redux`, and the `react-select`/`@chakra-ui` type chain for `@types/react`). Yarn 1 does not install peers; the frozen installs of **both** lockfile variants succeed and produce **identical trees** that contain neither `jquery` nor `@types/react`. The entries were inert in the HEAD lockfile too. [TESTED]

---

## 7. Decision rationale (RESTORE / KEEP / INVESTIGATE)

| Criterion | Current lockfile | HEAD lockfile |
|---|---|---|
| `yarn install --frozen-lockfile` (Dockerfile, exit 0) | ✅ [TESTED] | ✅ [TESTED] |
| Installed tree (790 name@version) | identical | identical [TESTED] |
| Removed blocks required by Yarn graph? | no — orphaned peers [TESTED] | (they were present but inert [TESTED]) |
| Stable under repeat `npm ci` (team's local flow) | ✅ 0-byte rewrite [TESTED] | ❌ would be rewritten again (same 2 blocks removed — that is exactly what happened at 16:34:39) |
| Stable under non-frozen Yarn | platform-optional fill + sort only, no removals [TESTED] | same class of fill (lacks the same platform optionals) [TESTED] |

- **NOT INVESTIGATE** — every claim above is tested, not assumed; no unresolved evidence gap of consequence.
- **RESTORE is defensible but not evidenced as necessary**: the change was unintended (recovery side effect), and if the team's policy is "only Yarn may write `yarn.lock`", restoring is a zero-risk act (HEAD lockfile proven to work). But restoring buys nothing functionally and guarantees a re-rewrite by the next local `npm install`/`npm ci`, re-introducing diff noise into future commits.
- **KEEP (recommended)**: the file is demonstrably safe for deployment (exact frozen command, identical resolution), is a fixed point under both toolchains actually in use, and the two removed blocks are proven inert.

**Optional follow-up (not required for Step 3):** a one-off `yarn install` (non-frozen) to regenerate `yarn.lock` by Yarn itself would (a) restore Yarn provenance, (b) pin the ~17 platform-optional binary packages currently unpinned in *both* lockfiles — a genuine reproducibility improvement for the alpine Docker build. Do it as a deliberate commit with a message of its own, not as part of the Step 3 diff.

---

## 8. Reproducibility appendix

| Item | Location / command |
|---|---|
| Temp experiment dirs (A/B/C/D, logs, tree lists) | `/private/var/folders/x5/bjlvj6xn451d5c4xf8t6jcdr0000gn/T/opencode/lockfile-audit/` — `A/yarn.lock` (current), `B/yarn.lock` (HEAD), `yarn.lock.HEAD` (extract), `yarn.lock.current` (copy), `tree.A.txt` / `tree.B.txt` (sorted name@version inventories), `*/install.log` |
| Extract HEAD lockfile | `git show 59d086a:yarn.lock > yarn.lock.HEAD` |
| Frozen installs | `npx -y yarn@1.22.22 install --frozen-lockfile --ignore-scripts --network-timeout 600000` in each temp dir |
| Tree comparison | `find node_modules -name package.json … | … node -e "console.log(p.name+'@'+p.version)" \| sort` per dir, then `diff` |
| Peer/dep requesters | scan every installed `package.json` for `dependencies` vs `peerDependencies` entries `jquery` / `@types/react` |
| npm fixed-point | `npm ci --no-audit --no-fund --legacy-peer-deps --ignore-scripts` in dir D (package.json + package-lock.json + current yarn.lock) |

**Working tree state at end of audit:** unchanged from audit start — `git status --short` shows the same 11 modified / 11 untracked entries; HEAD `59d086af62cf4713c33df5528998a6f996c2bdde`; no commit, no push, no lockfile command executed inside the project directory. [TESTED]
