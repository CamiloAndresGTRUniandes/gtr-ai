# Core Runtime Validation — Apply evidence and review index

Source is the tested work unit, not the accumulated branch. Ranges use `base..source`; Git IDs are abbreviated for readability, while canonical manifests record the execution provenance. Tests in this index are local Apply checks unless specifically identified otherwise.

| Unit | Source range | Evidence commit and canonical manifest | RDD disposition |
|---|---|---|---|
| WP-01 harness | `b7a14591..e85b32ac` | `146acb8a` [platform attempts](../../../evidence/unblock/wsl2/20261126T170622Z-wp01-e85b32ac/MANIFEST.md) | Checkpoint had input validation and `identity-mismatch` limitations, not a receipt. |
| WP-01 offline follow-up | Frozen `e85b32ac` platform revision | `9d73af9d` [single offline build and smoke](../../../evidence/unblock/wsl2/20261126T173028Z-wp01-native-offline/MANIFEST.md) | Human checkpoint approval recorded in `eb40dd6e` is not RDD. |
| T11 — Pi diagnostics | `bcac3689..d06e9fab` | `50aeaf80` [staged lifecycle and self-test](../../../evidence/unblock/wsl2/20261126T175135Z-wp02-diagnostics-d06e9fab/MANIFEST.md) | Due; exact INSPECT input validation blocked progression. |
| T15 — Pi transport | `ec7cad60..9e49758b` | `3fdca266` [5/5](../../../evidence/unblock/wsl2/20261126T180433Z-wp02-transport-9e49758b/MANIFEST.md) | Due; START rejected `intendedUntracked`. |
| T5 — Pi tools | `2a53b96f..9b74837e` | `76627605` [5/5](../../../evidence/unblock/wsl2/20261126T181250Z-wp02-tools-9b74837e/MANIFEST.md) | Due; `inspect-untracked-scope-invalid`. |
| T12 — Vectors | `eb40dd6e..d8248978` | `bcac3689` [3/3](../../../evidence/unblock/wsl2/20261126T174920Z-wp03-vector-d8248978/MANIFEST.md) | Assessed, not due. |
| T14 — Disk storage | `50aeaf80..d0ed7004` | `ab399dd5` [2/2](../../../evidence/unblock/wsl2/20261126T175416Z-wp03-storage-d0ed7004/MANIFEST.md) | Assessed, not due. |
| T13 — Maintained saver | `d0ed7004..9412b084` | `ab399dd5` [1/1](../../../evidence/unblock/wsl2/20261126T175447Z-wp03-saver-9412b084/MANIFEST.md) | Due; START rejected `intendedUntracked`; fresh-run entry rejected empty `lineageId`. |
| T16 — WAL/crash recovery | `2e2f5a4e..ec7cad60` | `0fdb25cf` [4/4](../../../evidence/unblock/wsl2/20261126T180310Z-wp03-recovery-ec7cad60/MANIFEST.md) | Due; `inspect-untracked-scope-invalid`. |
| T8 — Scoped retrieval | `3fdca266..fce7476e` | `2a53b96f` [7/7 plus raw samples](../../../evidence/unblock/wsl2/20261126T181141Z-wp03-retrieval-fce7476e/MANIFEST.md) | Due; `inspect-untracked-scope-invalid`. |
| T17 — Approval guards | `ab399dd5..2e2f5a4e` | `5bcb5f32` [12/12](../../../evidence/unblock/wsl2/20261126T180154Z-wp04-approval-2e2f5a4e/MANIFEST.md) | Due; `inspect-untracked-scope-invalid`. |
| T9 — Workflow replay | `76627605..0ee9d7b1` | `303a149b` [20/20, five worker attempts retained](../../../evidence/unblock/wsl2/20261126T181655Z-wp04-replay-0ee9d7b1/MANIFEST.md) | Due, item 4. Exact target `sha256:06196699ffa7b038b6044ac55234a6235611c6b90c2cd5116e7c3c32d8c5a634`; START rejected `intendedUntracked` before lineage creation. |

RDD stayed enabled. `inspect-untracked-scope-invalid` was reported as `diagnosis-required`, actor `unknown`; no automatic retry. The START rejections produced no lineage, consent, review or receipt. An inspection also offered the accumulated branch target `sha256:0854cf52a462c571e1d1994958eb1300f68348fcfefd83a927edefcc26e08aca`; it was not the intended review unit and START was not called for it. No native review is represented as complete for a blocked slice. This index does not authorize recovery, review consent, or delivery.

Separate technical checks on high-risk source were static when the external 370 MiB fixture could not pass the 256 MiB repository-local verifier preparation cap. Exact parent-run readiness, retained REDs, failed setup and other limitations are in the per-run manifests. No production database, runtime state, or dependency tree was promoted as evidence. Original Research and historical evidence remain unchanged.
