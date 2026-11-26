# WP-03 — Corrected FTS5 and vector retrieval on WSL2

**PASS (initial binding checks only).** Three public contracts passed at source revision `d824897821532a1d37ee21e0a68e5a2fc1685216`; the experiment is not a persistence or performance result. The [frozen WP-01 lock](../20261126T170622Z-wp01-e85b32ac/package-lock.json) was unchanged and the [offline-built addon](../20261126T173028Z-wp01-native-offline/MANIFEST.md) was reused.

| Binding | SQLite | Loaded extension | Observed behavior |
|---|---|---|---|
| `better-sqlite3@12.11.1` | `3.53.2` | `v0.1.9` | FTS5 positive and negative queries; stable integer row IDs; both invalid row IDs rejected without changing rows or nearest neighbors. |
| `node:sqlite`, Node `24.22.3` | `3.54.1` | `v0.1.9` | Same results on the same fixture, including neighbors `[1, 2]`. |

- Workload: three synthetic documents and three 3D vectors in memory. The raw child streams, assertions and observations are in [`revision-green/stdout.txt`](revision-green/stdout.txt); [`observations.json`](observations.json) extracts the two observations without replacing the raw stream.
- [`revision-green/run.json`](revision-green/run.json) records source digests, the exact child invocation, isolated environment, WSL2/ext4, frozen lock identity, start/end timestamps, exit `0`, null signal and no timeout. The child suite took `153.558183 ms`; the bounded [wrapper](wrapper/command) took `0.20 s`, with `56,256 KiB` maximum RSS. These are execution observations, not a benchmark.
- `red/` retains the failed preimplementation contract (0/3), `failed-package-exports/` retains the subsequent `ERR_PACKAGE_PATH_NOT_EXPORTED` test failure, and `writer-green/` retains the worker's pass. Those experiments used dirty source based on `eb40dd6e`; each run records exact source digests, and changed probe bytes are retained as text. An earlier supervisor `EACCES` was reported by the writer; no raw stream was supplied for that setup failure.
- No dependency install, native rebuild, hook, provider authentication, external networking or remote runner was used. The sanitized egress-isolated environment does not establish filesystem sandboxing. This was an Apply check, not independent Verify; the exact source range `eb40dd6e..d8248978` was assessed by RDD as medium and `reviewDue=false` (`under_budget`), with no review verdict or receipt.

This reproduces the corrected vector behavior at the approved experimental pin, not the historical `13.2.0` configuration. The [original failing evidence](../877d9948-73be-4cf5-a07b-018fa0a62e5f/sqlite-vector.log) is unchanged. File-backed persistence, scoped retrieval, migrations, recovery, concurrency, backup/restore, maintained saver compatibility and comparative benchmarks remain open. SPIKE-ADR-01 remains Candidate.
