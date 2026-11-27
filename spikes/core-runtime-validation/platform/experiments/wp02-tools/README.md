# WP-02 effective tool policy — T5

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Local WSL2 Apply only, not formal SDD Verify. No production implementation,
installation, native rebuild, dependency change, real inference, provider authentication,
network request, mounted-filesystem access or historical evidence modification.

## Reproduce

From the repository root, only after separate execution authorization. Replace
both absolute path placeholders with an already verified fixture and an existing
ext4 scratch parent; use `linux` instead of `wsl2` on native Linux:

```sh
env -i PATH=/usr/bin:/bin timeout 60s unshare -Urn node spikes/core-runtime-validation/platform/experiments/wp02-tools/run.mjs --fixture /absolute/path/to/frozen --scratch-parent /absolute/path/to/scratch --platform-profile wsl2
```

The three bootstrap options are required; no other arguments or additional environment
variables are accepted. Paths must be absolute and the profile must be `wsl2|linux`.
Missing, duplicate or invalid bootstrap options print help and exit 2 before execution.
The bootstrap requires Node 24.22.3, the selected Linux/WSL2 profile, native ext4 scratch,
a single-UID user namespace and a network
namespace with no external interfaces/routes. It compares the exact platform manifest,
frozen lock SHA-256 `784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`,
and every direct installed pin against the selected read-only fixture. Shared validation
also checks fixture ownership, permissions and canonical dependency-tree containment.
It creates its own private `gtr-wp02-tools-*` mkdtemp directory under the validated
scratch parent and copies these sources and the unchanged T11 supervisor. Only the
frozen dependency tree is shared read-only by convention, not an OS-enforced mount.
A full fixture directory digest is checked in `finally` after worker execution,
including worker failure; mutation fails the runner. `inputs.json` records the selected
profile, canonical fixture/scratch paths, fixture digest and Node/Git/timeout/unshare/time
binary paths, versions and SHA-256. Each case has separate synthetic work/peer/session/HOME/app/
config/cache directories. No mutable runtime state is shared between cases.
The suite deadline is 50 seconds, each child 8 seconds, outer deadline 60 seconds.
No existing registry reachability probe is attempted because network contact is forbidden.

## Real loop and observable contracts

The actual Pi 1.6.1 `ModelRuntime`, `SessionManager`, `AgentSession`, tool dispatch,
read implementation, event handling and disposal execute unmodified. Only model
responses are simulated through `registerProvider().streamSimple`. Balanced structured
tool-call events request one tool; the real agent dispatches it, and a second simulated
model turn consumes the actual tool result and streams a strictly validated versioned
JSON result. `getCurrentTools` replays the public transcript tool declarations; this
version does not expose the active tool set as `context.tools`. Both turns must advertise
exactly `read`. There are no mocked tool results and no registered write tool.

The SDK's `createReadToolDefinition` provides the existing read behavior. A local
custom definition wraps its execute entry point, rejecting out-of-root lexical paths
before filesystem access and checking canonical containment before delegating to the
unchanged SDK read. The wrapper passes the canonical path to the SDK. This demonstrates
a **per-tool policy on static synthetic fixtures**, not Pi's default read confinement,
a general sandbox, an OS filesystem boundary, atomic capability security, or safety
against concurrent path mutation. `unshare -Urn` isolates networking/user identity, not
filesystem access. The experiment does not test ambient paths, symlink races, shell
execution, hostile payloads or credentials. Unsupported security guarantees remain open.

Five public process-level contracts each assert exact tool content, error flag, call ID,
continuation feedback and final structured result; two final text deltas; actual tool
start/end and settled events; unchanged synthetic file bytes and directory entries;
read delegation counts; orderly disposal; empty process stderr; exit 0; no signals,
timeouts or incomplete drainage; and observed peak RSS below 512 MiB:

