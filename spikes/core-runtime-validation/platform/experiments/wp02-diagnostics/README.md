# WP-02 direct ext4 lifecycle diagnostics (experimental Apply)

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Scope: T11, S3/S4/S8/S13 only. This is not production code, independent Verify,
a transport simulation, tool-policy validation, or completion of WP-02.

## Canonical bounded rerun

From the repository root, only after separate execution authorization, with an
already verified fixture and an existing ext4 scratch parent. Replace the absolute
path placeholders; choose `wsl2` on WSL2 or `linux` on native Linux:

```sh
env -i PATH=/usr/bin:/bin /usr/bin/timeout 45s /usr/bin/unshare -Urn /usr/bin/node spikes/core-runtime-validation/platform/experiments/wp02-diagnostics/run.mjs --fixture /absolute/path/to/frozen --scratch-parent /absolute/path/to/scratch --platform-profile wsl2 --self-test
env -i PATH=/usr/bin:/bin /usr/bin/timeout 45s /usr/bin/unshare -Urn /usr/bin/node spikes/core-runtime-validation/platform/experiments/wp02-diagnostics/run.mjs --fixture /absolute/path/to/frozen --scratch-parent /absolute/path/to/scratch --platform-profile wsl2 --lifecycle
```

Run each command in the foreground. No installation, rebuild, network access,
provider authentication, native Windows/macOS run or CI is needed or permitted.
A missing namespace, pin, fixture or ext4 prerequisite fails closed. Do not run
`probe.mjs` or `child.mjs` directly from the repository. No ambient environment
variables other than PATH are accepted by the bootstrap.

`--fixture`, `--scratch-parent` and `--platform-profile <wsl2|linux>` are required.
Paths must be absolute. Missing, duplicate or invalid bootstrap options print help
and exit 2 before execution. Beyond those options, `run.mjs` accepts exactly one mode:

- `--lifecycle`: real SDK import, in-memory SessionManager/settings, real
  ModelRuntime configuration, real AgentSession creation and disposal. Exit 0
  means all initial lifecycle assertions passed; otherwise exit 1.
- `--self-test`: three public CLI tests covering the real lifecycle, partial
  stdout/stderr on injected timeout, and a natural nonzero synthetic child exit.
  Exit 0 means all tests passed (including the expected failing synthetic probes).
- `--synthetic-timeout`: harmless timer child; expected exit 1, TIMEOUT,
  SIGTERM, retained partial streams. **Not a reproduction of the original timeout.**
- `--synthetic-exit`: harmless child with natural exit 7; supervisor exits 1.

Unknown/missing modes print execution help to stderr and exit 2.

## Isolation and attribution

The bootstrap checks Node 24.22.3, the selected Linux/WSL2 profile, native ext4 magic, a single-user
namespace mapping, no external interfaces or routes, the reviewed lock SHA-256
`784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`,
fixture manifest equality, and every installed direct dependency/devDependency
pin. The shared bootstrap validates fixture ownership, permissions, manifest/lock
identity and canonical dependency-tree containment. It creates a new
`gtr-wp02-diagnostics-*` root under the validated scratch parent and copies only
this unit's executable sources. A local `node_modules` symlink resolves into the
selected fixture; it is only read, never installed into, edited or rebuilt.
A full fixture directory digest is checked again in `finally` after worker execution,
including worker failure; mutation fails the runner. This is artifact reuse, not a fresh
installation or a full transitive integrity re-verification. The symlink is not
an OS-enforced read-only mount or a filesystem security sandbox.

Every individual probe gets separate empty synthetic home, app, work, config,
cache and temp directories. The child receives an explicit allowlisted environment,
PI_OFFLINE, in-memory settings, a synthetic auth path, no model refresh, and the
SDK's supported host-owned empty resource loader. No default discovery loader is
used; no credentials are supplied or read from ambient HOME. A real agent session
with zero messages and no active tools is asserted, but this is **not** evidence
that tool restrictions are an enforceable security boundary. No prompt, model
request, stream transport or tool execution is attempted.

