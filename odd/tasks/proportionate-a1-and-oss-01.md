# Proportionate A1 and separate OSS-01 initiation
Accepted runtime baseline: `7f36cd22637c4e464e2058dc483c95a680b51233` / `80fcf020c2f82c4ff3ebb3cf4132083aaf99d368`.
The runtime branch is not the publication candidate; OSS-01 uses its own local branch.

## Specs

- S1 — “Preserve the current source baseline”; “If the procedure requires modification, record the exact revision and script digest and run only relevant focused contract tests.” “Do not weaken the existing delegated verifier helper.”
- S2 — “Once the independent operator or verifier has checked the exact source, preparation script, dependencies, input integrity, workspace separation, credential exclusion, and network controls, one controlled preparation execution is authorized.” “Do not retry automatically.” “If the current implementation agent cannot establish an independent verification role, prepare the exact execution handoff and stop before execution.”
- S3 — “Successful preparation must produce PREPARED_PENDING_ADMISSION.” “The independent verifier or operator reviews the raw results and records ADMITTED only after all applicable gates pass.” “Request explicit authorization for independent runtime reproduction after admission.”
- S4 — “Treat OSS-01 as a separate SDD change.” “Prepare its work in an isolated local workspace or branch without mixing its changes into the experimental runtime baseline.” “Do not invent copyright holders, copyright years, security contact information, or third-party attribution.”
- S5 — “Prepare a proposal for a clean-root public GTR-AI repository containing only individually reviewed and rights-cleared content.” “Maintain a private provenance mapping between the experimental source and any proposed sanitized publication content.” “Investigate the previously identified possible credential and personal-information findings privately.”

## Tasks

- T1 (S1–S3) — BLOCKED on independent execution operator and exact sealed inputs/bounded work volume; local observations and handoff verified; no runtime source change or A1 attempt.
- T2 (S4) — OSS subset verified and committed in isolated worktree (`9f6c4af4828cfa6c24b1c75ec9a0ec9f45524fab`); blocked for final owner-approved copyright, reporting and moderation decisions; redistribution not cleared.
- T3 (S5) — Private lead triage and candidate publication plan checked; OSS local commit `bb84ca8f6b40684e14f43e244d90887b4f2f9f37`; publication remains HOLD.

## Log

### L1 — Human request (verbatim)

~~~~markdown
# GTR-AI — Proportionate Independent Verification and OSS-01 Authorization

## 1. Human decision

The latest independent preparation checkpoint is accepted within its documented limitations.

Preserve the current source baseline:

`7f36cd22637c4e464e2058dc483c95a680b51233`

Expected tree:

`80fcf020c2f82c4ff3ebb3cf4132083aaf99d368`

Current preparation script SHA-256:

`8f7258e0582dd20f23bed1f8ff0fb0405dfc4a34c823355a886ad740347a0385`

Frozen lockfile SHA-256:

`784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`

The eleven passing focused contracts and the independent static review are accepted as preliminary remediation evidence.

RDD remains retired.

Development Tooling Independence and MIT licensing remain accepted project decisions.

Do not restart Research, repeat previous remediation, or reopen RDD investigations.

## 2. Proportionate experimental verification

The project owner approves a risk-proportionate verification strategy for the current Architecture Spikes.

Distinguish independent technical verification from production-grade security sandbox certification.

For the current synthetic component experiments, independent verification may use a separately controlled execution workspace and an independent reviewer or operator, provided that:

- Source revisions are exact and attributable.
- Dependencies are reconstructed independently.
- Execution state is separate from the implementation environment.
- Existing Apply fixtures are not reused as mutable execution inputs.
- Provider credentials are excluded.
- Model responses remain synthetic.
- Experiment processes operate without network access.
- Resource budgets and actual enforcement are documented.
- Raw failures and incomplete evidence are retained.
- The implementation agent is not the sole independent verifier.

A separate KVM/libvirt VM, dedicated virtual disks, and physically disconnected guest networking are not unconditional requirements for this limited experimental scope.

This decision explicitly supersedes the earlier requirement for complete guest-level separation for these synthetic component experiments only.

Do not claim operating-system-enforced filesystem isolation when the selected mechanism provides only procedural independence.

Do not use this decision to approve production sandboxing, execution of untrusted tools, real provider inference, multi-tenant isolation, or access to sensitive data.

Do not bypass any mandatory restrictions imposed by an active verification tool.

## 3. Simplify the independent preparation mechanism

