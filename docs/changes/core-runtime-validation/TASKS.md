# Core Runtime Validation — Tasks

> Frozen Research provenance: copied from the approved pre-Apply `RESEARCH_PACKET.md`, section `TASKS — Order, ownership and phase boundaries`. See [Research and original packet context](./RESEARCH.md). All dispositions and authorization statements are frozen at Research time, not subsequent experimental outcomes or changes to the later Apply approval.

## Frozen Research section

| Order | Work | Delegated role / stop condition |
|---|---|---|
| T1 | WP-01 common manifest, lock, toolchain and evidence schema | One Apply worker owns dependency files. Gate other workers on the install/ABI result; no unapproved lifecycle script or origin. |
| T2a / T2b | WP-02 Pi diagnostics/runtime; WP-03 binding probes and persistence | Parallel after T1 where the runtime permits, with disjoint experimental source/test directories and separate disposable state. Stop Pi before trying a provider; block rather than bypass an unenforceable control. |
| T3 | WP-04 workflow, durable approvals and mock operation service | Can begin contract tests without Pi; actual durable run consumes a tested saver from T2b. Keep mock and local journal independent. |
| T4 | WP-06 integrated experiment | Requires T1, required T2a/T2b controls and T3 to pass locally. If not, record exact blockers. |
| T5 | WP-05 cross-platform specs and runner work | Local portability starts in T1/T2; author, run or publish hosted artifacts only within individually approved scope. |
| T6 | Verify, then Archive | Separate human approvals. An independent Verify agent reproduces from the experimental commit and lock on disposable targets; Archive reconciles living documents and drafts any ADR amendment, never accepting it without a human decision. |

Use configured read-only Explore for evidence, the orchestrator for Propose/Spec/Design/Tasks aggregation, bounded Apply workers for approved implementation and a separate Verify agent. In Apply, assign concrete repository-relative edit surfaces before launch and preserve interrupted worktrees. Use risk-based focused red/green tests for behavior, independent checks and committed slices. The Apply result requires a new explicit Verify decision; Verify requires a new Archive decision; Archive requires a final acceptance decision.
