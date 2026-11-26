# Core Runtime Validation — Local Apply handoff

**Outcome:** the approved WP-01 checkpoint and executable WP-02, WP-03, and WP-04 experiments are retained on `spike/core-runtime-validation`. The result is partial: WP-06 is blocked and was not run; WP-05 is not authorized. Formal Verify and Archive were not started. No delivery, production adoption, or ADR promotion follows from this report.

| Area | Observed in local Apply | Not established |
|---|---|---|
| [WP-01 platform](./WP-01_PLATFORM_REPORT.md) | Approved frozen environment; one bounded offline native build and successful addon load. | Native Windows, non-WSL Linux, macOS, automatic offline pnpm bootstrap, and independent reproducibility. SPK-001 remains partial. |
| [WP-02 Pi](./WP-02_PI_RUNTIME_REPORT.md) | Real Pi SDK with synthetic transport, bounded staged lifecycle, streaming and abort, orderly persistence/resume, selected read policy, and negative controls. | Original timeout cause or mounted-workload equivalence. No filesystem sandbox, real provider behavior, or general initialization-failure cleanup. |
| [WP-03 SQLite](./WP-03_SQLITE_PERSISTENCE_REPORT.md) | FTS5 and sqlite-vec on both bindings, disk migration/restore, maintained saver compatibility, local WAL and process-crash controls, selected-project retrieval. | Production-scale performance, caller authorization, corpus non-interference, power-loss durability, or native portability. SPIKE-ADR-01 remains Candidate. |
| [WP-04 LangGraph](./WP-04_LANGGRAPH_WORKFLOW_REPORT.md) | Real graph and maintained saver: approval and recovery contracts including guarded replay and bounded reconciliation to an independent local failure domain. | Exactly-once, repeat-crash attribution, in-flight cancellation, and cross-database atomicity. |
| [WP-06 integration blocker](./WP-06_INTEGRATION_BLOCKER.md) | Component-level local prerequisites are executable; high-risk RDD review remains unresolved. | No integrated run, durable end-to-end result, or SPK-020 closure. |

## Reading the evidence

- [Apply acceptance matrix](./APPLY_ACCEPTANCE_MATRIX.md) annotates outcomes without modifying the [frozen Research criteria](./ACCEPTANCE_MATRIX.md).
- [Benchmark report](./BENCHMARK_REPORT.md) describes the 256-row SQLite workload and links to 80 raw timing observations. These measurements do not rank production bindings.
- [Security observations](./APPLY_SECURITY_OBSERVATIONS.md) delimit the tool, isolation, retrieval, and workflow claims and link risks to the existing register.
- [Evidence index](./APPLY_EVIDENCE_INDEX.md) maps tested source slices to evidence commits and canonical manifests, including failed runs and exact RDD dispositions. A separate static check is not independent execution or an RDD receipt.

## Recommended next actions, in order

1. Diagnose the exact-slice RDD facade failures while preserving the enabled switch, frozen targets and original evidence. Request any new permissions and exact candidate consent separately. Do not retry uncertain native captures or review the accumulated branch as a substitute.
2. Obtain an approved independent execution path for the frozen fixture. The verifier cannot use the external 370 MiB fixture under its repository-local 256 MiB preparation limit. Document a reproducible alternative before relying on executable Verify; do not weaken preparation or isolation.
3. Decide the WP-06 integration gate explicitly. If left blocked, any authorized Verify is confined to the evidence and limits already present. If unblocked, run only the minimal integration and publish no artifacts externally.
4. Keep platform portability, matched timeout diagnosis, representative benchmarks, and repeat-crash attribution as separate follow-ups. Do not use this Apply result to close SPK-001 or SPK-020 or to promote an ADR.

**Phase stop:** no formal Verify without explicit human approval. Archive, remote CI, publication, and production remain outside scope.
