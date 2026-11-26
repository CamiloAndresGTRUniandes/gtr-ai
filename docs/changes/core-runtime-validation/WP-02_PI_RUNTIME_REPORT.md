# WP-02 — Pi runtime recovery

**Disposition: local executable contracts passed; the historical timeout remains unresolved.** The actual Pi Coding Agent SDK 1.6.1 ran on Node 24.22.3 and native WSL2 ext4 using the frozen WP-01 dependency fixture. Only model responses were simulated. No real provider inference, authentication, downloads, or historical evidence edits were performed.

| Source | Exact local evidence | Result |
|---|---|---|
| `d06e9fab` — startup/lifecycle supervisor | [Manifest](../../../evidence/unblock/wsl2/20261126T175135Z-wp02-diagnostics-d06e9fab/MANIFEST.md) | 17 ordered markers from startup through disposal; natural exit 0, about 544 ms. Separate harness checks 3/3, including synthetic exit and timeout. |
| `9e49758b` — deterministic model transport | [Manifest](../../../evidence/unblock/wsl2/20261126T180433Z-wp02-transport-9e49758b/MANIFEST.md) | 5/5; versioned input/result, real streamed events, synchronous and in-band failures, abort after a transport barrier, natural exit, and orderly separate-process session resume. |
| `9b74837e` — tool loop and selected read policy | [Manifest](../../../evidence/unblock/wsl2/20261126T181250Z-wp02-tools-9b74837e/MANIFEST.md) | 5/5; real read with offset/limit, unregistered write denied, synthetic sibling paths denied, missing-file error propagated, disposal and exit. |

## What the environment and policy actually proved

Each runner used private scratch state with isolated configuration directories and synthetic data. The PATH-only entry point used a WSL2 user/network namespace. The synthetic transport used no credentials and did not exercise a real provider; this is not a filesystem or subprocess sandbox. Tool policy was enforced before delegating to the real read tool on static fixtures. Lexical and canonical containment checks are not atomic with the read under concurrent mutation. Tests check the contents and directory entries of the synthetic work/peer roots, not the absence of all possible host effects. Normal disposal and process exit were observed; failures during initial session creation and general descendant cleanup are not proven by these examples. Session persistence is orderly reopen, not power-loss or abrupt-crash durability.

## Historical timeout and verification limits

The archived `ETIMEDOUT` was not reproduced in the direct ext4 execution. Harness-level synthetic timeout and exit-7 controls show that the supervisor records partial output and termination, not that it recreated the original failure. No equivalent controlled mounted-filesystem fixture was available; the original filesystem hypothesis remains unconfirmed. Compare mounted and native runs only if matched inputs, dependency state, and supervision are provided within an approved boundary.

Separate Apply checkers were static only (370 MiB external fixture, 256 MiB repository-local preparer constraint). Exact high-risk RDD reviews did not run: initial lifecycle inspection failed, transport START rejected `intendedUntracked`, and tool-loop inspection returned `inspect-untracked-scope-invalid`. No review receipt or formal Verify is claimed. Before production use, establish an enforceable OS boundary if the threat model requires one, test timeout/initialization and descendant cleanup under that boundary, and independently reproduce the local contracts.