The parent records `node-startup-before` immediately before spawning Node. The
child synchronously writes newline-delimited timestamped ordered markers after
startup and before/after ESM resolution, SDK import, export inspection,
SessionManager, settings, configuration, real session creation and disposal.
There is no fabricated before-startup child marker or synthetic natural-exit
marker. The independent parent observes spawn, stream chunks, exit and close.

The real child budget is 10 seconds (not an increased historical timeout).
Synthetic timeout budget is 500 ms. Timeout records child `/proc/<pid>/status`
and supervisor resource usage, sends SIGTERM, escalates to SIGKILL after 250 ms,
and bounds remaining stream drainage by another 250 ms. Collected chunks retain
parent observation times and raw content; chunk boundaries are not marker
boundaries. Output over 1 MiB per stream triggers termination. Exit signal and
sent signals are separate observations. A drain deadline is explicit, never
misreported as a natural exit. The outer bootstrap bounds its worker at 35 seconds;
the canonical shell command adds a final 45-second guard.

## Local output and limitations

The bootstrap prints `Evidence: <root>` on stderr and retains `inputs.json`
(source revision, dirty status, per-source SHA-256, lock identity, pins,
filesystem/OS/runtime metadata, selected profile, canonical scratch parent, fixture
digest and Node/Git/timeout/unshare/time binary paths, versions and SHA-256), `execution.json` (exact inner argv, UTC start/end,
exit/signal/error), and exact worker stdout/stderr logs. Each probe retains its
own `results.json`, stdout/stderr, timestamps, duration, assertions, signals,
timeouts and partial output. These disposable outputs are deliberately retained
for the parent, not written into shared evidence paths or the source tree. The
parent owns sanitized exact-revision retention, independent manifests and cleanup.
Source hashes distinguish dirty implementations sharing the same HEAD.

Historical references, read-only:
`spikes/unblock/pi.test.mjs` and
`evidence/unblock/wsl2/877d9948-73be-4cf5-a07b-018fa0a62e5f/pi.log`.
The latter only records `spawnSync /usr/bin/node ETIMEDOUT`, exit 1. This direct
probe differs in supervision, isolation and scope, so success cannot reproduce
or explain that historical failure. No mounted-filesystem comparison has run;
no filesystem root cause is established. Test-runner lifecycle comparison,
simulated transport, tasks/tools, cancellation, persistence/resume and other
platforms remain NOT RUN. Formal independent Verify remains unauthorized.

## Observed implementation checks

- Public-contract RED: 0/3 passed, exit 1, retained at
  `/tmp/gtr-wp02-diagnostics-KQRUIx`. The lifecycle expected exit 0 but observed
  the unimplemented exit 1; synthetic contracts lacked required result metadata.
- GREEN: 3/3 passed, exit 0, retained at
  `/tmp/gtr-wp02-diagnostics-pyhpZX`; 1704.337014 ms reported by Node's test runner.
- Final self-test rerun: 3/3 passed, exit 0, retained at
  `/tmp/gtr-wp02-diagnostics-3ws2RD`; 1220.843012 ms reported by Node.
- Standalone direct lifecycle: PASS, child and wrapper exit 0, empty child stderr,
  no signal or timeout, 17 ordered child markers and 3/3 assertions; observed
  child duration 442.344385 ms. Output:
  `/tmp/gtr-wp02-diagnostics-eYIO6G` (source HEAD
  `bcac36894512ff76e39e581bec1d5ae1672adc87`, with this untracked source unit).
- Initial bootstrap check failed with EACCES reading `/proc/1/ns/net` before
  scratch creation. It was corrected to inspect the current single-user mapping,
  interfaces and routes without weakening the mandatory `unshare -Urn` command.

S3: local ext4 copy and metadata covered. S4: no installation, credentials or
network operations covered for this unit. S8: initial lifecycle and supervisor
observations covered only; historical reproduction/transport/tool stages open.
S13: disposable raw attribution covered; canonical exact-revision evidence and
SHA256SUMS remain parent-owned. No ADR or full-spike status is promoted.
