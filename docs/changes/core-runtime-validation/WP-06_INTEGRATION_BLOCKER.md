# WP-06 — Minimal integrated runtime experiment

**Disposition: BLOCKED; integration NOT RUN.** The component evidence is sufficient to design and bound the local integration; it does not constitute an integrated result or clear the unresolved high-risk RDD work units. No integration source, approval, restart, or result retrieval was exercised under WP-06. SPK-020 remains open.

| Prerequisite | Local executable evidence | Residual limit |
|---|---|---|
| WP-01 platform | [Approved scoped WSL2 checkpoint](./WP-01_PLATFORM_REPORT.md), including the frozen baseline and one offline native addon build. | No native OS matrix or independent Verify. |
| WP-02 Pi | [Real SDK contracts](./WP-02_PI_RUNTIME_REPORT.md): structured simulated responses, real events and tools, cleanup and persisted resume. | Original timeout unreproduced; policy tests are not a general sandbox. |
| WP-03 SQLite | [Maintained saver and local persistence](./WP-03_SQLITE_PERSISTENCE_REPORT.md), including exact separate-process checkpoint retrieval. | `better-sqlite3` still a candidate. No porting or power-loss claim. |
| WP-04 LangGraph | [Actual approval and replay](./WP-04_LANGGRAPH_WORKFLOW_REPORT.md): 12/12 and 20/20 on exact revisions. | No repeat-crash status attribution or exactly-once guarantee. |

## Governance dependency

RDD is enabled. High-risk work units lack review outcomes: exact INSPECT returned `inspect-untracked-scope-invalid` for several dependency slices; exact T9 INSPECT was ready on `76627605..0ee9d7b1`, but START returned `Review controller start does not accept intendedUntracked; it is accepted only by inspect with untrackedScope select`. No consent or review lineage was created. This is a review-tooling blocker on the prerequisite slices, not a failed WP-06 run or a native rejection of a WP-06 candidate. Do not substitute the accumulated branch, retry with guessed bindings, or treat static checks as receipts.

**Next decision:** keep WP-06 blocked and diagnose the exact-slice review entry with RDD enabled, or retain this documented block while considering separately authorized Verify of the existing evidence. If the integration is later cleared, the minimum proof is one synthetic task processed by the real Pi runtime with simulated transport, a structured result persisted with the actual LangGraph/SQLite checkpoint, explicit approval/rejection, recovery after process termination, and durable retrieval in a fresh process. No real provider, delivery, or phase transition is authorized by this report.
