# Core Runtime Validation
Local WSL2 Apply on `spike/core-runtime-validation` from `2c7f74c1453474fde276581c656c17f5d8aa8197`. Current boundary: approved local Apply through WP-02/03 and gated WP-04/06; stop before Verify. Approved requirements and architecture: `docs/changes/core-runtime-validation/{SPEC,DESIGN,TASKS,ACCEPTANCE_MATRIX}.md`.

## Specs

- S1: “Persist the completed English-language Research deliverables under the existing SDD artifact convention or: `docs/changes/core-runtime-validation/`” and “Do not rewrite Research findings retroactively to match subsequent experimental outcomes.” Required: `RESEARCH.md`, `PROPOSAL.md`, `SPEC.md`, `DESIGN.md`, `TASKS.md`, `ACCEPTANCE_MATRIX.md`.
- S2: “Confirm exact package identities, integrity, runtime compatibility, licenses, and transitive dependencies before installation.” “Do not force dependency overrides to bypass incompatible version requirements.” “Do not modify historical manifests or lockfiles.” Node.js 24.22.3, Pi Coding Agent SDK 1.6.1, @types/node 24.19.4, better-sqlite3 12.11.1 as the first common-binding candidate; reviewed LangGraph/saver baseline. “Any material dependency substitution must be justified and reported before adoption.”
- S3: “Execute the experimental laboratory on the native WSL2 Linux filesystem.” “Record filesystem type, actual workspace location, runtime versions, and operating system metadata.” “Preserve existing user changes and interrupted worktrees.”
- S4: “Only previously reviewed dependency installation scripts are authorized.” “Do not automatically download native binaries from additional external sources.” “If an installation script requires a binary download from a source outside the approved npm registry, STOP and request authorization.” “System-level package installation is not authorized.” “Do not access or expose existing provider credentials.” “Do not disable TLS validation.”
- S5: “Execute WP-01 first.” Report “Exact resolved dependency versions”, “Clean installation results”, “Frozen lockfile installation results”, “TypeScript strict-mode typechecking results”, “Compiled code execution results”, “Native dependency loading results”, “pnpm workspace validation results or explicit blockers”, “Dependency-tree results”, “License inventory”, “SBOM”, “Install-script review”, “Integrity verification”, “Known vulnerabilities”, “Outstanding system prerequisites” and “Actual execution duration and resource consumption”. “STOP at this checkpoint and present the results in Spanish.” “Request human approval before proceeding with the remaining work packages.”
- S6: “Record actual execution evidence with source commit, exact versions, commands, timestamps, exit codes, raw logs, and limitations.” “Use canonical evidence directories and scoped SHA-256 manifests.” “Preserve failed experiments and blocked outcomes.” “Do not commit generated databases, node_modules, credentials, or experimental workspaces.”
- S7: “After the intermediate checkpoint is approved, continue only with the remaining authorized local work packages.” WP-02 real Pi and simulated responses only, WP-03 binding alternatives with ADR-01 candidate, WP-04 durable approvals/reconciliation; “WP-06 may proceed only when its required Pi, SQLite, and LangGraph prerequisites have sufficient executable evidence.” “STOP and request explicit approval before entering Verify.”

