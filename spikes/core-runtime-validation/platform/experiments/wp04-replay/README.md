# WP-04 replay and reconciliation — local Apply only

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Scope: T9, S11/S13. This directory extends, and does not modify, T13's maintained-saver evidence or T17's initial approval tests. No production component, dependency change, network service, formal Verify, or exactly-once claim is included.

## Run

Supply all three required options, replacing the example paths with existing absolute paths:

```sh
bash spikes/core-runtime-validation/platform/experiments/wp04-replay/run.sh \
  --fixture /absolute/path/to/frozen \
  --scratch-parent /absolute/path/to/ext4-scratch \
  --platform-profile wsl2
```

Use `wsl2` for a Microsoft WSL2 kernel or `linux` for native Linux; mismatched profiles are rejected. No default fixture, scratch parent or profile is selected. The wrapper validates the scratch parent before creating a fresh mode-0700 `gtr-crv-wp04-replay.*` root there. It forwards the options unchanged to `node run.mjs <scratch-root> --fixture <absolute-path> --scratch-parent <absolute-path> --platform-profile <wsl2|linux>`; the entry point additionally requires the wrapper's isolated environment and network namespace, so invoke the wrapper, not a bare runner.

The runner requires Node 24.22.3, Linux with ext4 source and scratch, an existing frozen fixture with its compiled binding, its exact lock digest `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`, and usable `unshare -Urn`. The fixture must belong to the current account, must not be group/world writable, must match the platform manifest and lockfile, and must contain its resolved `node_modules` target (no escaping symlink). It does not install or rebuild anything. It preserves a minimal environment, isolated network/user namespace, 180-second outer deadline, 165-second suite deadline, 12-second actor deadline, and 5-second external child deadline. Each test owns its own databases; only read-only dependency code is shared. A complete fixture digest is checked after the suite, including suite timeout/failure; mutation rejects the run. An outer forced termination can prevent this final check. Read-only reuse is a convention, not an immutable mount. Scratch is deliberately retained for evidence, not committed.

`run.json` records source revision plus actual dirty-source digests, fixture identity, runtime/OS/filesystem, package/native-binding identity, command, timestamps, duration, exit/signal/timeout, and environment/limits. Its `bootstrap` field adds the selected profile, canonical scratch parent, validated fixture path/manifest/lock/full-tree digests, post-suite fixture digest, and Node/git/timeout/unshare/time executable paths, versions and SHA-256 identities. `stdout.txt` is the assertion stream; `stderr.txt`, per-process JSON and separate raw streams, external-process journals, SQLite files and outer GNU time measurements are retained. `source/` preserves the exact changed sources for that run. `SHA256SUMS` hashes observations without traversing the dependency symlink. The parent owns canonical evidence placement and revision attribution. A dirty source run is not an exact-commit result.

## Experimental command interface

`actor.mjs MODE JSON` is private to the harness, not a product CLI. Modes:

- `start`: create a real LangGraph interrupt with the maintained SQLite saver.
- `approve`: strict synthetic decision envelope. `workflow=T9`, `phase=approval`, current integer revision, actual SHA-256 artifact digest, unique nonempty id, and decision `approve|reject|cancel|rework` are required. Unknown fields reject. Optional `scenario=success|failure|unknown`, `crash`, and `crashBefore` are synthetic failure-injection controls, never a security-facing approval API.
- `read`: inspect graph state and public journal/counter observations in a fresh process.
- `recover`: resume pending work, or no-op when complete. A durable admission recorded before a missing resume can be recovered.
- `terminate`: SIGKILL at a previously persisted approval interrupt.
- `replay`: select a real historical pre-action checkpoint through `getStateHistory`, then invoke that checkpoint again.

Success exits 0 with one canonical JSON line and empty stderr. Rejection exits 2, empty stdout, and exactly `REJECTED: MESSAGE\n`. Messages exercised: `invalid approval`, `duplicate approval`, `not awaiting approval`, `workflow mismatch`, `phase mismatch`, `revision mismatch`, `digest mismatch`, `artifact digest mismatch`, `rework limit`. Fault injection exits by real SIGKILL, with no fabricated success output.

## Model and invariants

The real LangGraph 1.7.5 runtime uses SqliteSaver 1.1.1 and better-sqlite3 12.11.1. Approval interrupts, state history, process restart, crash recovery and replay are real; only the external operation is synthetic. Application decisions/attempts, saver checkpoints, and external service data have separate databases. A process-held SQLite transaction in `lock.sqlite` serializes this experiment's entry point, including racing independent approval processes. It is not a guarantee supplied by LangGraph itself. SIGKILL releases this lock without a stale lock-file protocol.

One decision writer owns validation/uniqueness. One journal writer atomically records attempt intent and event ordering before execution. The external mock has an independent Node process and SQLite durability (`WAL`, `synchronous=FULL`) and never opens workflow databases. It records every actual execution attempt. Its synthetic contract has one operation key and a unique effects table: protected effect count and actual request count are asserted separately. The external process exits after each call; its data outlives killed workflow processes.

Recovery queries this independent domain before considering retry. Known success completes without another request. Known failure permits one bounded retry (second attempt succeeds in this scenario). Unknown or absent external knowledge completes as `unresolved` without retry. The local journal is not atomic with the external service or the saver. Historical action replay re-queries the independent service and cannot repeat execution when success is known. No global exactly-once or distributed transaction claim follows.

## Coverage and limits

Twenty public cases cover: preserved approve/reject and durable completion; wrong workflow/phase/revision/digest/decision/field and changed artifact rejection with unchanged public durable state/counters; known failure completion; duplicate request rejection; simultaneous distinct approvals with one exact loser; cancellation at the approval gate; two reworks, stale revision rejection and third-rework rejection; SIGKILL after external known success/failure/unknown; SIGKILL at durable approval interrupt; actual historical action checkpoint replay; and SIGKILL after durable attempt intent but before sending an external request. Final observations are checked in independent processes. Unknown results fail closed, even when that conservatively leaves zero actual external requests.

Limitations: synthetic bounded single-workflow/single-operation workload; no arbitrary-time or power-loss fault injection; no cancellation of an already executing external operation; no distributed multi-host lock; no real external provider; no historical gate/rework branch replay guarantee; no independent Verify. External failures are deterministic durable mock outcomes, not a remote network integration. Repeated recovery of completed state is an adapter no-op, while the separate historical-replay case does re-enter the real graph.

TDD evidence is intentionally qualified: the initial RED had 0/17 passing because the actor was an explicit unimplemented baseline, so it does **not** prove an isolated RED for each rule. The next implementation passed 17/17. The later dedicated RED had 16/19 passing, isolating missing SIGKILL-at-gate, historical replay, and pre-request crash support; subsequent GREEN passed 19/19. The final known-failure test is a preservation assertion over already working behavior. This per-rule RED gap remains for the parent to disposition; no retroactive fault injection is presented as test-first evidence. Raw failed runs remain in private scratch.
