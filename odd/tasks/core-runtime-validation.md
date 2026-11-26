# Core Runtime Validation
Local WSL2 Apply on `spike/core-runtime-validation` from `2c7f74c1453474fde276581c656c17f5d8aa8197`. Current boundary: WP-01 only, then mandatory human review.

## Specs

- S1: “Persist the completed English-language Research deliverables under the existing SDD artifact convention or: `docs/changes/core-runtime-validation/`” and “Do not rewrite Research findings retroactively to match subsequent experimental outcomes.” Required: `RESEARCH.md`, `PROPOSAL.md`, `SPEC.md`, `DESIGN.md`, `TASKS.md`, `ACCEPTANCE_MATRIX.md`.
- S2: “Confirm exact package identities, integrity, runtime compatibility, licenses, and transitive dependencies before installation.” “Do not force dependency overrides to bypass incompatible version requirements.” “Do not modify historical manifests or lockfiles.” Node.js 24.22.3, Pi Coding Agent SDK 1.6.1, @types/node 24.19.4, better-sqlite3 12.11.1 as the first common-binding candidate; reviewed LangGraph/saver baseline. “Any material dependency substitution must be justified and reported before adoption.”
- S3: “Execute the experimental laboratory on the native WSL2 Linux filesystem.” “Record filesystem type, actual workspace location, runtime versions, and operating system metadata.” “Preserve existing user changes and interrupted worktrees.”
- S4: “Only previously reviewed dependency installation scripts are authorized.” “Do not automatically download native binaries from additional external sources.” “If an installation script requires a binary download from a source outside the approved npm registry, STOP and request authorization.” “System-level package installation is not authorized.” “Do not access or expose existing provider credentials.” “Do not disable TLS validation.”
- S5: “Execute WP-01 first.” Report “Exact resolved dependency versions”, “Clean installation results”, “Frozen lockfile installation results”, “TypeScript strict-mode typechecking results”, “Compiled code execution results”, “Native dependency loading results”, “pnpm workspace validation results or explicit blockers”, “Dependency-tree results”, “License inventory”, “SBOM”, “Install-script review”, “Integrity verification”, “Known vulnerabilities”, “Outstanding system prerequisites” and “Actual execution duration and resource consumption”. “STOP at this checkpoint and present the results in Spanish.” “Request human approval before proceeding with the remaining work packages.”
- S6: “Record actual execution evidence with source commit, exact versions, commands, timestamps, exit codes, raw logs, and limitations.” “Use canonical evidence directories and scoped SHA-256 manifests.” “Preserve failed experiments and blocked outcomes.” “Do not commit generated databases, node_modules, credentials, or experimental workspaces.”
- S7: “After the intermediate checkpoint is approved, continue only with the remaining authorized local work packages.” WP-02 real Pi and simulated responses only, WP-03 binding alternatives with ADR-01 candidate, WP-04 durable approvals/reconciliation; “WP-06 may proceed only when its required Pi, SQLite, and LangGraph prerequisites have sufficient executable evidence.” “STOP and request explicit approval before entering Verify.”

## Tasks

- [x] T1 (S1, S3) — Persist and structurally check the approved Research dossier; delegated documentation worker; six section bodies verified against the frozen Research packet; commit in this work unit.
- [ ] T2 (S2–S5) — Implement the exact-pin platform harness and focused public checks; bounded platform worker; commit pending.
- [ ] T3 (S2–S6) — Resolve/review/install and record WP-01 results; platform execution and supply-chain verification; commit pending.
- [ ] T4 (S5, S7) — Human review of the WP-01 checkpoint; no continuation without explicit authorization; no commit.
- [ ] T5 (S7) — Implement WP-02, WP-03, and WP-04 only after the checkpoint; bounded Apply delegation; commit pending.
- [ ] T6 (S7) — Run or mark WP-06 blocked and present Apply report before Verify; bounded Apply delegation; commit pending.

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
