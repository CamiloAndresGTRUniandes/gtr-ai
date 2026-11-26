# WP-03 — SQLite persistence and retrieval

**Disposition: local contracts support `better-sqlite3@12.11.1` as the first common-binding candidate.** Keep `node:sqlite` as an evaluated alternative and SPIKE-ADR-01 as Candidate. A shared binding is not a shared data store: workflow checkpoint and application files/connections remain separate. No custom saver was introduced.

| Source | Exact local evidence | Result |
|---|---|---|
| `d8248978` — FTS5 and sqlite-vec | [Manifest](../../../evidence/unblock/wsl2/20261126T174920Z-wp03-vector-d8248978/MANIFEST.md) | 3/3; both bindings loaded sqlite-vec v0.1.9, rejected incompatible row IDs without mutation, and returned the expected nearest IDs `[1,2]`. |
| `d0ed7004` — file-backed storage | [Manifest](../../../evidence/unblock/wsl2/20261126T175416Z-wp03-storage-d0ed7004/MANIFEST.md) | 2/2; both bindings exercised WAL reopen, failed migration rollback and recovery, backup including committed WAL, separate restore, and integrity checks. |
| `9412b084` — maintained saver | [Manifest](../../../evidence/unblock/wsl2/20261126T175447Z-wp03-saver-9412b084/MANIFEST.md) | 1/1; actual `@langchain/langgraph-checkpoint-sqlite@1.1.1` shared the directly resolved better-sqlite3 constructor, persisted a checkpoint across processes, and returned no data for a wrong thread without mutation. |
| `ec7cad60` — contention and recovery | [Manifest](../../../evidence/unblock/wsl2/20261126T180310Z-wp03-recovery-ec7cad60/MANIFEST.md) | 4/4 on better-sqlite3; independent WAL reader/writer snapshots, `SQLITE_BUSY` with unchanged data, and reopen/integrity after real `SIGKILL` before and after acknowledged COMMIT. |
| `fce7476e` — selected-project retrieval | [Manifest](../../../evidence/unblock/wsl2/20261126T181141Z-wp03-retrieval-fce7476e/MANIFEST.md) | 7/7 on both bindings; the best global hit was from the other project, but FTS5 and vec0 each returned the selected project's full top three. An absent project returned no rows. Retains 80 raw benchmark observations. |

## Design implications and limits

- The local binding candidate covers vector search and the maintained saver without a second resolved better-sqlite3 constructor. That is executable compatibility for these pins and this environment, not production adoption or cross-platform reproducibility.
- WAL contention and process-crash guarantees were tested on better-sqlite3 with separate actors. This does not cover a commit with a lost acknowledgment, power loss, corruption, or concurrency on the alternative binding. Do not confuse a database commit with reconciliation of an independent external operation.
- The vec0 INTEGER partition key requires integer binding (`BigInt` in these two JavaScript APIs). The actual KNN extension rejected secondary `ORDER BY` terms. The retained logs distinguish setup failures from the reproduced incorrect unscoped results and the fixed result.
- SQLite result scoping is not caller authorization. FTS uses BM25 statistics from the shared corpus even when the SQL filters records before `LIMIT`; result tests do not generalize to timing or statistics non-interference.
- The [benchmark methodology and raw evidence](../../../evidence/unblock/wsl2/20261126T181141Z-wp03-retrieval-fce7476e/MANIFEST.md#measurements) are for a 256-row deterministic warm workload. Uncontrolled SQLite version, cache, and run-order effects, small sample size, and absence of production-scale workloads prevent any performance ranking.

## Review disposition

Native RDD was not due for the initial vector and storage slices. It was due but did not start for the maintained saver (START input validation) and recovery/retrieval slices (`inspect-untracked-scope-invalid`). The separate high-risk checks could inspect sources but not execute the frozen external fixture under the verifier's limits. Local executable saver evidence satisfied the prerequisite for WP-04; it is not an RDD receipt, independent Verify, or acceptance of SPIKE-ADR-01.