| Case | Exact tool text | Error | Read delegations |
| --- | --- | --- | --- |
| Allowed read, offset 2 / limit 1 | `beta\n\n[1 more lines in file. Use offset=3 to continue.]` | false | 1 |
| Unregistered harmless write of `not-created.txt` | `Tool write not found` | true | 0 |
| Relative synthetic peer read | `Read policy denied: path is outside synthetic root` | true | 0 |
| Absolute synthetic peer read | `Read policy denied: path is outside synthetic root` | true | 0 |
| In-root read, offset 99 | `Offset 99 is beyond end of file (3 lines total)` | true | 1 |

Tool errors are runtime tool results, not process failures. All completed cases must
exit normally after session disposal. The sentinel and allowed text remain unchanged,
and the rejected write creates no file. The offset/limit case also preserves existing
SDK read behavior. No shared helper/command source was changed, so no historical-code
differential runner is needed. Cancellation/persistence/resume remain T15 evidence,
not new coverage here.

## Coverage and evidence

- S3: actual workspace/source locations, ext4 type, WSL2 kernel, architecture and Node
  versions are recorded and prerequisites checked; unrelated working-tree changes preserved.
- S4: existing exact-pin fixture only; no installs, downloads, TLS changes, ambient
  provider configuration or credential reads; isolated resource loader and offline model runtime.
- S8: independently timestamped startup/resolution/import/manager/configuration/session,
  two transport calls, real task/tool execution and disposal; supervisor observes streams,
  natural termination, exit/signal/timeout and resource measurements.
- S9 (T5 slice): structured submission/result, streaming, actual allowed tool,
  unregistered denial, enforced relative/absolute peer boundary, exact error propagation,
  bounded execution and cleanup. Broader S9 lifecycle cases remain T11/T15, not replaced.
- S13: source revision plus copied source digests (uncommitted unit is not identified by
  HEAD alone), exact commands/env, frozen identity, timestamps/durations, stdout/stderr,
  exits/signals/timeouts, assertions, measurements and independent SHA256SUMS in scratch.
  Parent owns exact-revision execution, canonical evidence promotion and sensitive-data
  inspection before any eventual commit. No canonical or historical artifacts are edited here.

Observed runs, all using the command above:

| Stage | Private evidence | Result | Suite wall duration |
| --- | --- | --- | --- |
| RED, explicitly unimplemented child | `/tmp/gtr-wp02-tools-v0lCwR` | exit 1, 0/5 pass | 177.325019 ms |
| First implementation failure | `/tmp/gtr-wp02-tools-DcLtOH` | exit 1, 0/5 pass | 2532.724876 ms |
| GREEN after public transcript-helper correction | `/tmp/gtr-wp02-tools-V0652p` | exit 0, 5/5 pass | 2534.808075 ms |

The first implementation assumed `context.tools`; raw events preserve the SDK-converted
assistant error `Cannot read properties of undefined (reading 'map')` and the subsequent
JSON parse failure. One correction switched to the exported `getCurrentTools` helper.
Nothing was hidden or overwritten. RED covers one new applicable contract per test,
with two separate boundary cases; the allowed offset/limit assertion also serves as
PRESERVE. Scratch contains each run's changed sources, `inputs.json`, `execution.json`,
top-level stdout/stderr, per-case `execution.json`/streams and independent `SHA256SUMS`.
A final reproduction after this README is added captures the entire final source set.

Session resources and subscriptions are disposed; natural process termination is
observed independently rather than inferred from a child marker. Runtime files and
logs are deliberately retained privately for parent evidence handling, not claimed as
removed. Parent must eventually handle those scratch paths. No resource limits beyond
the documented supervision bounds or cross-platform properties are established.

## Historical timeout and comparison limitation

The historical timeout remains **unreproduced**, with no established filesystem cause.
These successful ext4 synthetic tool-loop cases do not reproduce the original workload
or prove why it timed out. No equivalent authorized mounted fixture is supplied: the
only approved frozen dependency installation is on ext4, writes outside this source
surface are restricted to own private ext4/system-temp experiment state, and no mounted
comparison workspace or dependency copy is authorized. Consequently no controlled
comparison can be performed within this unit. `/mnt` is not accessed. This insufficiency
is recorded, not replaced by a non-equivalent benchmark or speculative diagnosis.