- S8 (WP-02): “Continue the staged diagnostics:” — “Direct Node.js startup”, “Package resolution”, “SDK import”, “SessionManager construction”, “Agent session configuration”, “Agent session creation”, “Deterministic simulated model transport”, “Actual runtime task execution”, “Tool execution”, “Session disposal”, “Normal process termination”. “Record independently observable timestamps, partial output, exit status, signals, and timeouts.” “If the original timeout cannot be reproduced, document that outcome explicitly. Do not present an unconfirmed filesystem hypothesis as an established root cause.”
- S9 (WP-02): “Validate the real Pi SDK lifecycle using deterministic simulated model responses. The actual runtime, session lifecycle, event handling, and tools must not be mocked.” Include “Structured task submission”, “Structured agent results”, “Streaming events”, “Cancellation”, “Session persistence and resume”, “Allowed tool execution”, “Denied tool execution”, “Controlled filesystem boundary tests”, “Error propagation”, “Bounded execution”, and “Resource cleanup”. “Use isolated configuration directories and synthetic repositories.” “No real inference or provider authentication is authorized.” “Do not claim effective sandboxing unless the tested security boundary genuinely enforces it.” “Keep unsupported capabilities explicitly open.”
- S10 (WP-03): “Use `better-sqlite3@12.11.1` as the first common-binding candidate.” Validate “FTS5 with better-sqlite3”, “sqlite-vec loading with better-sqlite3”, “Integer-compatible vector insertion”, “Nearest-neighbor retrieval”, “File-backed database behavior”, “Schema migrations”, “Failed migration recovery”, “WAL”, “Cross-process concurrency”, “Busy-timeout and contention handling”, “Crash recovery”, “Integrity checks”, “Backup and restore”, “Project-scoped retrieval and negative isolation tests”, and “Compatibility with the actual LangGraph checkpoint saver”. “Compare native node:sqlite where useful against equivalent workloads.” “Keep runtime data and workflow checkpoint responsibilities logically separated.” “Use reproducible benchmarks with raw observations and explicit workload definitions.” “The previously reported SQLite-vector successes must be reproduced with committed raw evidence.” “Preserve SPIKE-ADR-01 as Candidate.” “Do not introduce a custom checkpoint saver without separate authorization.”
- S11 (WP-04): “Proceed after the required SQLite checkpoint prerequisites have sufficient evidence.” “Validate the actual LangGraph runtime using the maintained SQLite checkpoint saver and the approved experimental dependency baseline.” “Reproduce the corrected approve and reject cases from independent processes.” Cover “Persistent checkpoints”, “Protected phase transitions”, “Process termination and resume”, “Unexpected crashes”, “Replay behavior”, “Duplicate requests”, “Concurrent approvals”, “Revision-bound approval”, “Artifact digest validation”, “Incorrect workflow and phase rejection”, “Stale approval rejection”, “Cancellation”, “Bounded rework”, and “Durable final completion”. “Approval enforcement must be demonstrated through executable negative tests.” “Preserve the SPIKE-ADR-06 and SPIKE-ADR-07 principles.” “Use an independent local mock service or failure domain when evaluating external operation reconciliation.” “Test known success, known failure, and unknown outcomes.” “Reconcile uncertain outcomes before retry.” “Fail closed where reconciliation is inconclusive.” “Do not claim exactly-once behavior without a supporting external contract and executable evidence.”
- S12 (WP-06): “Execute WP-06 only if the relevant Pi, SQLite, and LangGraph prerequisites have sufficient executable evidence.” Include “A synthetic task”, “Real Pi agent runtime execution”, “Deterministic simulated model responses”, “Structured agent results”, “Persistent workflow checkpoints”, “Explicit approval gates”, “Process termination and recovery”, “Rejected approval behavior”, “Durable final state”, and “Retrieval of the persisted result”. “If any mandatory prerequisite is missing, classify WP-06 as BLOCKED and explain why.” “Do not close SPK-020 based on this limited integration experiment.”
- S13 (Evidence and governance): “Preserve the existing exact dependency pins and frozen lockfile.” “Reuse the approved offline native compilation procedure when required.” “Do not enable the default external binary download path.” “Do not modify historical evidence or archive manifests.” “For every experiment, record:” “Exact source revision”, “Environment metadata”, “Dependency and lockfile identity”, “Commands”, “Start and end timestamps”, “Duration”, “Standard output and standard error”, “Exit status”, “Termination signal”, “Timeout status”, “Assertion results”, “Raw measurements”, and “Limitations”. “Use canonical evidence directories and independent SHA-256 manifests.” “Review evidence for credentials and sensitive information before committing.”
- S14 (RDD and stop): “Organize subsequent experimental work into independently attributable work units with clear commit boundaries.” “Confirm the review target identity.” “Confirm the relevant revision or digest.” “Ensure the review scope matches the intended change.” “Do not fabricate review receipts or consent.” “If RDD prevents progression, report the exact blocker and request a human decision.” “Do not silently disable the review mechanism.” “After executing the remaining authorized local work packages, prepare the consolidated English-language Apply deliverables.” “Present the consolidated findings in Spanish.” “Do not perform independent Verify automatically.” “Do not enter Archive.” “Do not modify accepted ADR statuses.” “STOP and request explicit human approval before entering Verify.”

## Tasks

