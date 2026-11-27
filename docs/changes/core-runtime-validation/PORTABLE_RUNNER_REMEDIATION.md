# Portable runner remediation — local Apply checks

This checkpoint covers runner adapters and a review-only independent preparation draft. It does **not** rerun component experiments or enter formal Verify. The input revision was `6911342a60c3045a1884541f6d6e77e6eb090d25`, plus a preserved uncommitted portability candidate (27 tracked modifications and three untracked files). The original snapshot and its hashes remain private.

## Scope and evidence

| Finding | Change | Evidence at this checkpoint |
|---|---|---|
| RUN-F01: scratch workspace | Absolute canonical ext4 parent and roots, account ownership, mode `0700`, exclusive creation, pre-namespace ancestry checks, disjoint fixture/scratch trees. | Synthetic path contracts and static wiring checks. Ancestor ownership is checked before UID mapping hides host owners. |
| RUN-F02: link containment | Check each fixture symlink component, including chains; reject escapes, dangling targets, cycles and ambiguous link bytes. Check the resolved scratch dependency link stays inside the fixture. | Synthetic fixtures; no claim of protection against same-UID mutation. |
| RUN-F03: fixture integrity | Compare manifest bytes and the frozen lock; frame digest entries with byte lengths; check modes and reject unsafe entry types and regular-file hardlinks. Revalidate the admitted identity after execution. | Synthetic mutation/admission contracts. Actual installed fixture and native identities were not exercised. |
| RUN-F04: external supervision | Explicit outer launch contract for ten entry points and five wrappers. Preserve raw separate streams, argv, sanitized environment, deadlines, watchdog status and a distinguishable incomplete state. | Synthetic normal exit, timeout, signal/reserved status, invalid invocation and supervisor loss. Full workload cleanup and resource enforcement belong to the operator's outside supervisor. |

Original probes, actors, child programs, experiment suites and their assertions have not changed. These are new adapter revisions. Historical evidence, ADRs and dependency pins remain untouched; SPIKE-ADR-01/02 remain candidates. Platform lock SHA-256: `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`.

## Local checks

Environment: WSL2 x86_64, kernel `6.6.114.1-microsoft-standard-WSL2`, ext4 scratch, Node `v24.22.3`, Bash `5.2.21`, Git `2.43.0`, GNU timeout `9.4`. From the platform directory the equivalent focused suite is `node --test test/*.test.mjs`; it requires no installed dependencies.

| Check | Observed result | Boundary |
|---|---|---|
| Dependency-free Node contracts | **27/27**, exit `0`; no failed, cancelled or skipped cases in the final run | Only bootstrap, manifests, synthetic fixtures and synthetic process supervision ran. |
| Syntax | `node --check` on 19 JS files plus five inline wrapper preflights, `bash -n` on six shell files plus the documented launch block: exits `0` | No runner or preparation shell body executed. |
| Stream retention ordering | Structural check: before **0/3**, exit `1`; after **3/3**, exit `0`. All three changed sources passed `node --check` again. | Reads source only; not a behavior test against a mutated installed fixture. |
| Frozen lock, preserved input snapshot, reviewed source hashes, `git diff --check` | Exits `0` | No source or environment assessment of runtime behavior inferred. |

Failures retained privately: guard RED showed four missing rejections (fixture bytes, link bytes, scratch ancestry and generated suffix cases); a follow-up was nonzero because one diagnostic's case differed. An early supervisor timeout test distinguished a forced-kill exit from the expected signal representation. The PATH-only supervisor RED exited with the synthetic environment-mismatch status after Bash exported variables; the fix clears the child environment after redirection. The first consolidated pass also exposed a fixture mode test whose starting mode depended on umask; the test now sets both before/after modes explicitly. These failures are not rewritten as successes. Raw commands, stdout, stderr and exit files remain in private local evidence; no raw scratch paths, bundles or package caches are included here.

## Review and next gates

An independent reviewer passed S1–S3 and S5–S6 on the initial 40-path source set (`7b8c6ba5ae77f556a9c9032ec098c7a188274f447760bcd2804b6bcb42c35531`, manifest SHA-256), and **failed S4**: vector, approval and replay validated the fixture before saving captured suite streams. The correction moves stream persistence ahead of the throwing check without treating a fixture mismatch as success. The independent scoped follow-up **passed S4/F1 statically** on the revised manifest (`2e11a1d5fc2839309f92e851d63c471f9bbd6815d2576166702db23d18205d90`): only those three source paths changed; the other 37 matched. That reviewer inspected source and retained test results, with no extra runtime execution. This result is neither formal Verify nor admission.

See the [tooling decision](../../DEVELOPMENT_TOOLING_INDEPENDENCE.md) for the historical RDD disposition. No new RDD assessment, receipt or override was attempted.

The [offline preparation draft](INDEPENDENT_PREPARATION.md) and [supervised runner contract](../../../spikes/core-runtime-validation/platform/RUNNER_CONTRACT.md) describe separate future operator steps. The A1 procedure has not been executed; no dependencies installed, native build triggered, guest environment admitted, or component run reproduced. Before execution, the operator must approve the exact script, source, dependency and toolchain pins, isolation, caps and evidence retention. After admission, request separate permission to reproduce components. WP-06, formal Verify, Archive, ADR promotion, CI and publication remain outside this checkpoint.
