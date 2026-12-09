# OSS-01 — Final verification report

**ACCEPTED WITH LIMITATIONS.** The project owner selected ChatGPT as the independent verification environment, accepted its reported results for the exact implementation below, and accepted the remaining limitations for local closure only. This report records that decision; the Archive agent did not execute Verify.

- Implementation: `d25f1e64e168d8a50d9ce2131ea7cb714b7c19e4`
- Implementation tree: `4a2377228d9e030a6cd59ccdb3a7de27d3cd9c67`
- Runtime baseline: `7f36cd22637c4e464e2058dc483c95a680b51233`
- Runtime tree: `80fcf020c2f82c4ff3ebb3cf4132083aaf99d368`

## Independently reported observations

| Control | Accepted result | Observation and scope |
|---|---|---|
| V01 — Exact source identity | PASS | Exact implementation commit and tree were identified. |
| V02 — MIT License | PASS | The MIT license and owner-approved copyright matched the accepted governance baseline. |
| V03 — Owned package metadata | PASS | All five owned manifests were equivalent to the runtime baseline except for MIT license metadata. |
| V04 — Dependency baseline equivalence | PASS | The lock remained frozen apart from root license metadata; all 224 non-root inventory entries matched it. |
| V05 — Documentation consistency | PASS | In-scope documentation links and anchors were checked successfully. |
| V06 — Third-party obligations | PARTIAL | The inventory and recorded identity evidence do not establish comprehensive rights for upstream, bundled, transitive, or native artifacts. |
| V07 — Publication candidate | PASS | All four allowlisted file identities matched; this is not approval to publish. |
| V08 — Evidence integrity | PARTIAL | All 45 of 45 exported file checksums matched; unavailable historical artifacts were not independently verified. |
| V09 — Runtime preservation | PASS | Compared Git snapshots preserved experimental runtime source and historical evidence, within the comparison scope only. |

The historical formal Gentle AI outcome remains **BLOCKED**: its preparer refused the shallow checkout and no verification checks ran in that attempt. The ChatGPT observations above are separate, not a reversal of the historical outcome.

## Accepted limitations register

| Limitation | Accepted for local closure only | Still required for a broader claim |
|---|---|---|
| V06 — Third-party obligations | No comprehensive redistribution clearance. Committed digest records and publisher metadata are not fresh inspection of the original upstream materials. | Bind actual proposed artifacts to their terms, notices and obligations using the [third-party obligations register](DEPENDENCIES.md#unresolved-follow-up). |
| V08 — Historical evidence integrity | The exported files were checked; absent historical manifests, raw logs and original provenance are not independently verified and were not reconstructed. | Use original artifacts if a future decision requires their integrity; do not infer missing bytes or replace a missing check with this report. |

## Evidence index and integrity references

| Evidence | Reference and integrity status |
|---|---|
| Independent handoff ZIP | `oss-01-independent-verification.zip`; reported SHA-256 `098a58f14cc7f0bbc9bc78bfb03c578e31975dd3e94176828ccfc6fadb94f498`. ZIP unavailable locally in this Archive session; its digest and 45/45 internal checksum result are recorded as reported, not recomputed. |
| Frozen lockfile | Runtime SHA-256 `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`; implementation SHA-256 `73e1fa2864c5a2db6a3feb54bc3fe5627bea831f40e7dd3eedf53125706f4a26`. These digests were computed locally from the pinned Git blobs for Archive identification, not as a new Verify run. |
| Dependency identities | [224 lock entries](DEPENDENCY_LICENSES.tsv) and [10 direct dependency identity records](DIRECT_LICENSE_EVIDENCE.tsv), retained unchanged. |
| Exact publication candidates | [Allowlist with individual SHA-256 digests](PUBLICATION_CANDIDATE.tsv), retained unchanged. |
| Preservation baseline | The runtime branch and exact Git tree above; no claim about evidence beyond the pinned comparison. |