- [x] T1 (S1, S3) — Persist and structurally check the approved Research dossier; delegated documentation worker; six section bodies verified against the frozen Research packet; `b7a14591` (Research slice boundary, 404 authored lines).
- [x] T2 (S2–S5) — Exact-pin platform and public contract tests; worker RED 0/4 and GREEN 4/4; parent and independent Apply checker confirmed GREEN 4/4. Source and reviewed lock: `e85b32ac` (platform slice).
- [x] T3 (S2–S6) — Local WSL2 checks and evidence complete at the mandatory stop: initial checkpoint `146acb8a`, followed by the native result in this work unit. See `docs/changes/core-runtime-validation/WP-01_PLATFORM_REPORT.md`. Native OS matrix, pnpm CLI bootstrap, and independent Verify remain unverified.
- [x] T7 (S4–S6) — GNU Make `4.3-4.1build2` confirmed after human installation. The single bounded offline build and native load passed; evidence `evidence/unblock/wsl2/20261126T173028Z-wp01-native-offline/`. No prebuild download or retry.
- [x] T4 (S5, S7) — Human approved checkpoint `9d73af9d` with limitations; authorization in L4.
- [ ] T11 (S3, S4, S8, S13) — WP-02 initial direct ext4 diagnostics source `d06e9fab` (slice `bcac3689..d06e9fab`, 481 authored lines). Parent exact-revision lifecycle and 3/3 public checks passed; evidence is under `evidence/unblock/wsl2/20261126T175135Z-wp02-diagnostics-d06e9fab/`. Separate check was static only; high-risk RDD review due but exact-scope inspection blocked. Not complete.
- [x] T12 (S3, S4, S10, S13) — WP-03 initial FTS5 and sqlite-vec reproduction using both pinned bindings; exact-revision public contracts 3/3 at `d8248978` (source slice `eb40dd6e..d8248978`); see `evidence/unblock/wsl2/20261126T174920Z-wp03-vector-d8248978/`. RDD assessed the source slice, review not due.
- [ ] T15 (S3, S4, S8, S9, S13) — WP-02 real Pi with simulated transport: exact public checks 5/5 at `9e49758b` (`ec7cad60..9e49758b`); see `evidence/unblock/wsl2/20261126T180433Z-wp02-transport-9e49758b/`. Independent check static only; high-risk RDD START rejected the facade arguments.
- [ ] T5 (S3, S4, S8, S9, S13) — WP-02 static-fixture Pi tool policy: exact 5/5 at `9b74837e` (`2a53b96f..9b74837e`); see `evidence/unblock/wsl2/20261126T181250Z-wp02-tools-9b74837e/`. No equivalent mount comparison; RDD INSPECT blocked; separate execution unavailable.
- [x] T13 (S3, S4, S10, S13) — WP-03 exact maintained SQLite saver compatibility; source `9412b084` (slice `d0ed7004..9412b084`); public check 1/1. Exact local executable gate passed. Native RDD START remains unavailable; see `evidence/unblock/wsl2/20261126T175447Z-wp03-saver-9412b084/`.
- [x] T14 (S3, S4, S10, S13) — WP-03 disk schema, failed migration rollback, integrity and tested backup/restore 2/2 at `d0ed7004` (slice `50aeaf80..d0ed7004`). RDD not due. See `evidence/unblock/wsl2/20261126T175416Z-wp03-storage-d0ed7004/`.
- [ ] T16 (S3, S4, S10, S13) — WP-03 cross-process WAL, contention and pre/post-commit crash recovery: exact public checks 4/4 at `ec7cad60` (`2e2f5a4e..ec7cad60`); see `evidence/unblock/wsl2/20261126T180310Z-wp03-recovery-ec7cad60/`. Independent check static only; high-risk RDD inspection blocked.
- [ ] T8 (S3, S4, S10, S13) — WP-03 project-scoped retrieval and comparative raw benchmarks: 7/7 on `fce7476e` (`3fdca266..fce7476e`), both bindings; see `evidence/unblock/wsl2/20261126T181141Z-wp03-retrieval-fce7476e/`. High-risk RDD inspection blocked; separate execution unavailable.
- [ ] T17 (S11, S13) — WP-04 protected graph with maintained saver: exact public checks 12/12 at `2e2f5a4e` (`ab399dd5..2e2f5a4e`); see `evidence/unblock/wsl2/20261126T180154Z-wp04-approval-2e2f5a4e/`. Independent check static only; high-risk RDD inspection blocked. Local approval tests establish the executable basis for T9.
- [ ] T9 (S11, S13) — Local executable evidence complete: exact `76627605..0ee9d7b1`, 403 source lines, 20/20; retain all six attempts in `303a149b`. Separate static check ran zero tests. High-risk RDD due; exact INSPECT ready but START rejected `intendedUntracked`. Review and independent executable proof remain open.
- [ ] T6 (S12, S13) — WP-06 `BLOCKED` / `NOT RUN`; component prerequisites executable, prerequisite RDD work units unresolved. See `docs/changes/core-runtime-validation/WP-06_INTEGRATION_BLOCKER.md`. Await human disposition without bypass.
- [x] T10 (S7, S13, S14) — Consolidated Apply handoff `08cb2bab` (185 lines, nine English reports), indexed from `docs/changes/core-runtime-validation/APPLY_REPORT.md`. Structural checks passed; stopped before Verify and Archive.

## Log

### L1 — Apply authorization and checkpoint (human, verbatim)

# GTR-AI — Core Runtime Validation — Apply Authorization

## Decision

Research is approved.

You are authorized to enter the local WSL2 Apply phase for `core-runtime-validation`, subject to the scope, conditions, and authorization boundaries defined below.

## 1. Authorized scope

You are authorized to:

- Create the local branch `spike/core-runtime-validation` from the approved main baseline.
- Create isolated experimental workspaces and Git worktrees.
- Persist the completed Research dossier in the repository.
- Prepare the experimental dependency manifests and lockfiles.
- Install explicitly pinned dependencies from the public npm registry.
- Execute previously reviewed and explicitly permitted dependency installation scripts.
- Implement experimental source code and automated tests.
- Execute approved local experiments.
- Collect, inspect, and retain experimental evidence.
- Create local commits on the experimental branch.

The following work packages are authorized within the local WSL2 scope:

- WP-01 — Platform Foundation.
- WP-02 — Pi Runtime Recovery.
- WP-03 — SQLite Persistence.
- WP-04 — LangGraph Workflow Runtime.
- WP-06 — Minimal Integrated Runtime Experiment, conditional on prerequisite validation.

WP-05 remote CI execution remains unauthorized.

## 2. Experimental dependency baseline

The proposed experimental versions are approved for investigation, not production adoption:

- Node.js 24.22.3.
- Pi Coding Agent SDK 1.6.1.
- @types/node 24.19.4.
- better-sqlite3 12.11.1 as the first common-binding candidate.
- LangGraph and its SQLite checkpoint saver according to the reviewed compatible dependency baseline.

Confirm exact package identities, integrity, runtime compatibility, licenses, and transitive dependencies before installation.

Do not force dependency overrides to bypass incompatible version requirements.

Do not modify historical manifests or lockfiles.

Any material dependency substitution must be justified and reported before adoption.

## 3. Mandatory workspace conditions

Execute the experimental laboratory on the native WSL2 Linux filesystem.

Do not use a mounted Windows filesystem as the default experimental workspace.

Mounted-filesystem experiments are permitted only as controlled comparisons for the Pi timeout investigation.

Keep Windows and Linux dependency installations separate.

Record filesystem type, actual workspace location, runtime versions, and operating system metadata.

Preserve existing user changes and interrupted worktrees.

## 4. Research dossier persistence

Persist the completed English-language Research deliverables under the existing SDD artifact convention or:

`docs/changes/core-runtime-validation/`

Include:

- RESEARCH.md
- PROPOSAL.md
- SPEC.md
- DESIGN.md
- TASKS.md
- ACCEPTANCE_MATRIX.md

Retain the approved Research findings, assumptions, alternatives, constraints, and acceptance criteria.

Do not rewrite Research findings retroactively to match subsequent experimental outcomes.

## 5. Mandatory intermediate checkpoint

Execute WP-01 first.

Before advancing to WP-02, WP-03, or WP-04, produce an intermediate platform validation report containing:

- Exact resolved dependency versions.
- Clean installation results.
- Frozen lockfile installation results.
- TypeScript strict-mode typechecking results.
- Compiled code execution results.
- Native dependency loading results.
- pnpm workspace validation results or explicit blockers.
- Dependency-tree results.
- License inventory.
- SBOM.
- Install-script review.
- Integrity verification.
- Known vulnerabilities.
- Outstanding system prerequisites.
- Actual execution duration and resource consumption.

STOP at this checkpoint and present the results in Spanish.

Request human approval before proceeding with the remaining work packages.

Do not conceal failed or blocked platform criteria.

## 6. Pi runtime requirements

Investigate the timeout using isolated, individually observable stages.

Do not resolve the timeout merely by increasing the timeout budget.

Use bounded diagnostics, process supervision, partial output capture, and clean session disposal.

Distinguish SDK import, session-manager construction, agent-session creation, runtime execution, and process termination.

Use the real Pi runtime with deterministic simulated model responses where supported.

No real provider inference is authorized.

Do not claim effective tool restriction or sandbox enforcement without executable negative tests.

## 7. SQLite persistence strategy

Evaluate better-sqlite3 12.11.1 as the first common-binding candidate.

Verify the actual resolved dependency tree to establish whether duplicate better-sqlite3 installations have been eliminated.

A common binding version does not require sharing a database file or connection between independent persistence responsibilities.

Retain node:sqlite as an alternative.

Do not implement a custom LangGraph checkpoint saver unless existing maintained alternatives have been demonstrated insufficient and the change has been separately approved.

Preserve SPIKE-ADR-01 as a candidate.

## 8. LangGraph and integration requirements

Preserve the previously defined acceptance criteria for:

- Durable checkpoints.
- Revision-bound approvals.
- Artifact digest validation.
- Concurrent decisions.
- Crash and replay behavior.
- Cancellation.
- Operation reconciliation.
- Durable final completion.

Use an independent local failure domain for external side-effect simulations.

WP-06 may proceed only when its required Pi, SQLite, and LangGraph prerequisites have sufficient executable evidence.

Otherwise, classify WP-06 as BLOCKED and explain the dependency.

Do not mark SPK-020 complete.

## 9. Installation and security boundaries

Only previously reviewed dependency installation scripts are authorized.

Do not automatically download native binaries from additional external sources.

If an installation script requires a binary download from a source outside the approved npm registry, STOP and request authorization.

System-level package installation is not authorized.

If pnpm, make, compilers, Python build tooling, or other system prerequisites are missing, report the exact requirement, justification, proposed version, installation command, and expected impact.

Do not silently expand the authorization scope.

Do not access or expose existing provider credentials.

Do not disable TLS validation.

## 10. Explicitly unauthorized operations

The following operations remain unauthorized:

- System package installation.
- Global package installation.
- Additional external binary sources.
- Native Windows experiments.
- Native macOS experiments.
- GitHub Actions workflow changes.
- Hosted CI execution.
- Remote Git pushes.
- Pull Request creation.
- Artifact publication.
- Paid model inference.
- Subscription-consuming provider calls.
- Other real provider calls.
- Production implementation.
- Production technology selection.
- Changes to accepted ADR statuses.
- Destructive cleanup.
- Git history rewriting.
- Pull Request merging.

Request separate approval if any of these operations becomes necessary.

## 11. Evidence requirements

Preserve all original acceptance criteria.

