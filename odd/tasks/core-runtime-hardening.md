# Core runtime hardening and independent review preparation
Branch `spike/core-runtime-validation`, initial HEAD `6911342a60c3045a1884541f6d6e77e6eb090d25`. Local orchestration record; not a publication artifact.
Preserved input: 27 modified tracked files and three untracked files. RDD configuration status: `effective=off`, `source=global` (read-only).

## Specs

- S1 — “The project owner has explicitly approved Development Tooling Independence as a permanent engineering principle for GTR-AI.” “Independent review and verification remain mandatory, but they must not depend on Gentle AI RDD.” “Preserve historical RDD failures and unresolved review dispositions as historical records. Do not fabricate receipts or retroactively classify those reviews as successful.”
- S2 — “Inspect and preserve the actual current state before modifying anything.” “Do not discard existing changes, rewrite history, delete historical evidence, or restart completed architecture experiments.” “Preserve all approved ADRs and dependency pins.” “SPIKE-ADR-01 and SPIKE-ADR-02 remain candidates.”
- S3 — “RUN-F01: Validate scratch-parent ownership, permissions, canonical paths, and exclusive workspace creation.” “RUN-F02: Validate internal symbolic links and reject escaping destinations.” “RUN-F03: Strengthen fixture identity and integrity validation.”
- S4 — “RUN-F04: Ensure external supervision records forced termination, timeout, and incomplete evidence.” “Preserve the original experiment probes, actors, child processes, and assertions.” “Run the relevant automated contract tests and syntax checks.” “Retain raw results, including failures.” “Create attributable local commits for coherent work units.”
- S5 — “A1-F01: Incorrect offline npm cache layout.” “A1-F02: Source and dependency manifest mismatch.” “A1-F03: Insufficient filesystem isolation.” “A1-F04: Premature successful admission status.” “A1-F05: Unsafe workspace initialization.” “A1-F06: Incomplete resource enforcement.” “A1-F07: Incomplete toolchain and native artifact validation.” “A1-F08: Incomplete input integrity and archive safety validation.” “Use exact source revisions and the existing frozen lockfile.” “Preserve the approved offline native compilation method.” “Prepare the corrected execution procedure and script for review.” “Do not execute the preparation script or install additional dependencies without separate approval.”
- S6 — “Design an independent verification process using a separate authorized agent, session, or human-operated environment.” “The implementation agent must not act as the sole verifier of its own work.” “Do not claim OS-enforced isolation when only procedural independence exists.” “Do not weaken the restrictions of any existing verifier tool.” “Do not initiate formal Verify yet.”
- S7 — “Prepare a Draft Pull Request proposal for the experimental branch.” “Before requesting publication authorization, inspect all commits and files that would become public.” “Do not publish private bundles or unreviewed logs.” “Do not push the branch or create the Draft Pull Request without explicit authorization.” “The MIT licensing decision remains approved. Repository licensing file changes will be handled in an explicitly authorized work package.”

## Tasks

- T1 (S2–S4) — Shared runner path, link, and fixture identity contracts; route: gentle-ai-worker; checked; commit `88f7ddb04f98d46cc84d43e57a4e93bff8a77271`.
- T2 (S2, S5–S6) — Operator-run offline preparation, admission and proposed reproduction; route: gentle-ai-worker; review draft checked, execution not authorized; commit `8989e12d07bf470691e80152dbce76a889fabb10`.
- T3 (S2–S4) — External supervision and integration across the ten existing runners; route: parent; synthetic contracts and independent static correction checked; commits `fcea013f5afa0f10b7acb11093fe908e673256ff`, `486855b587590c7e7c6fe97019d5126dd24a6e75`, `8124b03af23b6086e51b0f4cac496155ab54185e`, `c3f7fa470d1a42d2599b1c1d7a140c0ac9c00584`.
- T4 (S1–S6) — Independent static checks, controlled contracts, governance and remediation evidence, local units; route: parent plus gentle-ai-verify (Risk: item 2); checked, commits `91f57e80dbcd2f64a4fb1ceb0409f4c8069ae6f7`, `b5d0eb565afe9fb1f10ade7eab0a3d7bce2edb30`.
- T5 (S7) — Audit reachable publication history, local Draft PR proposal and exact handoff gates; route: parent; checked, publication HOLD; commit: not required for local review materials.

## Log

### L1 — Human request (verbatim)

~~~~markdown
# GTR-AI — RDD Retirement and Core Runtime Validation Continuation

## 1. Human decision

The project owner has explicitly approved Development Tooling Independence as a permanent engineering principle for GTR-AI.

Receipt-Driven Development (RDD) is no longer a mandatory development methodology or project-level quality gate.

The project owner will disable RDD through the supported Gentle AI configuration mechanism.

Confirm the effective configuration before proceeding. If RDD remains technically enforced, report the condition without bypassing the enforcement mechanism.

Stop all RDD recovery investigations.

