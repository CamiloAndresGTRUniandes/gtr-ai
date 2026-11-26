# WP04-APPROVAL — Local Apply evidence

**Local public checks passed (12/12); not formal Verify or RDD approval.** Source `2e2f5a4e2ed103f75bd8a7ba378ac1526529ace9` (exact slice `ab399dd5..2e2f5a4e`); frozen lock `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`. The WP-01 dependency fixture was reused without reinstalling or rebuilding.

Real LangGraph 1.7.5 and SQLite saver 1.1.1. Independent start/resume/read processes exercised approval, rejection, and ten fail-closed negatives. A valid rejection persists without a protected action; invalid requests change neither database nor the artifact. Wrapper 15.75 s, peak RSS 184,076 KiB. Replay, cancellation, rework, races and independent operation reconciliation remain T9; no cross-database atomicity or exactly-once claim.

A separate Apply check was limited to static inspection: the required external dependency fixture is 370 MiB and the verifier preparer accepts only repository-local inputs up to 256 MiB. Parent execution in WSL2 is reported separately from that static check. No real provider, production implementation, or publication was used.

Exact slice was high (protected-action guard/process boundary). INSPECT reported `inspect-untracked-scope-invalid`; no START, lineage, consent or receipt.

`revision-green/` holds the canonical execution and the separately labeled writer runs preserve RED and subsequent attempts. The run records include commands, timestamps, versions, streams, exit/signal/timeout and raw observations. `capture-index.json` identifies the private originals and any checkout-path redactions. `SHA256SUMS` checks the retained copy; generated SQLite files, dependency links and private runtime configuration are not stored.

Files listed under `reversible_utf8_encodings` are stored as JSON strings to preserve exact whitespace. Decode their `utf8` value and compare to `bytes_sha256` before use.
