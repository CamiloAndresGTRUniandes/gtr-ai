# Core Runtime Validation — Acceptance Matrix

> Frozen Research provenance: copied from the approved pre-Apply `RESEARCH_PACKET.md`, section `ACCEPTANCE MATRIX — No result is inferred from a proposal`. See [Research and original packet context](./RESEARCH.md). All dispositions and authorization statements are frozen at Research time, not subsequent experimental outcomes or changes to the later Apply approval.

## Frozen Research section

| Package | Evidence required for scoped pass | Research disposition |
|---|---|---|
| WP-01 / SPK-001 | Clean/frozen install; strict typecheck; compiled execution; import/native/pnpm/peer evidence; trusted install policy, SBOM, licenses, advisories and integrity review; actual native OS matrix for full spike | `NOT RUN` for the new environment; historical spike `PARTIAL` |
| WP-02 / SPK-002 | Per-stage records and justified timeout diagnosis; lifecycle and natural exit; deterministic structured execution, events, delegation, cancellation and persisted resume; positive/negative controls with no unauthorized egress | Import and lifecycle `BLOCKED`; resolution discovery found no local package, not an SDK failure. Historical spike `BLOCKED` |
| WP-03 / SPK-007 | Binding and checkpoint compatibility, migrations and recovery, bounds/backup, WAL concurrency, scoped FTS5/vec, native portability and raw benchmarks; documented disposition of duplicate native dependency | `NOT RUN` for the new environment; historical spike `PARTIAL`; ADR-01 unchanged |
| WP-04 / SPK-004 | Independent-process checkpoint/resume; approval/rejection and every protected guard; stale/modified/replay/race and crash checks; operation reconciliation, cancellation, bounded rework and durable final state | `NOT RUN` for the new environment; historical spike `PARTIAL` |
| WP-05 / SPK-001 & SPK-019 | Reviewed reproducible workflow; verified actual CPU/OS; attributable runner results, real test outcomes, bounded execution and safe retention | New native hosted evidence `BLOCKED` pending approval; historical SPK-019 `BLOCKED` |
| WP-06 / SPK-020 | Real Pi/SQLite/LangGraph interoperation, synthetic rejection, recoverable interruption, guarded action and durable retrieval | `BLOCKED` on local prerequisites; historical spike `BLOCKED` |

**Planning envelope, not measured:** about 5–8 engineering days for local Apply, 2–3 for independent Verify after usable evidence, about 10–25 minutes for a local full run excluding extended benchmarks, and up to 3 GB disposable disk per environment. Hosted jobs are not requested now: estimate 15–30 minutes per platform per attempt, with a proposed 45-minute cap per job (135 runner-minutes maximum for a three-platform attempt, before plan-specific pricing). Actual minutes, egress, storage and cost require approval based on runner availability and repository plan. Proposed provider inference calls: **zero**.