Do not attempt additional ASSESS, INSPECT, START, consent, lineage recovery, or receipt generation operations.

Preserve historical RDD failures and unresolved review dispositions as historical records. Do not fabricate receipts or retroactively classify those reviews as successful.

## 2. Engineering governance

Continue using:

- Spec-Driven Development.
- Existing specialized SDD agents.
- Engram and selective context retrieval.
- Ponytail.
- SOLID, DRY, KISS, and YAGNI.
- Automated testing.
- Independent technical review.
- Reproducible runtime verification.
- Human approval at phase boundaries.
- Traceable source revisions and evidence.

Independent review and verification remain mandatory, but they must not depend on Gentle AI RDD.

GTR-AI is an open-source project under the MIT License.

The project must remain independently buildable, testable, reviewable, and verifiable regardless of the development agent framework used to implement it.

## 3. Preserve the current project state

Continue the existing SDD change:

`core-runtime-validation`

Working branch:

`spike/core-runtime-validation`

Last reported committed baseline:

`6911342a60c3045a1884541f6d6e77e6eb090d25`

The latest reported portable-runner candidate contains 27 modified tracked files and three untracked files.

Inspect and preserve the actual current state before modifying anything.

Do not discard existing changes, rewrite history, delete historical evidence, or restart completed architecture experiments.

Preserve all approved ADRs and dependency pins.

SPIKE-ADR-01 and SPIKE-ADR-02 remain candidates.

## 4. Complete portable-runner remediation

Resolve the previously identified findings:

- RUN-F01: Validate scratch-parent ownership, permissions, canonical paths, and exclusive workspace creation.
- RUN-F02: Validate internal symbolic links and reject escaping destinations.
- RUN-F03: Strengthen fixture identity and integrity validation.
- RUN-F04: Ensure external supervision records forced termination, timeout, and incomplete evidence.

Preserve the original experiment probes, actors, child processes, and assertions.

Limit changes to portability, security, reproducibility, and execution supervision.

Run the relevant automated contract tests and syntax checks.

Retain raw results, including failures.

Create attributable local commits for coherent work units.

Do not push changes.

## 5. Correct the independent preparation mechanism

The previous A1 preparation script is rejected for execution.

Address all previously identified findings:

- A1-F01: Incorrect offline npm cache layout.
- A1-F02: Source and dependency manifest mismatch.
- A1-F03: Insufficient filesystem isolation.
- A1-F04: Premature successful admission status.
- A1-F05: Unsafe workspace initialization.
- A1-F06: Incomplete resource enforcement.
- A1-F07: Incomplete toolchain and native artifact validation.
- A1-F08: Incomplete input integrity and archive safety validation.

Reconsider whether the existing A1 complexity remains necessary now that RDD is no longer mandatory.

Prefer the simplest independently reproducible execution mechanism that satisfies the established security and evidence requirements.

Do not create another custom verification framework if standard Git, npm, Node.js, shell tooling, and a separately provisioned environment are sufficient.

Use exact source revisions and the existing frozen lockfile.

Preserve the approved offline native compilation method.

Prepare the corrected execution procedure and script for review.

Do not execute the preparation script or install additional dependencies without separate approval.

## 6. Prepare independent verification

Design an independent verification process using a separate authorized agent, session, or human-operated environment.

The implementation agent must not act as the sole verifier of its own work.

The verification process must preserve:

- Immutable source revisions.
- Exact dependency identities.
- Independent installation and execution state.
- Appropriate filesystem and network isolation.
- Native build provenance.
- Raw execution evidence.
- Bounded resource consumption.
- Explicit failure and incomplete-evidence handling.

Do not claim OS-enforced isolation when only procedural independence exists.

Do not weaken the restrictions of any existing verifier tool.

Do not initiate formal Verify yet.

## 7. Prepare GitHub publication

Prepare a Draft Pull Request proposal for the experimental branch.

The proposal should enable independent source review of:

- WP-01 platform foundation.
- WP-02 Pi runtime.
- WP-03 SQLite persistence.
- WP-04 LangGraph workflow runtime.
- Portable-runner remediation.
- Experimental tests.
- Sanitized evidence.
- Architecture reports.

Before requesting publication authorization, inspect all commits and files that would become public.

Check for credentials, secrets, private registry information, sensitive paths, generated dependencies, runtime databases, private fixtures, npm caches, model artifacts, and third-party licensing obligations.

Do not publish private bundles or unreviewed logs.

Preserve historical evidence integrity.

Do not push the branch or create the Draft Pull Request without explicit authorization.

## 8. Restore the project focus

The remaining technical objective is to validate the integrated GTR-AI runtime.

The target sequence is:

1. Complete portable-runner hardening.
2. Establish an attributable source revision.
3. Obtain independent source review.
4. Prepare an independently reproducible execution environment.
5. Reproduce the component experiments.
6. Obtain explicit authorization for WP-06.
7. Execute the minimal Pi, SQLite, and LangGraph integration experiment.
8. Complete formal independent Verify.
9. Archive the approved results.
10. Continue with cross-platform validation and the remaining Architecture Spikes.

