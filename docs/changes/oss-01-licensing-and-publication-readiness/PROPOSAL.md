# OSS-01 — Licensing and publication readiness

**Status:** Owner decisions are implemented in this local OSS-01 change. Independent source review and publication gates are tracked separately. Publication HOLD. This change does not alter the experimental runtime branch or its frozen source and evidence.

## Local scope

| Scope | Implementation |
|---|---|
| MIT for project-owned source | The [root MIT License](../../../LICENSE) uses the owner-approved notice. The README and all five owned manifests declare MIT. The only lockfile difference from the runtime baseline is the root package field `packages[""].license`, added in the earlier OSS-01 commit; no new lockfile changes were needed. |
| Dependency licences | [Inventory and follow-up](DEPENDENCIES.md) preserve 224 resolved dependency entries and ten direct archive identities. Review verified licence texts and notices separately from declared metadata; exclude unresolved material. |
| Community documents | [Security policy](../../../SECURITY.md) records GitHub Private Vulnerability Reporting as approved but not operational. [Public contributions](../../../CONTRIBUTING.md#public-contributions) remain closed. Code of Conduct: DEFERRED — BEFORE OPENING PUBLIC CONTRIBUTIONS. |
| Clean-root publication | The [clean-root plan and exact candidate allowlist](PUBLICATION.md) cover documentation only. Private provenance, rights and security checks precede any authorized export. |

## Remaining gates

Actual public attribution and author/committer metadata require explicit owner approval, distinct from the approved copyright notice. Resolve applicable private security and privacy findings and approve the exact public content. Activation and validation of GitHub Private Vulnerability Reporting require separate authorization. Opening contributions later requires an appropriate Code of Conduct and a named responsible moderator.

No dependency publication, public repository creation, history import, credentials change, CI, formal Verify, Archive, production change, or promotion of candidate ADRs is authorized. Raw historical evidence remains private and unchanged.
