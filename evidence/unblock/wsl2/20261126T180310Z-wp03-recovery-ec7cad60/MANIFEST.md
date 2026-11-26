# WP03-RECOVERY — Local Apply evidence

**Local public checks passed (4/4); not formal Verify or RDD approval.** Source `ec7cad60a2d9aeaef56b9cb678e4af8f204bfeab` (exact slice `2e2f5a4e..ec7cad60`); frozen lock `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`. The WP-01 dependency fixture was reused without reinstalling or rebuilding.

Real better-sqlite3 12.11.1 (SQLite 3.53.2). Independent actors established WAL snapshot visibility, observed SQLITE_BUSY without persisted mutation, and recovered correctly after SIGKILL before and after acknowledged COMMIT. This does not model a lost acknowledgement or power failure. Wrapper 0.60 s, peak RSS 58,240 KiB.

A separate Apply check was limited to static inspection: the required external dependency fixture is 370 MiB and the verifier preparer accepts only repository-local inputs up to 256 MiB. Parent execution in WSL2 is reported separately from that static check. No real provider, production implementation, or publication was used.

Exact slice was high (concurrency/process boundary). INSPECT reported `inspect-untracked-scope-invalid`; no START, lineage, consent or receipt.

`revision-green/` holds the canonical execution and the separately labeled writer runs preserve RED and subsequent attempts. The run records include commands, timestamps, versions, streams, exit/signal/timeout and raw observations. `capture-index.json` identifies the private originals and any checkout-path redactions. `SHA256SUMS` checks the retained copy; generated SQLite files, dependency links and private runtime configuration are not stored.

Files listed under `reversible_utf8_encodings` are stored as JSON strings to preserve exact whitespace. Decode their `utf8` value and compare to `bytes_sha256` before use.
