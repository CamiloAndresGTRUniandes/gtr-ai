# WP-01 — Platform checkpoint

**Status: PARTIAL.** Script-disabled npm installation and frozen replay, strict TypeScript, compiled execution, package imports, and `node:sqlite` + sqlite-vec loading passed on native WSL2/ext4. The pinned `better-sqlite3` native constructor failed because its addon was not installed. No default native install hook was executed. This is the mandatory Apply stop, not approval to run WP-02, WP-03, WP-04, WP-06, or Verify.

**Evidence:** [`evidence/unblock/wsl2/20261126T170622Z-wp01-e85b32ac/`](../../../evidence/unblock/wsl2/20261126T170622Z-wp01-e85b32ac/MANIFEST.md). The lab source was `e85b32ac3a6e332539db5a322c74aed98221c665`, based on approved `main` `2c7f74c1453474fde276581c656c17f5d8aa8197`. The platform files were clean at runtime start; the ODD tracking file alone had local modifications. Tests ran in disposable ext4 copies; no provider credentials or real model calls were used. Repository location is masked as `$HOME/gtr-ai` in the retained evidence.

## Platform and resolved pins

WSL2 Ubuntu 24.04.5 LTS, kernel `6.6.114.1-microsoft-standard-WSL2`, Linux x64, ext4, Node `24.22.3` (ABI 137), npm `11.19.1`, Python `3.12.3`, GCC/G++ `13.3.0`. Native Windows, Linux outside WSL2, macOS and mounted-volume comparisons were not run. This checkpoint does not close SPK-001.

| Package | Exact resolved version |
|---|---|
| `@earendil-works/pi-coding-agent` | `1.6.1` |
| `@langchain/core`, `@langchain/langgraph` | `1.5.1`, `1.7.5` |
| `@langchain/langgraph-checkpoint-sqlite` | `1.1.1` |
| `better-sqlite3`, `sqlite-vec`, `zod` | `12.11.1`, `0.1.9`, `4.6.7` |
| `@types/node`, `typescript`, `pnpm` | `24.19.4`, `7.0.2`, `12.23.0` |