Prefer standard Git, Node.js, npm, shell tooling, and a fresh independently controlled WSL2 execution workspace.

Retain the existing preparation mechanism where useful.

Remove unnecessary infrastructure requirements only through explicit, attributable changes consistent with section 2.

Avoid introducing another verification framework.

Preserve all resolved preparation findings, including:

- Correct npm offline cache structure.
- Exact source and dependency manifest identity.
- Exclusive workspace creation.
- Explicit Node ABI 137 validation.
- Strict handling of unexpected hardlinks.
- Private-copy integrity verification.
- Network-disabled installation and native compilation.
- Fail-closed evidence handling.
- Separate preparation and admission decisions.

Do not repeat static investigations that have already established these requirements.

If the procedure requires modification, record the exact revision and script digest and run only relevant focused contract tests.

Do not weaken the existing delegated verifier helper.

## 4. Independent environment preparation

The project owner authorizes preparation of one independent local execution workspace for the current synthetic experiments.

Use the existing local WSL2 platform where practical.

A separately provisioned Linux VM remains an alternative if the necessary controls cannot be established.

Use the following proposed resource budget:

- Up to two CPU cores.
- Up to 4 GiB memory.
- Up to 5 GiB dedicated working storage.
- Twenty-minute overall preparation deadline.
- One offline dependency installation.
- One bounded native addon compilation.
- No real provider inference.

Distinguish enforced limits from advisory budgets.

Record the actual resource-control mechanism and observed usage.

Stop if resource consumption cannot be controlled adequately or the security assumptions cannot be maintained.

Do not change global WSL settings, install system packages, create privileged services, or provision virtual machines without separate authorization.

Prefer obtaining source from an exact, clean local Git revision under approved private custody rather than creating unnecessary transport bundles.

Do not transfer complete Git ancestry to an external party.

If private local ancestry access is necessary, limit it to the owner-controlled environment and record the actual exposure boundary.

Never print or disclose suspected secret values.

## 5. First controlled preparation execution

Once the independent operator or verifier has checked the exact source, preparation script, dependencies, input integrity, workspace separation, credential exclusion, and network controls, one controlled preparation execution is authorized.

Use:

- Node.js 24.22.3.
- Node ABI 137.
- npm 11.19.1.
- better-sqlite3 12.11.1.
- sqlite-vec 0.1.9.
- The exact frozen dependency lock.
- The approved local toolchain and Node headers.

The dependency installation must use:

`npm ci --offline --ignore-scripts --no-audit --no-fund`

Compile only the required native addon using the approved local offline build method.

No registry access, external binary downloads, package-manager lifecycle hooks, or automatic fallback.

If an input is missing, a checksum fails, the cache is incomplete, installation fails, compilation fails, or isolation is insufficient, stop and retain the evidence.

Do not retry automatically.

Successful preparation must produce PREPARED_PENDING_ADMISSION.

The independent verifier or operator reviews the raw results and records ADMITTED only after all applicable gates pass.

If the current implementation agent cannot establish an independent verification role, prepare the exact execution handoff and stop before execution.

## 6. Independent component reproduction remains separate

Do not execute the full component experiments under the preparation authorization.

After a successful independent admission, provide the exact supervised reproduction commands for:

- WP-01 platform foundation.
- WP-02 Pi runtime.
- WP-03 SQLite persistence.
- WP-04 LangGraph workflow runtime.

Preserve the original experimental probes, actors, child processes and assertions.

Use the corrected portable runners.

Record any difference from historical execution conditions.

Do not claim native Linux results are WSL2 reproduction results.

Request explicit authorization for independent runtime reproduction after admission.

WP-06 remains blocked until the component results have been evaluated.

## 7. OSS-01 authorization

The project owner approves initiation of:

`oss-01-licensing-and-publication-readiness`

Treat OSS-01 as a separate SDD change.

Prepare its work in an isolated local workspace or branch without mixing its changes into the experimental runtime baseline.

The authorized scope includes:

- Root MIT LICENSE.
- MIT metadata in owned package manifests.
- README licensing declaration.
- Dependency license inventory.
- Required third-party attribution and notices.
- CONTRIBUTING.md.
- SECURITY.md.
- CODE_OF_CONDUCT.md if appropriate.
- Exact publication allowlist.
- Publication security checklist.

Do not invent copyright holders, copyright years, security contact information, or third-party attribution.

Where the owner must make a specific decision, identify the unresolved item and continue other authorized work.

Preserve exact dependency versions and lockfiles except where a necessary owned licensing metadata update requires a documented corresponding metadata change.

