# OSS-01 — Licensing and publication readiness

**Status:** Research and Apply approved; Verify accepted with limitations; Archive completed locally. See the [archive record](ARCHIVE_REPORT.md) for all dispositions. Remote publication remains on hold.

This is the final specification and implementation summary. The accepted implementation is `d25f1e64e168d8a50d9ce2131ea7cb714b7c19e4`, tree `4a2377228d9e030a6cd59ccdb3a7de27d3cd9c67`. Archive documentation does not change that verification target.

## Local scope

| Scope | Implementation |
|---|---|
| MIT for project-owned source | The [root MIT License](../../../LICENSE) uses the owner-approved notice. The README and all five owned manifests declare MIT. The only lockfile difference from the runtime baseline is the root package field `packages[""].license`, added in the earlier OSS-01 commit; the final implementation checkpoint did not change the lockfile again. |
| Dependency licences | [Inventory and follow-up](DEPENDENCIES.md) preserve 224 resolved dependency entries and ten direct archive identities. Review verified licence texts and notices separately from declared metadata; exclude unresolved material. |
| Community documents | [Security policy](../../../SECURITY.md) records GitHub Private Vulnerability Reporting as approved but not operational. [Public contributions](../../../CONTRIBUTING.md#public-contributions) remain closed. Code of Conduct: DEFERRED — BEFORE OPENING PUBLIC CONTRIBUTIONS. |
| Clean-root publication | The [clean-root plan and exact candidate allowlist](PUBLICATION.md) cover documentation only. Private provenance, rights and security checks remain conditions of any future public release. |

## Acceptance criteria

| Control | Criterion |
|---|---|
| V01 | Bind the review to the exact accepted implementation revision and tree. |
| V02 | Confirm the owner-approved MIT grant and copyright for project-owned material. |
| V03 | Confirm all five owned manifests declare MIT without unrelated metadata changes. |
| V04 | Compare the frozen lock with the runtime baseline; only the root package license field may differ. |
| V05 | Confirm licensing and governance documentation and its in-scope links and anchors are consistent. |
| V06 | Reconcile the dependency inventory and evaluate actual terms and notices for any proposed third-party bytes; retain unresolved obligations. |
| V07 | Match the four documentation-only publication candidates to their allowlist and provenance without approving publication. |
| V08 | Check available evidence integrity against its bound digests and explicitly identify unavailable evidence. |
| V09 | Confirm preservation of the runtime source and retained historical evidence within the compared snapshot scope. |

See the [final verification report](VERIFY_REPORT.md) for the outcome of each criterion.

## Remaining gates

Actual public attribution and author/committer metadata require explicit owner approval, distinct from the approved copyright notice. Resolve applicable private security and privacy findings and approve the exact public content. Activation and validation of GitHub Private Vulnerability Reporting require separate authorization. Opening contributions later requires an appropriate Code of Conduct and a named responsible moderator.

The owner accepted Verify with limitations and authorized local Archive only. That authorization does not extend to dependency redistribution, public repository creation, history import, credential changes, CI, production changes, or promotion of candidate ADRs. Raw historical evidence remains private and unchanged.
