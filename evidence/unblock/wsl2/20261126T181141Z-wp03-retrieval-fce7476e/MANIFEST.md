# WP-03 — Project-scoped retrieval and bounded benchmark

**PASS for the local executable contract only.** Exact source `fce7476e9ae4dae05dfe8bc26cf9b2e4ab1ec766` (`3fdca266..fce7476e`). WSL2 Linux x64, native ext4, Node 24.22.3, frozen lock SHA-256 `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`, original offline fixture. The experimental runner was not installed or rebuilt. `revision-green/result.json` records exact commands, environment, versions, UTC timestamps, streams, exit and timeout. The parent observed 7/7 (exit 0, no signal or timeout); test supervisor duration 218.827 ms, outer elapsed 0.28 s and peak RSS 56,740 KiB.

On both bindings, unscoped best hit ID `1` belongs to the other project. Selected queries returned only `[129,130,131]`, the separate other-project query returned `[1,2,3]`, and unknown project returned no rows. Reopened databases passed integrity, and query counts and change counter were invariant. The initial three setup failures were not assertion-level RED: the pinned extension rejected JS Number as an INTEGER partition key and rejected secondary ordering on vec0 KNN. With setup repaired and project filters absent, the dedicated RED completed its probes and showed 1/7: both search modes returned `[1,2,3]` to the wrong project and raw samples were empty. Writer build failures, parent RED, GREEN and exact GREEN are retained separately.

## Measurements

5 warm-up pairs and 20 measured pairs per binding; alternating FTS5 and vec0 prepared top-three lookups on a reopened database, 256 deterministic rows split evenly across two projects, 3 dimensions. All 80 raw latency observations, result IDs and resource records are in `revision-green/test.stdout` as JSON records containing the exact child streams; other wrapper records are retained separately. Median values are summaries of those observations, not acceptance thresholds.

| Binding | SQLite | FTS5 median (ms) | vec0 median (ms) | Child peak RSS (KiB) | Database bytes |
|---|---:|---:|---:|---:|---:|
| better-sqlite3 12.11.1 | 3.53.2 | 0.0558 | 0.0225 | 56,612 | 135,168 |
| node:sqlite, Node 24.22.3 | 3.54.1 | 0.0646 | 0.0237 | 55,696 | 135,168 |

These observations cannot rank production performance. The two SQLite versions differ, and run order and OS cache are not controlled. The query predicate scopes returned records, not caller identity or FTS corpus-level statistics; no general access-control or privacy guarantee follows. SPIKE-ADR-01 remains Candidate.

## Provenance and review

`capture-index.json` describes original artifacts, SHA-256 and exact checkout-path redactions. Where a stream is stored as `.raw.json`, decode `utf8` and check `bytes_sha256`; original whitespace is reversible. Generated databases and dependency links are not retained. `SHA256SUMS` validates the retained text.

Exact RDD risk was high and review due. Scope inspection could not start: `inspect-untracked-scope-invalid`, category `diagnosis-required`, actor `unknown`, no automatic retry. No lineage, consent, reviewer run or receipt exists. Separate executable checking remains unavailable under the 256 MiB repository-local preparer limit for the 370 MiB external fixture. This record is not formal Verify.