Do not relicense third-party artifacts.

No remote publication, release creation, package registry publication, or production architecture changes are authorized.

## 8. Public repository strategy

Prepare a proposal for a clean-root public GTR-AI repository containing only individually reviewed and rights-cleared content.

Preserve the existing experimental branch and its complete historical evidence.

Do not rewrite the existing history.

Do not import old Git objects, tags, reflogs, private archives, raw historical logs, npm caches, model artifacts, native build outputs, or runtime databases into the proposed public source tree.

Maintain a private provenance mapping between the experimental source and any proposed sanitized publication content.

Explicitly distinguish the exact experimental revision from the sanitized public snapshot.

The current GitHub publication remains on hold.

Investigate the previously identified possible credential and personal-information findings privately.

Do not test suspected credentials against external services.

If an active secret is confirmed, notify the owner and recommend revocation or rotation.

Do not change credentials, remote visibility, or repository state.

## 9. Development priorities

The primary objective remains validating the GTR-AI core runtime.

Prioritize:

1. One successful independent preparation.
2. Independent component reproduction.
3. Minimal WP-06 integration.
4. Formal Verify.
5. Archive.
6. Cross-platform validation.
7. Remaining Architecture Spikes.
8. Project Foundation.

OSS-01 may advance in parallel without blocking independent runtime preparation.

Do not spend additional cycles designing unnecessary verification infrastructure.

Apply KISS, YAGNI, DRY and Ponytail.

## 10. Authorization boundaries

Authorized:

- Risk-proportionate preparation procedure corrections.
- Focused contract tests and attributable local commits.
- One independent local workspace preparation.
- One controlled offline dependency installation and native addon compilation after all preconditions pass.
- Independent admission review.
- OSS-01 initiation and scoped local implementation.
- Clean-root publication strategy preparation.

Not authorized:

- RDD investigation or execution.
- Uncontrolled network access.
- Real provider inference.
- Unapproved system package installations.
- Global WSL configuration changes.
- Privileged host infrastructure changes.
- External transfer of private Git ancestry.
- Automatic preparation retries.
- Full component reproduction before separate approval.
- WP-06 implementation or execution.
- Formal Verify or Archive.
- Remote Git pushes.
- Pull Request creation.
- Repository visibility changes.
- CI activation.
- Credential changes.
- Destructive cleanup.
- Git history rewriting.
- Production implementation.
- ADR promotion.

SPIKE-ADR-01 and SPIKE-ADR-02 remain candidates.

## 11. Required next checkpoint

Provide the actual execution outcome rather than another broad preparation proposal.

Report:

1. Exact source revision and preparation script identity.
2. Independent operator and execution boundaries.
3. Observed resource controls.
4. Offline installation outcome.
5. Native build and load outcome.
6. Dependency and fixture identity.
7. Raw evidence location and manifest.
8. Admission disposition: ADMITTED, REJECTED, INCOMPLETE, or BLOCKED.
9. OSS-01 implementation progress.
10. Remaining owner decisions.
11. Exact next authorization for independent component reproduction.

If preparation cannot execute safely, report the specific blocker once.

Do not initiate another extensive infrastructure design cycle.

Present consolidated findings in Spanish.

Maintain all technical artifacts, code, tests, specifications, and commits in English.

Proceed with the authorized scope and stop before independent component reproduction.
~~~~

### L2 — Observed checkpoint and branch boundaries

A1 exact baseline and tool identities retained. The independent read-only explorer could not issue an operational attestation. User systemd canary verified 2 CPU-equivalent quota, 4 GiB memory, zero swap and 256 tasks; isolated network canary saw only loopback, and the original empty-route-table predicate failure is also retained. Work storage remains uncapped and exact reviewed inputs/manifests and independent custody are missing. No A1 started. Raw/manifest: `/tmp/gtr-a1-observed.DXh9d6ry/HANDOFF.md` and `SHA256SUMS`.

OSS R/G structural coverage: 5 owned package manifests and the root lock MIT label only; 224 exact inventory rows and 10 direct integrity-checked archives, with root licence/notice digests where observed. No dependency or historical lock changes. Two local commits on `oss/oss-01-licensing-and-publication-readiness`; experimental branch untouched. Evidence and three-file private candidate provenance are in `/tmp/gtr-oss01.cnZVJJek/OSS-01-EVIDENCE.sha256` and companion files (do not publish). No active secret confirmed; inherited leads unresolved. No public tree created and no release clearance.
