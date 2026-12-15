# Core Runtime Portable Runner Remediation
Baseline: `spike/core-runtime-validation` at `6911342a60c3045a1884541f6d6e77e6eb090d25`.
Scope: human-selected proposal C only; no experiments, Verify, WP-06, CI, Archive, publication, or ADR promotion.

## Specs

- S1 — Human-selected authorization: “Authorize C as proposed”; expanded by the subsequent selection “Authorize expanded C”. Include all 10 runner adapters, 5 shell wrappers, affected usage documentation and shared contract tests, within the C proposal’s isolation-preserving requirements. “No experiments rerun, no CI/workflow, no historical evidence changes.” Preserve existing guards; parameterized runners are new revisions and do not rewrite historical evidence. Stop when RDD review is due.

## Tasks

- T1 (S1) — Add shared bootstrap validation module and contract tests; route: inline; commit: pending.
- T2 (S1) — Adapt WP-02 runners and usage docs to the shared contract; route: gentle-ai-worker; Allowed edit surfaces: `spikes/core-runtime-validation/platform/experiments/wp02-*/**`; returned 6 files (166 additions, 115 deletions); `node --check` passed 3/3 and `git diff --check` passed; runtime unverified by scope; commit: pending.
- T3 (S1) — Adapt WP-03 runners/wrappers and usage docs to the shared contract; route: gentle-ai-worker; Allowed edit surfaces: `spikes/core-runtime-validation/platform/experiments/wp03-*/**`; returned 13 files (225 additions, 67 deletions); parent diff review corrected stale invocation metadata and added post-run fixture digests; `node --check` and `bash -n` passed 8/8; `git diff --check` passed; runtime unverified by scope; commit: pending.
- T4 (S1) — Adapt WP-04 runners/wrappers and usage docs to the shared contract; route: gentle-ai-worker; Allowed edit surfaces: `spikes/core-runtime-validation/platform/experiments/wp04-*/**`; returned 6 files (106 additions, 34 deletions); `node --check` and `bash -n` passed 4/4; parent diff review and `git diff --check` passed; runtime unverified by scope; commit: pending.
- T5 (S1) — Run only syntax and contract checks; perform read-only ASSESS with escalation item 2; stop when RDD review is due; route: parent; commit: per work unit, each ≤400 authored lines.

## Allowed edit surfaces

- `spikes/core-runtime-validation/platform/experiments/wp02-diagnostics/**`
- `spikes/core-runtime-validation/platform/experiments/wp02-tools/**`
- `spikes/core-runtime-validation/platform/experiments/wp02-transport/**`
- `spikes/core-runtime-validation/platform/experiments/wp03-*/**`
- `spikes/core-runtime-validation/platform/experiments/wp04-approval/**`
- `spikes/core-runtime-validation/platform/experiments/wp04-replay/**`

## Log

### L1 — Human selection (verbatim option text)

“Authorize C as proposed”

“No experiments rerun, no CI/workflow, no historical evidence changes.”

### L2 — Human scope expansion (verbatim option and selection)

“Authorize expanded C”

Include all 10 runner adapters, 5 wrappers, affected usage docs, shared contract tests; cap at 400 authored lines per work-unit commit; stop at RDD review due.
