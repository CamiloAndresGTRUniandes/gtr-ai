# WP-03 — Project-scoped SQLite retrieval

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Run from the checkout root on Linux x64/ext4, with an existing offline WP-01 fixture:

```sh
bash spikes/core-runtime-validation/platform/experiments/wp03-retrieval/run.sh \
  --fixture /absolute/offline-fixture --scratch-parent /absolute/ext4-scratch \
  --platform-profile wsl2 [stage [pattern]]
```

All three bootstrap options are required; replace the absolute paths above and omit
the bracketed arguments to retain stage `green` and pattern `.*`, or supply them
without brackets. Choose `wsl2` for a Microsoft WSL2 kernel or `linux` for native
Linux. Direct `run.mjs` retains positional `root stage [pattern]` alongside these
options; the canonical root must be `gtr-crv-wp03-retrieval.*` under the validated
scratch parent. The wrapper creates that private root. Source and scratch remain
ext4-only. The fixture must be account-owned, not group/world-writable, and match
the current platform manifest and pinned lock. Its canonical `node_modules` target
and the scratch dependency symlink must resolve inside the fixture. Metadata records
profile, full fixture digest and toolchain paths/versions/SHA-256 identities; the
runner asserts an unchanged fixture digest after the suite.

The runner uses Node 24.22.3, separate file-backed databases for `better-sqlite3@12.11.1` and `node:sqlite`, and the frozen `sqlite-vec@0.1.9` binary. It installs nothing, checks the lock identity, runs with an empty inherited environment and a private network namespace, and emits a private evidence path with the source snapshot, streams, result, resources and two SHA-256 manifests.

The two synthetic projects each hold 128 documents. The first document belongs to the other project and wins both unscoped searches. The public probe demonstrates that a selected project still receives its own full top three in FTS5 and vec0; a missing project returns no records, and a cross-check queries the other authorized scope separately. The vec0 partition predicate is inside the KNN query, before `k`; a document with an inconsistent project cannot join. FTS uses a relational project predicate before the limit and does not return scores. BM25 still uses statistics from the shared corpus: this tests result scoping, not independence from corpus statistics, timing side channels, or caller authorization.

After reopening and correctness checks, each binding performs 5 warm-up pairs and 20 measured pairs of alternating prepared FTS5 and vec0 queries. Each raw sample records latency and returned IDs. These are serial, warm-cache observations on a small fixed dataset; they include JavaScript result materialization and are not a production benchmark. The two SQLite versions, order/cache effects, contention and larger corpora are not controlled. Generated databases are temporary test inputs, not evidence artifacts. This experiment does not change checkpoint storage or SPIKE-ADR-01.

In the pinned extension, an INTEGER partition key requires integer binding (`BigInt` for these JS APIs); vec0 KNN supports `ORDER BY distance` alone. The evidence distinguishes these setup failures from assertion-level RED and from successful scoped queries.
