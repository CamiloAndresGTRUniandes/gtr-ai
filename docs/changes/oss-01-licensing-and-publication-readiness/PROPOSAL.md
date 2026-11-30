# OSS-01 — Licensing and publication readiness

**Status:** Local implementation initiated. Publication HOLD. This SDD change is separate from the core runtime verification and does not change its frozen source or evidence.

## Scope and acceptance

| Scope | Acceptance |
|---|---|
| MIT for project-owned source | Confirm holders, years and authority; add the standard MIT licence at the root and a truthful README declaration. The five owned manifests are labelled MIT; the only lockfile change is the matching root package metadata. Do not modify dependency entries, pins or historical locks. |
| Dependency licences | Inventory the 224 resolved dependency entries and local-only manifests, identify licence choices and missing evidence, and resolve applicable licence texts, notices, attribution and distribution terms before inclusion. |
| Community documents | Describe contribution expectations and private security reporting. Confirm a monitored report route and decide on an enforceable code of conduct before publication. |
| Clean-root publication | Review the [clean-root plan and exact candidate allowlist](PUBLICATION.md), private provenance mapping, rights and security gate. Do not import history or generated artifacts. An independent review and express owner authorization are required for an actual release. |

## Boundaries

No publication, release, packaging, credentials, CI, production changes, or promotion of candidate ADRs. Raw historical evidence remains private and unchanged. Dependency metadata is not evidence that the project controls the publisher's rights.

## Outstanding owner decisions

- Exact copyright holder(s), year(s), contributor authority, approved attribution and disposition of uncertain owned paths. The final root LICENSE is withheld; do not infer its attribution from Git metadata.
- Monitored private security contact and whether to adopt a code of conduct; if adopted, name an authorized moderation contact and select the text and attribution. Do not publish a non-operational policy.
- Approve public identity metadata and the eventually reviewed file list. Review inherited credential and path findings privately; do not import historical material by copying a branch.
