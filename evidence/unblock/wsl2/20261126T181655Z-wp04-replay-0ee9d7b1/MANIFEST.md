# WP-04 — Durable workflow replay and reconciliation

- Exact source: `0ee9d7b132694465a5cb20ab7aeb48e69c942fba`; base `76627605969749884fa346b7d2383030e6808867`. Seven files, 403 added lines, only `platform/experiments/wp04-replay/`. Retained exact source copies matched all seven committed Git blobs; the run recorded empty dirty status.
- Entry point: `bash spikes/core-runtime-validation/platform/experiments/wp04-replay/run.sh`. [Exact environment, lock, native addon digest, child argv, Git state, and timing](exact-green/run.json). The unchanged frozen WP-01 lock, Node 24.22.3, LangGraph 1.7.5, maintained saver 1.1.1 and better-sqlite3 12.11.1 were used on WSL2 native ext4. No install, rebuild, or provider invocation.
- Exact result: **20/20**, suite/outer exit 0, no runner signal or timeout, both stderr streams empty. Measured outer wall time 35.39 s and peak RSS 185,408 KiB. Expected actor SIGKILL controls are recorded separately in the child records.

## Attempts retained

| Attempt | Private source directory suffix | Passed | Exit | Interpretation |
|---|---|---:|---:|---|
| `initial-setup-failure` | `Tu3Z6Zl9` | 0/17 | 1 | No initialized implementation; not assertion-level RED for the rules. |
| `initial-green` | `DT1BO56H` | 17/17 | 0 | Worker, dirty snapshot. |
| `behavior-red` | `tNhyJIFF` | 16/19 | 1 | Failing behaviors: interruption at the approval gate, historical checkpoint replay, and pre-dispatch crash handling. |
| `expanded-green` | `ck7xEJzh` | 19/19 | 0 | Worker, corresponding behavior tests now pass. |
| `worker-final-green` | `KulaD5gZ` | 20/20 | 0 | Worker final dirty snapshot. |
| `exact-green` | `hreZvZjr` | 20/20 | 0 | Parent Apply run against the committed candidate. |

[Run index](attempts.json) binds the verified original private hash manifests (under `/tmp/gtr-crv-wp04-replay.<suffix>`). Canonical retention includes suite/outer streams, environment, resources and result metadata, plus all per-actor and per-external-process UTF-8 streams and records. The two failing attempts store their suite and outer stdout as single JSON objects to preserve original trailing spaces without altering the bytes. Each JSON/JSONL record identifies the original path and SHA-256; decode `utf8` to UTF-8 bytes to recover the raw file. Private originals also retain source snapshots, synthetic databases and sidecars; database binaries and dependency trees are excluded from Git. Allowlisted text was checked for credential patterns before promotion. `SHA256SUMS` covers all promoted files except itself. No individual RED is claimed for every initially passing rule.

## Interpretation

The real graph paused at an approval interrupt, resumed across processes using a maintained SQLite saver, and preserved negative guards, one local approval winner, bounded rework, cancellation at the gate, and durable final state. The synthetic external actor used a separate SQLite database. The workflow committed intent before dispatch; known success caused no redispatch, known failure allowed a bounded retry after reconciliation, and unknown caused no retry. A pre-dispatch crash without external state is intentionally unresolved, and a historical action checkpoint can replay without sending a second request for the tested known-success case.

The fixture is one synthetic workflow and one effect key. It is not exactly-once, distributed exclusion, in-flight cancellation, cross-database atomicity, or power-loss proof. Fault injection targets the first attempt. The external status query is not keyed by attempt identity; repeated-crash status attribution is unverified. Rejection tests observe logical state and counters rather than byte-identical databases.

A separate technical checker inspected only `76627605..0ee9d7b1`; no independent execution was possible (370 MiB external fixture, 256 MiB repository-local preparer limit). Exact RDD assessment was high (item 4; 7 paths/403 lines); INSPECT selected the correct candidate, but START rejected `intendedUntracked` before a lineage could be created. No consent, native review, receipt or formal Verify.