Record actual execution evidence with source commit, exact versions, commands, timestamps, exit codes, raw logs, and limitations.

Use canonical evidence directories and scoped SHA-256 manifests.

Preserve failed experiments and blocked outcomes.

Do not fabricate or reconstruct missing successful execution logs.

Do not commit generated databases, node_modules, credentials, or experimental workspaces.

Use independent verification in the subsequent Verify phase.

## 12. Resource budget

The Research resource estimates are accepted as planning assumptions, not measured guarantees.

Target zero inference calls.

Keep all experimental executions bounded.

Report unexpected resource consumption or material deviations from the proposed scope.

Do not consume hosted CI resources.

## 13. Phase control

Research: APPROVED.

Apply: AUTHORIZED — local WSL2 scope only.

Intermediate WP-01 checkpoint: MANDATORY HUMAN REVIEW.

Verify: NOT AUTHORIZED.

Archive: NOT AUTHORIZED.

Remote publication: NOT AUTHORIZED.

Production implementation: NOT AUTHORIZED.

After the intermediate checkpoint is approved, continue only with the remaining authorized local work packages.

At the end of Apply, present the consolidated implementation report, evidence, acceptance matrix, unresolved findings, and recommended next actions.

STOP and request explicit approval before entering Verify.

Communicate with the human engineer in Spanish.

Maintain all technical artifacts, source code, reports, and commits in English.

Proceed with WP-01

### L2 — Local platform checkpoint

Research was preserved in `b7a14591`; the installed fixture used `e85b32ac` and the 224-entry verified npm lock. Script-disabled clean/frozen installs, strict TypeScript, seven ESM imports, built-in SQLite with sqlite-vec, and scoped pnpm workspace checks passed. The first inspection and pnpm bootstrap failures and the native addon failure are preserved, not replaced. At that checkpoint, the native `better-sqlite3` build was blocked by missing Make. Native review input validation had failed. No WP-02, WP-03, WP-04, WP-06, CI or independent SDD Verify work started.

### L3 — Human-installed prerequisite and offline follow-up

Human confirmation (verbatim): `this is tue output make    4.3-4.1build2`

The exact Make package was verified. One offline Node-gyp build exited 0 in 47.57 s; the native smoke exited 0 with exact `{"sqlite":"3.53.2"}` stdout and empty stderr. The original failed probe and non-interactive `sudo` failure remain in evidence. Native RDD had also returned `identity-mismatch`; it produced no review result. No later package was started. The refreshed local checkpoint awaited explicit human approval.

### L4 — WP-01 checkpoint approval and continuation (human, verbatim)

# GTR-AI — WP-01 Checkpoint Approval and Core Runtime Continuation

## 1. Human decision

The refreshed WP-01 local platform checkpoint is APPROVED within its documented limitations.

The evidence reported in commit `9d73af9d` is accepted as sufficient to proceed with the remaining authorized local WSL2 experiments.

This approval does not constitute:

- Full validation of SPK-001.
- Independent Verify approval.
- RDD review approval.
- Production dependency approval.
- Cross-platform compatibility approval.
- Acceptance of SPIKE-ADR-01.
- Authorization for production implementation.

## 2. Authorized work packages

Proceed with:

- WP-02 — Pi Runtime Recovery.
- WP-03 — SQLite Persistence.
- WP-04 — LangGraph Workflow Runtime.

WP-06 — Minimal Integrated Runtime Experiment is authorized only if the required prerequisites have sufficient executable evidence.

WP-05 remote CI execution remains unauthorized.

Preserve all original specifications, acceptance criteria, security boundaries, and evidence requirements from the Core Runtime Validation Master Prompt and the previous Apply Authorization.

## 3. Accepted experimental platform baseline

Continue using the experimentally resolved baseline:

- Node.js 24.22.3.
- npm 11.19.1.
- TypeScript 7.0.2.
- @types/node 24.19.4.
- pnpm 12.23.0.
- @earendil-works/pi-coding-agent 1.6.1.
- @langchain/core 1.5.1.
- @langchain/langgraph 1.7.5.
- @langchain/langgraph-checkpoint-sqlite 1.1.1.
- better-sqlite3 12.11.1.
- sqlite-vec 0.1.9.
- Zod 4.6.7.

These versions remain experimental.

Preserve the existing exact dependency pins and frozen lockfile.

Do not upgrade, substitute, or override dependencies without a documented technical reason and the required authorization.

## 4. WP-01 residual requirements

Retain the following as open follow-up items:

- Native Windows x64 validation.
- Native Linux validation outside WSL2.
- Native macOS ARM64 validation.
- Automatic offline pnpm bootstrap.
- Reproducible native addon build automation.
- Independent verification.
- Evaluation of deprecated or unmaintained transitive dependencies.

Preserve the original failed installation and native loading evidence.

Do not replace historical failures with the successful follow-up results.

Reuse the approved offline native compilation procedure when required.

Do not enable the default external binary download path.

Any repeated native build must be attributable to a specific experimental need and remain within the previously authorized local compilation and resource boundaries.

## 5. WP-02 — Pi Runtime Recovery

