# T13 — maintained SQLite saver compatibility (Apply only)

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Standalone command from the repository root:

```sh
bash spikes/core-runtime-validation/platform/experiments/wp03-saver/run.sh \
  --fixture /absolute/offline-fixture --scratch-parent /absolute/ext4-scratch \
  --platform-profile wsl2
```

Requires an existing verified offline fixture, Node 24.22.3, Linux x64/ext4, `unshare -Urn`, GNU timeout and time. All three options are required; use `wsl2` on a Microsoft WSL2 kernel or `linux` on native Linux. The fixture must be account-owned, not group/world-writable, and match the current platform manifest and pinned lock. Both its canonical `node_modules` target and the scratch dependency symlink must resolve inside the fixture. Metadata records profile, full fixture digest and toolchain paths/versions/SHA-256 identities; the runner asserts an unchanged fixture digest after the suite. Direct `run.mjs` retains its single positional root argument, in addition to the bootstrap options. No install, native rebuild, network/provider calls, manifest edits or fixture writes. Lock SHA-256: `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`. Exact saver pin: `@langchain/langgraph-checkpoint-sqlite@1.1.1`; common native binding: `better-sqlite3@12.11.1`.

The wrapper creates a private `gtr-crv-wp03-saver.*` under the validated scratch parent, sanitizes the environment and isolates networking before execution. It copies only this experiment's sources and adds a resolution symlink to the fixture. HOME, XDG and TMPDIR remain private. Output is retained there: outer streams/status/timestamps, resource observations, `run.json` with source revision/dirty state/digests, suite streams, per-child command/streams/status/signal/timeout/duration/limits and disposable databases. Bounds: whole command 45s + 2s kill grace; suite 35s; each child 8s with SIGKILL on timeout; streams 1 MiB. Parent owns canonical evidence archival and exact-revision reruns. No automatic deletion of retained evidence.

Public behavior assertions use real `SqliteSaver.fromConnString`, `put`, `putWrites`, `getTuple` and inherited `get`; write/read/wrong-thread run in three independent processes. Root and saver-transitive resolved native module realpaths and constructor objects must be identical, and the saver's public `db` must use that constructor. Exact checkpoint state, metadata and pending writes survive reopening. A wrong thread returns `undefined` from both retrieval APIs (encoded as JSON null only in output), leaving both closed database file digests unchanged. Application data has a separate file and connection, holds one marker, and has no checkpoint tables.

## Installed API inspection and limitations

Read-only inspection of installed `dist/index.js`, `dist/index.d.ts`, and checkpoint `dist/base.js` establishes the supported call signatures. `get` is inherited and supported; `getTuple` is directly supported. There is **no saver-level `close()`** in 1.1.1. The documented public `db` exposes better-sqlite3 `close()`; the experiment explicitly closes that connection in finally, asserts `open === false`, and requires natural child exit, no active non-stdio resources and no residual WAL/SHM after success. This is not a proof about every possible native handle or descendant process. The fixture is read-only by convention, not an OS read-only mount.

This narrow S3/S4/S10/S13 test uses direct saver calls, not a custom saver or graph approval implementation. It gates only compatibility/persistence prerequisites, not WP-04 approval, crash/replay, concurrency, migrations, backup, production suitability, ADR acceptance or independent Verify. No provider authentication or inference occurs. Historical evidence is untouched. Network reachability is intentionally not tested.
