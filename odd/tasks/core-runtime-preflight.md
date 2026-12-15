# Independent runtime preflight and OSS readiness
Continuation of `core-runtime-validation` on `spike/core-runtime-validation`; accepted input commit `b5d0eb565afe9fb1f10ade7eab0a3d7bce2edb30`, tree `0784de123ae3a7e8da79eb9d71587e0a81869e00`.
Local orchestration record; no new SDD change, publication, provisioning, or execution authority.

## Specs

- S1 — “PREP-F01: Identify how the required external CPU, memory, process, disk, and wall-clock limits will be provisioned and enforced.” “Provide the actual operator commands and identify which operations require owner privileges.”
- S2 — “PREP-F02: Determine whether the fixture validator's regular-file hardlink restriction is compatible with legitimate node-gyp output. Historical better-sqlite3 build outputs included two addon paths referring to the same inode.” “Do not indiscriminately allow hardlinks or weaken containment.”
- S3 — “PREP-F03: Add an explicit assertion for Node ABI 137 in the preparation checks.” “PREP-F04: Preserve offline cache completeness as an execution-time condition. Do not claim successful offline installation before it occurs.”
- S4 — “Prefer a separately provisioned WSL2 environment if the required isolation can be demonstrated.” “Use a separate Linux VM if WSL2 cannot provide the required isolation.” “Preserve the distinction between PREPARED_PENDING_ADMISSION and ADMITTED.”
- S5 — “Never print suspected secret values in chat, reports, commits, or Pull Request descriptions.” “Prepare a sanitized publication scope that could be placed on a separate publication branch without rewriting the existing experimental branch.” “Explicitly account for shared-base history: a new branch based on main does not remove inherited reachable objects.”
- S6 — “Prepare a separate, small work-package proposal named:” `oss-01-licensing-and-publication-readiness`. “Do not initiate a new SDD change or implement licensing files until the owner authorizes OSS-01.”

## Tasks

- T1 (S2–S3) — Narrow preparation corrections and focused checks; route: parent + independent static verifier (Risk: item 2); checked; local commit `7f36cd22637c4e464e2058dc483c95a680b51233`.
- T2 (S1, S3–S4) — Operator provisioning and A1 checklist; route: parent; local documents syntax/identity checked; no environment changes or execution; no commit.
- T3 (S5–S6) — Private publication disposition, sanitized scope, and OSS-01 proposal; route: parent; proposal and handoff verified; no publication branch or licence implementation; no commit.

## Log

### L1 — Human request (verbatim)

~~~~markdown
# GTR-AI — Independent Runtime Preparation and Open Source Readiness

## 1. Human decision

The latest local remediation checkpoint has been reviewed and accepted within its documented limitations.

Preserve the current source baseline:

`b5d0eb565afe9fb1f10ade7eab0a3d7bce2edb30`

Expected tree:

`0784de123ae3a7e8da79eb9d71587e0a81869e00`

The reported eight local work-unit commits, 27 passing synthetic contracts, syntax checks, and independent static review are accepted as preliminary remediation evidence.

They do not constitute independent component reproduction, integration validation, or formal Verify.

RDD remains retired. Do not investigate or invoke RDD.

Development Tooling Independence and MIT licensing remain accepted project decisions.

## 2. Preserve completed work

Continue the existing SDD change:

`core-runtime-validation`

Preserve:

- All eight new local commits.
- Historical component evidence.
- Original experimental probes and assertions.
- Existing dependency pins.
- The independent static review findings and their corrections.
- Existing experimental ADR statuses.

Do not restart Research or repeat completed portable-runner remediation.

SPIKE-ADR-01 and SPIKE-ADR-02 remain candidates.

## 3. Final independent preparation preflight

The reviewed preparation script has SHA-256:

`120d41a80a2e4abcb5edbdcc65f7169f6e6a67f3511a50b2cfb24040c973a47f`

The script passed independent syntax inspection but has not been executed.

Address the following narrowly scoped readiness questions:

- PREP-F01: Identify how the required external CPU, memory, process, disk, and wall-clock limits will be provisioned and enforced.
- PREP-F02: Determine whether the fixture validator's regular-file hardlink restriction is compatible with legitimate node-gyp output. Historical better-sqlite3 build outputs included two addon paths referring to the same inode.
- PREP-F03: Add an explicit assertion for Node ABI 137 in the preparation checks.
- PREP-F04: Preserve offline cache completeness as an execution-time condition. Do not claim successful offline installation before it occurs.

For PREP-F02, preserve the security objective. Do not indiscriminately allow hardlinks or weaken containment.

If a narrowly scoped script or validator correction is necessary, preserve the previous revision, add focused contract tests, and record the new source commit and script digest.

Do not introduce a custom verification framework.

Do not execute the preparation script, install dependencies, or compile native addons yet.

## 4. Independent execution environment

Prepare a concrete operator-facing provisioning procedure.

Prefer a separately provisioned WSL2 environment if the required isolation can be demonstrated.

Use a separate Linux VM if WSL2 cannot provide the required isolation.

Distinguish historical WSL2 reproduction from native Linux validation.

The procedure must establish:

- Independent operator and execution state.
- Exact immutable source revision.
- Reviewed input transport.
- No implementation-agent credentials or mutable fixture access.
- No host filesystem sharing or unintended interop.
- Network isolation.
- Exact Node, npm, native dependency, and toolchain identities.
- Enforced resource limits.
- Independent external supervision.
- Durable evidence retention.

Use the existing INDEPENDENT_PREPARATION.md contract as the basis.

