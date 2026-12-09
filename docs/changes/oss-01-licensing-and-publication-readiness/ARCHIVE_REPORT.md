# OSS-01 — Local Archive closure

**COMPLETED LOCALLY.** The project owner explicitly authorized local Archive after accepting formal Verify with limitations. Research, Apply and Verify were not restarted. This closure does not authorize redistribution, creation of a public repository, activation of security settings, opening contributions, or remote publication.

| Decision | Disposition |
|---|---|
| OSS-01 Research | APPROVED |
| OSS-01 Apply | APPROVED |
| OSS-01 Verify | ACCEPTED WITH LIMITATIONS |
| OSS-01 Archive | AUTHORIZED by the project owner; COMPLETED LOCALLY |
| Third-party redistribution | NOT CLEARED |
| Public repository readiness | PENDING |
| GitHub Private Vulnerability Reporting | NOT ACTIVATED |
| Public contribution readiness | PENDING |
| Remote publication | HOLD |

## Governance baseline

- **License:** MIT for project-owned material for which the project holds the necessary rights. **Copyright:** 2026 Camilo Andrés Guevara Triana. See [LICENSE](../../../LICENSE).
- **Security reporting:** GitHub Private Vulnerability Reporting selected, pending activation. See [SECURITY.md](../../../SECURITY.md).
- **Code of Conduct:** Deferred until public contributions are opened; adopt it and assign moderation before opening them. See [CONTRIBUTING.md](../../../CONTRIBUTING.md).
- **Development Tooling Independence:** Accepted. **Receipt-driven development (RDD):** Retired as a project methodology and gate. See the [accepted decision](../../DEVELOPMENT_TOOLING_INDEPENDENCE.md). No runtime ADR status changes.

## Archived records

| Record | Purpose |
|---|---|
| [PROPOSAL.md](PROPOSAL.md) | Final specification, implementation summary and acceptance criteria. |
| [VERIFY_REPORT.md](VERIFY_REPORT.md) | Owner-accepted final verification, limitations register, evidence index and integrity references. Seven controls passed within scope and two remain partial (V06 and V08). The historical Gentle AI result remains BLOCKED. |
| [DEPENDENCIES.md](DEPENDENCIES.md), [inventory](DEPENDENCY_LICENSES.tsv), [direct evidence](DIRECT_LICENSE_EVIDENCE.tsv), [notices](../../../THIRD_PARTY_NOTICES.md) | Third-party obligations register and retained evidence. |
| [PUBLICATION.md](PUBLICATION.md), [candidate allowlist](PUBLICATION_CANDIDATE.tsv), [candidate README](PUBLIC_README.md) | Publication, security reporting and contribution readiness checklists, and the unchanged candidate identity records. |

OSS-01 is archived on `oss/oss-01-licensing-and-publication-readiness`, separate from `spike/core-runtime-validation`. The [verification report](VERIFY_REPORT.md) identifies both the accepted implementation and the frozen runtime baseline. This Archive adds only OSS-01 documentation to the accepted implementation; it does not edit experimental code, dependency inputs, runtime ADRs, or retained historical evidence.

## Future owner decisions

1. Decide whether to proceed with a public repository. Separately approve the exact rights-cleared content, attribution, destination, visibility and remote operations after the publication checklist passes. Do not copy private history.
2. If third-party redistribution is proposed, decide which exact artifacts to include after the outstanding per-artifact license, notice, attribution and native/bundled obligations are resolved.
3. Separately authorize private vulnerability reporting activation and controlled validation on the intended repository. Do not announce it before it is operational.
4. Decide whether to open contributions only after adopting a Code of Conduct, assigning a moderator and confirming the private reporting channel. None of these decisions is implied by local closure.