Prioritize WP-02.

The successful isolated SDK import narrows the investigation but does not establish the root cause of the original timeout.

Continue the staged diagnostics:

1. Direct Node.js startup.
2. Package resolution.
3. SDK import.
4. SessionManager construction.
5. Agent session configuration.
6. Agent session creation.
7. Deterministic simulated model transport.
8. Actual runtime task execution.
9. Tool execution.
10. Session disposal.
11. Normal process termination.

Record independently observable timestamps, partial output, exit status, signals, and timeouts.

Compare native WSL2 filesystem behavior against the original mounted-filesystem execution only where required and feasible.

If the original timeout cannot be reproduced, document that outcome explicitly. Do not present an unconfirmed filesystem hypothesis as an established root cause.

Validate the real Pi SDK lifecycle using deterministic simulated model responses.

The actual runtime, session lifecycle, event handling, and tools must not be mocked.

Include:

- Structured task submission.
- Structured agent results.
- Streaming events.
- Cancellation.
- Session persistence and resume.
- Allowed tool execution.
- Denied tool execution.
- Controlled filesystem boundary tests.
- Error propagation.
- Bounded execution.
- Resource cleanup.

Use isolated configuration directories and synthetic repositories.

No real inference or provider authentication is authorized.

Do not claim effective sandboxing unless the tested security boundary genuinely enforces it.

Keep unsupported capabilities explicitly open.

## 6. WP-03 — SQLite Persistence

Use `better-sqlite3@12.11.1` as the first common-binding candidate.

The successful native build and single resolved dependency are favorable evidence, but they do not establish full persistence compatibility.

Validate:

- FTS5 with better-sqlite3.
- sqlite-vec loading with better-sqlite3.
- Integer-compatible vector insertion.
- Nearest-neighbor retrieval.
- File-backed database behavior.
- Schema migrations.
- Failed migration recovery.
- WAL.
- Cross-process concurrency.
- Busy-timeout and contention handling.
- Crash recovery.
- Integrity checks.
- Backup and restore.
- Project-scoped retrieval and negative isolation tests.
- Compatibility with the actual LangGraph checkpoint saver.

Compare native node:sqlite where useful against equivalent workloads.

Do not assume that one dependency version requires sharing a database file or connection.

Keep runtime data and workflow checkpoint responsibilities logically separated.

Use reproducible benchmarks with raw observations and explicit workload definitions.

The previously reported SQLite-vector successes must be reproduced with committed raw evidence.

Preserve SPIKE-ADR-01 as Candidate.

Do not introduce a custom checkpoint saver without separate authorization.

## 7. WP-04 — LangGraph Workflow Runtime

Proceed after the required SQLite checkpoint prerequisites have sufficient evidence.

Validate the actual LangGraph runtime using the maintained SQLite checkpoint saver and the approved experimental dependency baseline.

Reproduce the corrected approve and reject cases from independent processes.

Extend the experiments to cover:

- Persistent checkpoints.
- Protected phase transitions.
- Process termination and resume.
- Unexpected crashes.
- Replay behavior.
- Duplicate requests.
- Concurrent approvals.
- Revision-bound approval.
- Artifact digest validation.
- Incorrect workflow and phase rejection.
- Stale approval rejection.
- Cancellation.
- Bounded rework.
- Durable final completion.

Approval enforcement must be demonstrated through executable negative tests.

Preserve the SPIKE-ADR-06 and SPIKE-ADR-07 principles.

Use an independent local mock service or failure domain when evaluating external operation reconciliation.

Test known success, known failure, and unknown outcomes.

Reconcile uncertain outcomes before retry.

Fail closed where reconciliation is inconclusive.

Do not claim exactly-once behavior without a supporting external contract and executable evidence.

## 8. WP-06 — Conditional integration experiment

Execute WP-06 only if the relevant Pi, SQLite, and LangGraph prerequisites have sufficient executable evidence.

Use the actual foundational libraries to demonstrate the smallest integrated runtime flow.

Include:

- A synthetic task.
- Real Pi agent runtime execution.
- Deterministic simulated model responses.
- Structured agent results.
- Persistent workflow checkpoints.
- Explicit approval gates.
- Process termination and recovery.
- Rejected approval behavior.
- Durable final state.
- Retrieval of the persisted result.

If any mandatory prerequisite is missing, classify WP-06 as BLOCKED and explain why.

Do not close SPK-020 based on this limited integration experiment.

## 9. Receipt-Driven Development and Gentle AI

Preserve the existing RDD governance mechanism.

The previous `identity-mismatch` and the accumulated-branch review target remain unresolved review limitations.

This checkpoint approval is not an RDD review receipt and does not authorize bypassing review enforcement.

Organize subsequent experimental work into independently attributable work units with clear commit boundaries.

Before requesting a review:

- Identify the exact work unit.
- Confirm the review target identity.
- Confirm the relevant revision or digest.
- Ensure the review scope matches the intended change.
- Preserve the associated evidence and lineage.

Do not claim that a review was executed, accepted, or completed unless the actual review mechanism reports that outcome.

Do not fabricate review receipts or consent.

