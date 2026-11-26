# WP02-TRANSPORT — Local Apply evidence

**Local public checks passed (5/5); not formal Verify or RDD approval.** Source `9e49758bee4abfd25e2b089cd3cae1e367410f9a` (exact slice `ec7cad60..9e49758b`); frozen lock `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`. The WP-01 dependency fixture was reused without reinstalling or rebuilding.

Real Pi SDK 1.6.1 session; simulated model transport. Task/result validation, ordered streaming, thrown and in-band failures, barrier-ordered cancellation, orderly process exit and reopening from a distinct process passed. Tool authorization and filesystem boundaries remain T5. Orderly reopen does not establish crash durability.

A separate Apply check was limited to static inspection: the required external dependency fixture is 370 MiB and the verifier preparer accepts only repository-local inputs up to 256 MiB. Parent execution in WSL2 is reported separately from that static check. No real provider, production implementation, or publication was used.

Exact slice was high and ready, target `sha256:ce504678cf323110d513d5b797c91ba6aa031ecdc7c26164f3795e82131aadfb`. START rejected `intendedUntracked`; no lineage, consent or receipt.

`revision-green/` holds the canonical execution and the separately labeled writer runs preserve RED and subsequent attempts. The run records include commands, timestamps, versions, streams, exit/signal/timeout and raw observations. `capture-index.json` identifies the private originals and any checkout-path redactions. `SHA256SUMS` checks the retained copy; generated SQLite files, dependency links and private runtime configuration are not stored.

Files listed under `reversible_utf8_encodings` are stored as JSON strings to preserve exact whitespace. Decode their `utf8` value and compare to `bytes_sha256` before use.
