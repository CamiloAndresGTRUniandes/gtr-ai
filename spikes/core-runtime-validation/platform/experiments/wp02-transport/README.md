# WP-02 deterministic transport — T15

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Local Apply only, not independent SDD Verify. S3/S4: WSL2 native ext4 scratch,
existing exact-pin offline fixture, no installs/builds, sanitized configuration,
enforced `unshare -Urn`, no inference, real provider authentication or remote calls.
S8/S9: real SDK session/runtime/events with only the model transport simulated.
Tools are absent, not mocked; enforcement/filesystem tests belong to T5.
S13: parent retains canonical exact-revision evidence; these are private worker runs.

## Reproduce

From the repository root, only after separate execution authorization, using Node
24.22.3. Replace the absolute path placeholders with an already verified fixture
and an existing ext4 scratch parent; use `linux` instead of `wsl2` on native Linux:

```sh
env -i PATH=/usr/bin:/bin timeout 60s unshare -Urn node spikes/core-runtime-validation/platform/experiments/wp02-transport/run.mjs --fixture /absolute/path/to/frozen --scratch-parent /absolute/path/to/scratch --platform-profile wsl2
```

The three bootstrap options are required; no other arguments are accepted. Paths
must be absolute and the profile must be `wsl2|linux`. Missing, duplicate or invalid
bootstrap options print help and exit 2 before execution. The selected profile must
match the running Linux/WSL2 kernel; Node, namespace and network guards remain enforced.
The bootstrap checks the frozen manifest, all installed pins and lock SHA-256
`784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`.
Shared validation also checks fixture ownership, permissions and canonical dependency-tree
containment. It copies this unit and the unchanged T11 supervisor to unique
`gtr-wp02-transport-*` scratch under the validated scratch parent and resolves packages
through a symlink to the selected fixture's `node_modules`. It never edits that fixture;
this is read-only reuse by convention, not an OS-enforced mount. A full fixture directory
digest is checked in `finally` after worker execution, including worker failure;
mutation fails the runner. `inputs.json` records the selected profile, canonical
fixture/scratch paths, fixture digest and Node/Git/timeout/unshare/time binary paths,
versions and SHA-256.
An unavailable namespace or mismatched prerequisite fails closed before SDK execution.
Each child has empty HOME/app/config/cache/work directories; no resource discovery.
The resume child uses its own configuration and opens the first process's session.

## Local seam and public contracts

Installed v1.6.1 declarations: `dist/core/model-runtime.d.ts` exposes
`registerProvider(providerId: string, config: ProviderConfigInput): void`.
`dist/core/provider-composer.d.ts` defines
`streamSimple(model: Model<Api>, context: TranscriptContext, options?: SimpleStreamOptions): AssistantMessageEventStream`.
The implementation uses that seam, not dependency patching or an agent replacement.
A literal synthetic non-credential satisfies local configuration only. Static model
registration can run offline availability checks; no remote catalog/auth provider is used.
Pi AI's exported stream helper emits balanced text events and one terminal event.
Strict Zod schemas validate the fixed versioned sum task and result, including IDs,
operation and numeric result; arbitrary text is not accepted as task completion.

The five public executable contracts cover success/deltas/final/settled, synchronous
transport throw and in-band error conversion into assistant error messages, abort
following an installed transport signal listener (no sleeps), separate-process durable
history restoration and continued requests, plus invalid task/result schema rejection
with zero calls, unchanged public messages and no persisted session files.
All existing lifecycle behavior is preserved by natural successful exit and real
session creation/disposal assertions. No shared source was changed.

## Evidence and limits

The printed private path contains `inputs.json` (revision/dirty state, source digests,
lock/manifest identity, installed versions, OS/filesystem/network namespace), top-level
streams and execution metadata, per-child exact command/env/streams/timestamps,
exit/signal/timeouts and stream observations, timestamped events, resource usage and
`SHA256SUMS`. Eight-second child and fifty-second suite deadlines are bounded by a
sixty-second external deadline. Tests require empty stderr, no supervisor signals,
complete output drainage, natural exit, and child peak RSS below 512 MiB. Resource
measurements and bounds are observations, not CPU/memory security enforcement.

Observed RED: 0/5, exit 1, `/tmp/gtr-wp02-transport-lonvvP` (unimplemented executable).
Initial GREEN: 5/5, exit 0, `/tmp/gtr-wp02-transport-73pnXQ`; subsequent runs have their
own printed path/digests. Scratch is retained privately for parent evidence handling.
Synthetic fixtures contain no credentials; raw data is not copied into the repository.
No tool allow/deny, filesystem enforcement, historical timeout reproduction,
filesystem causality, production structured-output guarantee, remote integration,
crash/fsync durability or cross-platform claim follows. Persistence proves orderly
process exit/reopen, not power-loss recovery. No accepted ADR or archive was changed.