If RDD prevents progression, report the exact blocker and request a human decision.

Do not silently disable the review mechanism.

## 10. Repository and execution governance

Continue on the existing local branch:

`spike/core-runtime-validation`

Preserve the approved baseline and completed WP-01 commits.

Use isolated worktrees or disposable experimental copies where appropriate.

WP-02 and WP-03 may execute in parallel if their file ownership and runtime state are independent.

WP-04 must respect the persistence prerequisites.

WP-06 remains conditional.

Do not allow parallel agents to modify the shared dependency manifest or lockfile concurrently.

Do not modify historical evidence or archive manifests.

Retain failed experiments, compiler warnings, blocked outcomes, and raw execution logs.

Create local work-unit commits with attributable evidence.

## 11. Evidence and resource requirements

Maintain the previously approved evidence contract.

For every experiment, record:

- Exact source revision.
- Environment metadata.
- Dependency and lockfile identity.
- Commands.
- Start and end timestamps.
- Duration.
- Standard output and standard error.
- Exit status.
- Termination signal.
- Timeout status.
- Assertion results.
- Raw measurements.
- Limitations.

Use canonical evidence directories and independent SHA-256 manifests.

Review evidence for credentials and sensitive information before committing.

Preserve the distinction between:

- Actual runtime behavior.
- Simulated model transport.
- Reported results.
- Reproduced results.
- Independently verified results.

Use bounded experiments.

Avoid unnecessary dependency reinstallations and native rebuilds.

Reuse existing validated artifacts where appropriate, without weakening reproducibility.

## 12. Authorization boundaries

The following operations remain unauthorized:

- Additional system package installation.
- Global package installation.
- Unapproved external binary downloads.
- Real provider inference.
- Provider credential access.
- Native Windows or macOS execution.
- GitHub Actions workflow changes.
- Hosted CI execution.
- Remote Git pushes.
- Pull Request creation.
- Artifact publication.
- Production implementation.
- Production dependency selection.
- Changes to accepted ADR statuses.
- Destructive cleanup.
- Git history rewriting.
- Pull Request merging.

The previously approved Make installation does not grant authorization for additional system packages.

Request separate approval for operations outside the existing authorization scope.

## 13. Apply completion and mandatory stop

After executing the remaining authorized local work packages, prepare the consolidated English-language Apply deliverables.

Include:

- WP-02 Pi diagnostic report.
- WP-03 SQLite persistence report.
- WP-04 LangGraph workflow report.
- WP-06 integration report or explicit blocker.
- Updated acceptance matrix.
- Benchmark report.
- Security observations.
- Evidence manifests.
- Exact experimental commits.
- RDD review disposition.
- Unresolved architecture risks.
- Recommended next actions.

Present the consolidated findings in Spanish.

Do not perform independent Verify automatically.

Do not enter Archive.

Do not modify accepted ADR statuses.

STOP and request explicit human approval before entering Verify.

## 14. Current phase control

Research: APPROVED.

WP-01 local checkpoint: APPROVED WITH DOCUMENTED LIMITATIONS.

WP-02: AUTHORIZED.

WP-03: AUTHORIZED.

WP-04: AUTHORIZED SUBJECT TO PREREQUISITES.

WP-06: CONDITIONALLY AUTHORIZED.

WP-05 remote CI: NOT AUTHORIZED.

Independent Verify: NOT AUTHORIZED.

Archive: NOT AUTHORIZED.

Remote publication: NOT AUTHORIZED.

Production implementation: NOT AUTHORIZED.

Proceed with the remaining authorized local Apply work packages.

### L5 — Initial work-unit routing

The approval and scope record is isolated in `eb40dd6e` (review boundary `9d73af9d..eb40dd6e`; no delivery authorized). The RDD inspection of `sha256:d96903360926a616d6f2cd40aad606271faa702e5292366ea41deb2893c828e5` offered START on the accumulated change from `2c7f74c1`, so no START or consent was submitted. The separate initial WP-02 (T11) and WP-03 (T12) source surfaces share only the read-only WP-01 dependency fixture; each has separate disposable state. No package or native rebuild is expected for either unit.

### L6 — Initial WP-03 result

At `d8248978`, the retained exact-revision run passed 3/3 public contracts. `bcac3689` retains raw logs and scoped checksums, including failures. `better-sqlite3@12.11.1` (SQLite `3.53.2`) and Node `24.22.3` (SQLite `3.54.1`) both loaded sqlite-vec `v0.1.9` and returned nearest IDs `[1,2]`; invalid IDs left the state unchanged. No disk or saver claim follows. T13 (saver prerequisite) and T14 (disk schema/migrations/restore) can proceed independently in different paths with separate databases; WP-04 waits for T13.

### L7 — Initial WP-02 result and proof gaps

The real SDK created/disposed an isolated session and exited normally on direct ext4, with 17 ordered markers. The separate public self-test passed 3/3, including expected synthetic partial-output/timeout and exit-7 cases. Original timeout unreproduced in this run, no filesystem attribution. Independent Apply execution was unavailable (370 MiB external fixture, 256 MiB verifier limit, incompatible environment rules); static readback only. Exact-source RDD assessment is high (guard/config risk), review due. Inspect rejected abbreviated base and then intended-untracked combinations for the full exact base; no valid START, consent, or receipt. Keep this slice open; no disabling or substituting an accumulated review target.

