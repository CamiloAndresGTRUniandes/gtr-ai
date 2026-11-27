# WP-04 initial protected approval graph (T17)

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Experimental Apply self-check only; not independent SDD Verify, production authorization or transactional exactly-once evidence.

## Reproduce

From repository root, supply all three required options (replace the example paths with existing absolute paths):

```sh
bash spikes/core-runtime-validation/platform/experiments/wp04-approval/run.sh \
  --fixture /absolute/path/to/frozen \
  --scratch-parent /absolute/path/to/ext4-scratch \
  --platform-profile wsl2
```

Use `wsl2` for a Microsoft WSL2 kernel or `linux` for native Linux; mismatched profiles are rejected. No default fixture, scratch parent or profile is selected. The wrapper validates the scratch parent before creating a fresh `gtr-crv-wp04-approval.*` root there with mode 0700. It forwards the options unchanged to `node run.mjs <scratch-root> --fixture <absolute-path> --scratch-parent <absolute-path> --platform-profile <wsl2|linux>`; the entry point additionally requires the wrapper's isolated environment and network namespace, so invoke the wrapper, not a bare runner.

Prerequisites: Linux x64/ext4, Node 24.22.3, GNU time/timeout/unshare, functioning `unshare -Urn`, and an existing frozen fixture with its compiled binding. No install, build or network access. The fixture must belong to the current account, must not be group/world writable, must match the platform manifest, and must contain its resolved `node_modules` target (no escaping symlink). The pinned repository and fixture lock SHA-256 must both equal `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`. The runner preserves the Node, source/scratch ext4 and network guards, copies this unit to unique private scratch, and symlinks dependencies only there. Empty HOME/XDG directories and `env -i` prevent ambient provider configuration; network namespace enforcement is mandatory (no fallback). Dependencies are reused read-only by convention, not an immutable mount. A complete fixture digest is checked after the suite, including suite timeout/failure; mutation rejects the run. An outer forced termination can prevent this final check.

Budget: 120 seconds outer bound, 110 seconds suite, eight seconds per child, 1 MiB per captured stream; zero inference/remote calls. Each start, resume and read is a new executable process, with a maintained SQLite saver, not a custom saver. Runtime Zod validation constrains the exact persisted state and approval record; no TypeScript build is needed. The CLI is an experimental public interface: `node child.mjs start`, `node child.mjs resume /absolute/request.json`, `node child.mjs read`, run only in disposable synthetic state directories inside the isolated runner. Success emits one JSON line, empty stderr and exit 0. Invalid approvals emit empty stdout, `REJECTED: <reason>\n` stderr and exit 2. Tests pin these streams and error reasons.

## Coverage

S11 initial subset: durable interrupt; natural process termination; independent-process approve/reject; persisted final completion read by another process; exact protected-action counts 1/0. Binding includes workflow, phase, revision, SHA-256 artifact content, synthetic actor, decision, timestamp, stable approval ID and stable operation ID. Validate before graph resume (rejected requests must not write checkpoints), and revalidate within the protected node immediately before the disposable action. A local SQLite approval record and disposable action counter share a transaction, with uniqueness enforced by primary keys. Workflow checkpoints remain separate from this local application store. Public negative tests cover wrong workflow/phase, stale revision, wrong digest, actually modified artifact, invalid decision/actor/timestamp/ID and extra fields; assert exact streams/exit, unchanged public state and counters, and unchanged database/artifact bytes. The artifact modification case keeps the original valid approval digest, proving comparison against actual content rather than merely two supplied digests.

S13 subset: `run.json` records source revision/dirty status, exact source digests, dependency versions, lock and native binding digests, OS/filesystem/environment, command/timestamps/duration/exit/signal/timeout/limits. Its `bootstrap` field adds the selected profile, canonical scratch parent, validated fixture path/manifest/lock/full-tree digests, post-suite fixture digest, and Node/git/timeout/unshare/time executable paths, versions and SHA-256 identities. Each child retains command, streams, duration, signal/timeout and GNU time resource measurements. Aggregate resource observations live in `resources.txt`; suite assertions in `stdout.txt`; private raw SQLite files remain in scratch, never committed. `SHA256SUMS` covers finalized retained artifacts and source copies, excluding the dependency symlink and itself. Keep RED and GREEN runs separately; do not overwrite historical evidence. Scratch is intentionally retained for the parent to inspect and dispose of; canonical reviewed evidence and an exact-revision rerun remain parent-owned.

## Limitations

This is not full S11 completion. T9 retains concurrent approval/CAS across processes, unexpected crash windows, workflow replay/duplicate requests, cancellation, bounded rework, and independent mock-service operation reconciliation (known success/failure/unknown). The local counter is deliberately not an independent external side-effect service; no network, real external action, production authentication, human identity, transactional exactly-once, or adversarial filesystem race resistance is claimed. The synthetic actor and timestamp are structural fixtures, not authentication or freshness proof. Checkpoint and application-store writes are not one atomic transaction. A crash between them remains untested and unsafe to infer. No accepted ADR status changes, formal Verify or Archive are performed.