Prefer standard operating-system and virtualization capabilities.

Do not create a new verifier framework or another extensive preparation abstraction.

Provide the actual operator commands and identify which operations require owner privileges.

Do not create the environment or change host configuration under this authorization.

## 5. Prepare the first controlled A1 execution

Produce the final minimal execution checklist, including:

- Exact approved source commit and tree.
- Preparation script SHA-256.
- Input transport manifest.
- Toolchain manifest.
- Frozen dependency lock.
- Operator and isolation preconditions.
- Actual launch command.
- Enforced resource limits.
- Expected admission evidence.
- Stop conditions.

Preserve the distinction between PREPARED_PENDING_ADMISSION and ADMITTED.

The operator, not the implementation agent, makes the final admission decision.

Do not execute A1 until the human owner approves the exact environment and input set.

After admission, request separate authorization for independent component reproduction.

## 6. Publication security disposition

Publication of the current experimental branch remains on hold.

Preserve the current branch and all historical evidence.

Review the existing private publication inventory and identify the minimum owner decisions needed for:

- Possible credentials in shared-base history.
- Private-network indicators.
- Personal account paths.
- Commit author metadata.
- Inherited archives.
- Raw historical logs.

Never print suspected secret values in chat, reports, commits, or Pull Request descriptions.

Distinguish confirmed secrets from heuristic indicators.

If a credential is confirmed active, recommend owner-controlled revocation or rotation.

Do not modify Git history, delete evidence, change credentials, or publish anything.

Prepare a sanitized publication scope that could be placed on a separate publication branch without rewriting the existing experimental branch.

Explicitly account for shared-base history: a new branch based on main does not remove inherited reachable objects.

Do not create the publication branch or transport the full experimental ancestry without approval.

## 7. OSS-01 — Open Source Licensing and Publication Readiness

Prepare a separate, small work-package proposal named:

`oss-01-licensing-and-publication-readiness`

The project owner has selected the MIT License, SPDX identifier MIT.

The proposed scope must include:

- Root LICENSE file.
- Copyright ownership and attribution confirmation.
- MIT metadata in owned package manifests.
- README licensing declaration.
- Third-party dependency license inventory.
- Required third-party notices and attribution.
- CONTRIBUTING.md.
- SECURITY.md.
- CODE_OF_CONDUCT.md where appropriate.
- Publication allowlist and security checklist.

Do not assume the project license grants redistribution rights over third-party artifacts.

Keep raw evidence, private bundles, npm caches, model artifacts, databases, and generated dependency trees out of the proposed publication scope.

Prepare the work-package proposal only.

Do not initiate a new SDD change or implement licensing files until the owner authorizes OSS-01.

## 8. Authorization boundaries

Authorized:

- Focused preparation preflight.
- Narrow corrections required by PREP-F02 and PREP-F03.
- Focused contract tests and syntax checks for those corrections.
- Attributable local commits for authorized corrections.
- Independent environment provisioning instructions.
- Final A1 execution checklist preparation.
- Private publication findings review.
- Sanitized publication scope proposal.
- OSS-01 work-package proposal.

Not authorized:

- RDD investigation or execution.
- Environment creation or host configuration changes.
- A1 execution.
- Dependency installations or native compilation.
- Independent component experiments.
- WP-06 implementation or execution.
- Formal Verify or Archive.
- Remote Git operations or publication.
- Pull Request creation.
- Credential changes.
- Git history rewriting.
- Destructive cleanup.
- Production architecture approval.
- ADR promotion.

Do not treat one authorization as permission for another operation.

## 9. Required next checkpoint

Provide a concise report containing:

1. Final source commit and preparation script identity.
2. Disposition of PREP-F01 through PREP-F04.
3. Concrete independent environment provisioning instructions.
4. Exact A1 execution command and prerequisites.
5. Remaining publication findings requiring owner decisions.
6. Proposed sanitized publication scope.
7. OSS-01 scope and acceptance criteria.
8. Exact authorization requests.

Focus on executable next steps rather than repeating historical diagnostics.

Present findings in Spanish.

Maintain source code, specifications, reports, tests, and commits in English.

Request approval for independent environment provisioning and the first controlled A1 execution.

STOP before executing those operations.

Proceed.
~~~~

### L2 — Baseline

Read-only Git and SHA checks matched the accepted commit, tree and script; two pre-existing local ODD notes were untracked, no index or tracked changes. Current host Node `v24.22.3`, Git `2.43.0`, WSL2 x86_64; registry not probed. No environment provisioning or runtime budget was consumed.

### L3 — Review and handoff

The historical build log shows three Make COPY pairs; archived output does not retain inode measurements. Synthetic cases exercised the exact two-link pairs, independent copies, unknown links, escaping paths and ABI match/mismatch. RED 0/4 (exit 1), then focused GREEN 11/11 (exit 0; existing fixture integrity contracts included), syntax and independent static S2–S3 passed. The strict fixture validator is unchanged. The committed script SHA-256 is `8f7258e0582dd20f23bed1f8ff0fb0405dfc4a34c823355a886ad740347a0385`; tree `80fcf020c2f82c4ff3ebb3cf4132083aaf99d368`. Four reviewed paths match the commit. The broad historical suite was not repeated under the focused authorization. Six operator shell blocks, checklist identity and private handoff hashes were checked without executing operator commands. Provisioning, actual manifests, private bundle recipient approval, offline installation, A1 execution and admission remain pending. The historical branch is HOLD; OSS-01 and the clean-root export are proposals only. No rights or credentials changed.