### L8 — WP-03 maintained saver and disk contract evidence

T13 confirmed the same SQLite constructor and exact checkpoint round trip across three independent processes, including unchanged data on a wrong-thread query. T14 passed on both bindings: WAL, rollback, recovered migration, backup including committed WAL, integrity, and isolated restore. The maintained saver now meets the executable local prerequisite for WP-04; RDD review of the exact T13 slice is due but START is unavailable (`intendedUntracked` rejected; fresh ordinary run rejects empty `lineageId`). This is not a receipt. No progression into delivery or Verify is authorized.

### L9 — Exact local results for T15, T16 and T17

The parent executed the three source-only commits before advancing HEAD. T15 passed 5/5 public checks with the real Pi SDK and simulated transport; T16 passed 4/4 SQLite cross-process checks; T17 passed 12/12 real LangGraph/maintained saver approval checks. Separate technical Apply checks were static only (370 MiB external fixture, 256 MiB maximum, external fixture not accepted). Each canonical manifest identifies original data and derives no gate completion from the static check. T15 reached an exact RDD target, but START rejected `intendedUntracked`; T16 and T17 stopped at INSPECT (`inspect-untracked-scope-invalid`). No lineage/consent/receipt for these three slices. Complete T5, T8 and T9 before deciding whether WP-06 can run.

The branch has 22,884 authored changed lines (excluding lock files) across 15 commits as of `9e49758b`, before these raw evidence commits. Source boundaries for T17, T16 and T15 are recorded above. The accumulated target is not an eligible work unit; delivery slicing is deferred until explicitly authorized. Nothing was published.

### L10 — WP-03 project retrieval and benchmark

T8 source boundary `3fdca266..fce7476e` (245 authored lines). Both pinned SQLite paths rejected JS Numbers for INTEGER vec0 partition keys and rejected KNN with secondary ordering; those retained setup failures do not count as RED. Once setup ran, the parent reproduced six assertion failures (wrong-project top-three and missing benchmark samples); scoped FTS/vec0 and bounded samples passed 7/7, including on the exact commit. Both local paths used the same synthetic inputs (256 rows, 20 measured pairs each). This proves returned-row scoping, not authorization or isolation from shared FTS corpus statistics. Exact RDD inspection stopped with `inspect-untracked-scope-invalid`; no lineage, consent or receipt. The high-risk work unit remains open for RDD; its local executable evidence does not by itself authorize WP-06.

### L11 — Pi scoped tool loop

T5 (`2a53b96f..9b74837e`, 406 authored lines) ran five exact-revision tests against the real Pi runtime and simulated model, including scoped read, denied unregistered write, denied synthetic peer paths and tool error propagation. Parents observed natural exit after disposal. Historical timeout unreproduced, no equivalent controlled mounted fixture; no sandbox or race-safety claim. Exact RDD INSPECT stopped with `inspect-untracked-scope-invalid`; no lineage, consent or receipt. T5 and T8 yield local executable proof; T9 still gates the WP-06 decision. Before the T5 evidence commit the accumulated branch reached 51,970 authored changed lines (excluding lock files, including retained evidence) in 21 commits at `9b74837e`; preserve exact slice boundaries, no delivery was authorized.

### L12 — WP-04 replay and the WP-06 decision

T9 exact source `76627605..0ee9d7b1` (403 lines, seven files) passed 20/20 in the parent Apply run; `303a149b` retains the exact run plus five worker attempts and independent scoped checksums. The initial 0/17 was a setup failure, not per-rule RED; a subsequent behavioral RED was 16/19. The separate static checker did not execute and identified incomplete per-attempt attribution under a second crash. The exact high-risk (item 4) RDD target `sha256:06196699ffa7b038b6044ac55234a6235611c6b90c2cd5116e7c3c32d8c5a634` matched at INSPECT, but START rejected `intendedUntracked`. No lineage, consent, review, or receipt. The 64,318 authored changed lines across 24 commits as of `303a149b` include retained evidence; neither the whole branch nor the evidence commit substitutes for the exact source slice. WP-06 is held `BLOCKED` on prerequisite review governance, not for lack of local component execution. No integrated execution or SPK-020 closure.

### L13 — Apply handoff and mandatory stop

Documentation-only slice `303a149b..08cb2bab` adds nine English reports (185 lines), including the Apply acceptance overlay, the evidence/RDD index, and the explicit WP-06 blocker. Structural verification passed (51 relative links/anchors, 23 commit IDs and direct source boundaries, the new T9 scoped checksum manifest, and unchanged frozen Research, pins, archive, and ADR registry). No additional runtime claims are introduced by this slice. Local execution and separate static checks are attributed separately. The branch is not a review candidate or a delivery authorization. Formal Verify requires an explicit human decision; Archive and publication remain unauthorized.