Do not spend additional development cycles recovering retired RDD workflows.

Do not mark SPK-020 complete based on component-level experiments.

## 9. Authorization boundaries

Authorized:

- Read-only repository and environment inspection.
- Portable-runner hardening.
- Relevant contract tests and syntax checks.
- Local work-unit commits.
- Development Tooling Independence decision documentation.
- Simplification and remediation of the independent preparation mechanism.
- Independent verification planning.
- Draft Pull Request preparation.
- Publication security and licensing assessment.

Not authorized:

- Further RDD operations.
- Fabricated historical review receipts.
- Unauthorized tooling enforcement bypass.
- Independent preparation script execution.
- Dependency installations or native rebuilds.
- Full experimental runner execution.
- WP-06 implementation or execution.
- Formal Verify.
- Hosted CI execution.
- Remote Git pushes.
- Pull Request creation.
- Archive.
- Production implementation.
- ADR status promotion.
- Destructive cleanup.
- Git history rewriting.
- Pull Request merging.

The MIT licensing decision remains approved. Repository licensing file changes will be handled in an explicitly authorized work package.

## 10. Required deliverables

Produce:

- Development Tooling Independence decision record.
- Portable-runner remediation report.
- Automated test results.
- Exact local source commits.
- Historical RDD disposition.
- Corrected or simplified independent preparation procedure.
- Actual preparation script, if required.
- Independent verification execution contract.
- Draft Pull Request proposal.
- Publication security and licensing checklist.
- Remaining technical blockers.

Avoid another extensive report about previously diagnosed RDD failures.

Focus on executable project outcomes.

## 11. Immediate instruction

Confirm that RDD has been disabled by the project owner.

Resume the existing core-runtime-validation change.

Complete the authorized portable-runner remediation, create attributable local commits, and prepare the simplest secure independent verification strategy.

Present the consolidated results in Spanish.

Maintain all technical artifacts, code, tests, reports, and commits in English.

Request explicit authorization for remote publication, independent environment execution, and subsequent runtime reproduction.

Do not automatically enter WP-06, Verify, or Archive.

Proceed.
~~~~

### L2 — Initial preservation

Read-only mode status confirmed global/effective `off`. Initial worktree recorded with patch, three untracked sources and manifest in a private temporary directory. No index changes and no operation on any historical review.

### L3 — Local contract checks and independent review scope

Final synthetic contracts: 27/27 passed. Nineteen Node and six Bash source files checked for syntax, plus the five wrapper preflight snippets and the documented Bash launch block. Frozen lock, original snapshot and reviewed source hashes checked. Earlier failures retained, including Bash-injected variables and the fixture mode test's inherited umask. Verified locally that there are ten adapters and five wrappers, with no original experiment executable or suite changes. The initial reviewed candidate is bound to SHA-256 manifest `7b8c6ba5ae77f556a9c9032ec098c7a188274f447760bcd2804b6bcb42c35531`. Preparation and runtime execution were not performed.

### L4 — Static review rejection and targeted correction

Independent review passed the static aspects of S1–S3 and S5–S6; S4 failed because vector, approval, and replay could lose captured suite streams on a throwing post-run fixture check. A read-only structural check reproduced this in all three adapters (exit 1). Moved persistence before the assertion, keeping failure fatal. Structural check then passed (exit 0), as did all three syntax checks. Exactly these three paths changed; the other 37 matched. Revised source manifest SHA-256: `2e11a1d5fc2839309f92e851d63c471f9bbd6815d2576166702db23d18205d90`. The focused independent static recheck passed S4/F1 on the revised scope; it did not execute any runner. The earlier failed review is retained.

### L5 — Exact local source attribution

Eight scope-checked commits succeeded on `spike/core-runtime-validation`. Final HEAD `b5d0eb565afe9fb1f10ade7eab0a3d7bce2edb30`, tree `0784de123ae3a7e8da79eb9d71587e0a81869e00`; all 41 committed blobs match reviewed source bytes plus the parent-authored remediation report. No staged or tracked modifications remain. Both local task notes remain untracked. Historical evidence, archive, ADRs, lock and original experiment executable/suite files are unchanged. No push, runtime, formal Verify, or Archive.

### L6 — Local publication assessment

The exact committed tip and cached local base `2c7f74c1453474fde276581c656c17f5d8aa8197` were checked: 40 reachable commits, 34 beyond base, 22,262 distinct blobs, 1,697 tip paths. Audit exited 0. The local Draft PR and private publication checklist are complete; status HOLD for reachable personal paths, shared-base archive/credential indicators requiring private review, and unresolved licence/notice obligations. No remote inspected or written. A private transport approval, independent preparation/admission, later component reproduction and any remote publication remain separate decisions. WP-06, formal Verify and Archive were not initiated.
