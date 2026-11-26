# WP-03 initial corrected vector reproduction (T12)

Experimental Apply source and public CLI tests only. Not production, independent
Verify, an ADR selection, or closure of SPK-007. Synthetic input only; zero inference
calls, downloads, installs, rebuilds, or provider configuration. No npm command needed.

## Canonical bounded local rerun

From the repository root on WSL2 Linux x64 with Node **24.22.3**:

```sh
env -i PATH=/usr/bin:/bin unshare -Urn /usr/bin/node spikes/core-runtime-validation/platform/experiments/wp03-vector/run.mjs
```

No arguments are accepted. User/network namespaces must be available; failure is
not permission to run with host networking. The runner rejects ambient environment
variables, checks native ext4 scratch, and uses a fresh `/tmp/gtr-crv-wp03-vector-*`
root. It copies only this unit's four source/help files, links read-only dependency
resolution to the existing `/tmp/gtr-crv-wp01.aATgmHbk/frozen/node_modules`, and
never installs, builds, or edits that fixture. The linkage is not a filesystem
security sandbox; no tested component is adversarial. No ambient HOME is inherited.

The repository and fixture lock must both match SHA-256
`784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`.
The runner asserts actual installed package versions and uses the locked existing
native addon. It requires `better-sqlite3` **12.11.1**, `sqlite-vec` **0.1.9** and
Node's actual `node:sqlite`; each probe reports the SQLite engine, binding and loaded
extension versions. This is a changed experimental binding pin versus the historical
**13.2.0** reported in `docs/spikes/SPK-007.md`, not a reproduction of that exact
historical dependency configuration. Historical source/evidence remains unchanged.

## Public contract

The copied `probe.mjs <better-sqlite3|node:sqlite>` CLI emits one JSON line, exits 0,
and has empty stderr on success (the test invocation explicitly suppresses Node's
experimental-feature warning). Unsupported backends fail; assertions/errors are
not caught as successes. Both engines use the identical in-memory workload:

- FTS5 over three synthetic strings; `amber` returns row 1, `missingtoken` no rows.
- Three 3D vectors at stable `BigInt` rowids 1, 2, 3; query `[0.9,0.1,0]` returns
  rowids `[1,2]`, L2 distances approximately `[sqrt(0.02),sqrt(1.62)]` (1e-6 tolerance).
- Direct vec0 insert attempts with rowids `not-an-integer` and `1.5` must throw an
  integer-related error, leave count/rowids unchanged, and preserve nearest results.
  These exercise the actual extension rejection, not an application guard.

Three public-contract tests assert exit/stdout/stderr and results, and compare both
engines. Raw backend JSON and actual rejection messages appear in TAP stdout.
The test supervisor is bounded at 30 seconds; each CLI process at 10 seconds.

## Evidence and limitations

The runner prints its unique retained output path and writes `stdout.txt`,
`stderr.txt`, and `run.json` (revision/dirty status, source digests, frozen lock
identity, environment, exact child command, isolated environment, timestamps,
elapsed duration, exit, signal and timeout). Nonzero tests mean nonzero runner exit.
These private run roots intentionally remain for parent inspection/retention;
no shared evidence/output directory is written. Parent owns exact-revision evidence
retention, canonical manifests and all commits. Source digests distinguish dirty
experimental runs from the recorded base revision.

S3: ext4 WSL2 and environment capture. S4: no new dependency lifecycle or provider
access. S10: initial FTS5, extension loading, integer insertion/rejection and nearest
neighbors with both bindings only. S13: frozen lock and raw local execution metadata.
No disk persistence, saver compatibility, migration, isolation design, concurrency,
recovery, backup, performance benchmark, native OS matrix or independent Verify is
claimed; remaining S10/S13 work belongs to subsequent parent-owned units.