The lock binds 224 exact package entries (including other platforms' optional packages); the install reported 186 packages added on WSL2. Both lock copies were byte-identical to SHA-256 `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455` after installation. The lock and installed tree each contained **one** `better-sqlite3@12.11.1` package, with no override. That shows resolution deduplication, not a working shared native binding.

## Acceptance results

| Check | Result | Observations |
|---|---|---|
| Locked archive identities, SHA-512, license inventory | **PASS** | 224/224 verified against the lock from the public npm registry, with license declarations/file names and engine metadata. Initial review **failed** on three valid `@types` archive layouts; the corrected metadata reader revisited only those three. No install preceded the review. Not publisher-signature verification or a legal compatibility finding. |
| Clean install and frozen reinstall | **PASS with scripts disabled** | `npm install --ignore-scripts` exit 0 (13.16 s); independent copy `npm ci --offline --ignore-scripts` exit 0 (11.07 s); neither changed the lock. Full native build **BLOCKED** separately. |
| Dependency tree and CycloneDX SBOM | **PASS** | `npm ls --all --json` exit 0 and installed-tree SBOM v1.5 has 185 components. The lock, installed tree and SBOM cover different populations; preserve their counts separately. |
| Strict TypeScript and emitted JavaScript | **PASS** | `typecheck`, `build`, npm smoke and direct execution all exit 0; direct stdout matches the synthetic JSON exactly and stderr is empty. Four contract tests passed. This does not type-check every future integration. |
| Required ESM entry points | **PASS** | Seven imports exited 0: Zod, Pi SDK, LangChain core, LangGraph, saver, `better-sqlite3`, and sqlite-vec. Runs used a no-network namespace and isolated environment. Pi import only; no SDK session or model transport was invoked. |
| Native dependency loading | **PARTIAL** | Built-in SQLite `3.54.1` loaded sqlite-vec `v0.1.9`. `new Database(':memory:')` in `better-sqlite3` exited 1: `Could not locate the bindings file`. The JavaScript import success did not load the addon. |
| pnpm local workspace | **PASS after isolating CLI bootstrap** | The original offline install exited 1 (`ERR_PNPM_BAD_CONFIG_DEP`). With `--pm-on-fail=ignore` and a separate exact `12.23.0` stdout/exit assertion, clean and frozen offline installs passed, the lock was byte-identical, and the consumer printed `workspace: synthetic` exactly with empty stderr. Automatic offline CLI bootstrap remains **NOT VERIFIED**. |
| Known advisories and install scripts | **PASS (snapshot and review)** | npm audit exit 0, zero advisories reported at this observation; not proof of absence of vulnerabilities. npm warned that `prebuild-install@7.1.3` is unmaintained and `node-domexception@1.0.0` is deprecated. All hooks remained disabled. |
| Native OS matrix and independent SDD Verify | **NOT RUN** | Not part of this approved local checkpoint. Independent read-only T2 source check passed 4/4 and found no material defect; it was not the independent Verify phase. Native RDD review of the high-risk source candidate did not run: the facade rejected pre-start input parameters (no review result). |

The original installation and runtime collector exit was **1**, preserving the `better-sqlite3` and first pnpm workspace failures. In [pnpm v12.23.0](https://github.com/pnpm/pnpm/blob/v12.23.0/pnpm11/engine/pm/commands/src/pinDecision.ts), the CLI can record its own integrity even when the running version matches the workspace pin. The controlled follow-up intentionally excluded that bootstrap/registration behavior, leaving exact-version assertion, `workspace:*` linking, engine checks, network isolation and disabled hooks in place. Do not read partial passes as an overall green WP-01 result.

## Installation policy and proposed remediation

`better-sqlite3@12.11.1` declares `prebuild-install || node-gyp rebuild --release`; the tarball had no `.node` addon. `prebuild-install@7.1.3` defaults to release assets on GitHub, outside the approved npm registry. Do not enable that path. `pnpm` and `protobufjs` also declare install lifecycle hooks; none ran. A locally installed pnpm CLI was available despite no globally installed pnpm.

Recommended next permission: install **only** GNU Make `4.3-4.1build2` and allow one build of the pinned addon from the npm-verified source using the existing Node 24.22.3 headers, GCC/G++ and Python, with the build itself inside a network-isolated disposable directory. The observed APT simulation proposed one new package, no upgrades and no removals:

```sh
sudo apt-get install --no-install-recommends make=4.3-4.1build2
```

Not executed. The proposed **separate** offline build command, from the disposable `node_modules/better-sqlite3` working directory, is bounded to 180 seconds and bypasses (does not execute) the external download branch:

```sh
unshare -Urn -- timeout --kill-after=5s 180s env -i HOME="$TEMP_HOME" PATH=/usr/bin:/bin LANG=C.UTF-8 \
  node /usr/lib/node_modules/npm/node_modules/node-gyp/bin/node-gyp.js rebuild --release --nodedir=/usr --python=/usr/bin/python3 --jobs=2
```

npm-bundled `node-gyp` `12.4.0` and local header/config files were present and agree with Node `24.22.3`, ABI 137. The command does not guarantee that no other build prerequisite will be discovered. Estimate for this one offline compile: 1–3 minutes, two build jobs, and tens to hundreds of MiB in the disposable fixture; not measured. No apt operation, native build, fallback download, or change in ADR status has been performed. Keep the shared binding decision open.

## Measured resources and handoff

The first runtime collector recorded a **28.26 s** sum of command durations, approximately **643 MiB** peak child RSS (658,140 KiB), and **802 MB** (801,817,269 apparent bytes) of disposable state at the end. Lock resolution took 6.67 s; the initial registry inspection and the three-archive correction took 24.36 s and 0.36 s respectively. The registry review verified 661,309,219 compressed archive bytes across all locked packages, including multi-platform optional packages; that is not total network traffic. The separate four-command pnpm follow-up took 0.25 s in total. No hosted CI usage or inference calls were recorded.

The retained checksums were validated. The broad Git whitespace check reported terminal blank lines in the observed `build.stdout.log`, `typecheck.stdout.log`, and `pnpm-install.stderr.log`; those raw stream bytes were retained intentionally. The authored report, manifest, and collector paths passed their own whitespace check.

Stop here for human review. The recommended next step is the scoped Make/offline build decision and a refreshed WP-01 native result. Advancing to the remaining work packages requires explicit checkpoint approval; nothing in this report authorizes that transition. Preserve the already-approved Research dossier and all historical evidence.
