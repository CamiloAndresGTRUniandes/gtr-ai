# WP-04 — LangGraph approval, recovery and replay

**Disposition: scoped local executable contracts passed; broader recovery and independent verification remain partial.** These experiments used actual LangGraph 1.7.5, maintained SQLite checkpoint saver 1.1.1, and better-sqlite3 12.11.1 on the approved WSL2 fixture. WP-03's executable saver result was the prerequisite. No custom saver was introduced.

| Source | Evidence commit | Exact local result |
|---|---|---|
| `2e2f5a4e` | `5bcb5f32` | [12/12](../../../evidence/unblock/wsl2/20261126T180154Z-wp04-approval-2e2f5a4e/MANIFEST.md): checkpoint and guarded approve/reject across processes, scoped identity/phase/revision/digest checks, duplicate and invalid requests, and logical state preservation. |
| `0ee9d7b1` | `303a149b` | [20/20](../../../evidence/unblock/wsl2/20261126T181655Z-wp04-replay-0ee9d7b1/MANIFEST.md): separate-process recovery, one winner in a concurrent approval fixture, durable cancellation at the gate, two allowed reworks, historical checkpoint replay, and before/after-dispatch process crashes. |

## What recovery demonstrated

The second experiment uses three independent persistence responsibilities: checkpoint state, the local approval/attempt journal, and the external simulator's own database. A dedicated local SQLite lock serializes commands through the adapter. The declared intent is durable before the external process is called. Recovery asks the external domain how the prior attempt resolved before making another request:

- **Known success:** recover the outcome without redispatch. The historical action-checkpoint replay also covers this case.
- **Known failure:** allow one bounded second attempt in the tested interrupted path; a known failure observed normally is durable without an implicit retry.
- **Unknown:** conclude unresolved, with no redispatch. This includes a killed actor after local intent but before external dispatch, because absence is not proof of a safe retry.

Success counts and external request counts are tested separately. The external simulator uses a unique effect key; that is not a real idempotency service contract. Cancellation at the gate is not in-flight cancellation or rollback. The local lock is not a distributed lock; separate databases are not atomically committed together. No exactly-once, arbitrary repeat-crash, or power-loss guarantee is claimed.

## Proof gaps and next checks

Fault injection targets attempt one. External reconciliation returns the latest external status without a per-attempt identifier; a second crash between retry intent and dispatch could misattribute an earlier status. Static inspection saw conservative termination in that particular boundary, not proof of correct repeated-crash handling. Pin operation and attempt identities to the external query and independently exercise a second crash before relying on it. Negative tests assert public logical state and counters, not byte-identical SQLite files. Synthetic approval is not human authentication.

T9 retained a setup failure (not behavioral RED), an expanded 16/19 behavioral RED, and corresponding green and exact-commit runs. An individual RED is not present for every initial rule. The separate Apply check ran zero independent tests. Exact RDD for T17 stopped at INSPECT with `inspect-untracked-scope-invalid`; T9 INSPECT matched the intended target, but START rejected `intendedUntracked`. No consent, lineage, receipt or formal Verify was obtained for either slice.
