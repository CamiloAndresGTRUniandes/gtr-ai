# Independent offline preparation — REVIEW DRAFT / NOT EXECUTED

Scope: T2, S2, S5–S6. This is preparation plus a load/version-only admission
proposal, not a runtime rerun, custom verifier, formal Verify, or acceptance of
SPIKE-ADR-01/02. Separate approval is required before any execution. No bundle is
created by this change. Exact target commit, tree and SHA-256 pins remain operator inputs.

## Operator gates (outside the script)

An authorized independent human owns provisioning, execution and admission; the
implementation author is not the sole verifier. Use a fresh separately provisioned
unprivileged Linux x64 VM or WSL2 distribution, with physically disabled guest
networking. A worktree, container alone, env -i,
network namespace or separate session is not this isolation boundary.

Before launch, independently inspect and record:
- Guest network hardware disconnected/disabled at the hypervisor/WSL boundary;
  no vNIC/egress, DNS, host forwarding, WSL localhost forwarding or host interop.
  A firewall rule or failed request is not proof. Do not test registry reachability.
- No implementation checkout mounts, legacy fixture mounts, host filesystem shares,
  sockets, agents, credentials, inherited environment or clipboard/file integration.
  Disable WSL automount/interop before use; if isolation cannot be demonstrated, STOP.
- Dedicated independent ext4 work volume, hard cap 2 GiB (check planned inputs,
  copies, fixture and retained evidence fit before starting), not a shared host
  directory or an expandable uncapped disk; private parent mode 0700, owned by the
  executing UID, canonical absolute path, all ancestors non-writable by other users.
- Externally enforced 2-vCPU quota, 2 GiB memory with swap disabled, 256 tasks,
  600 CPU-seconds aggregate, 20-minute wall deadline, 512 MiB maximum individual
  file size (including the bundle), and the hard disk cap. Provision limits outside the script.
  Record actual hypervisor/cgroup/quota/limit settings and independently verify
  enforcement for the complete descendant process tree, not just the shell.
- An external supervisor outside the capped guest workload records raw stdout,
  stderr, exact invocation, environment, start/end, exit/signal, resource usage,
  effective limits, disk/OOM events and descendant termination. Whole-group timeout
  must retain evidence even on SIGKILL, disk exhaustion or guest interruption.
  Do not start without a durable separate operator evidence destination.

Provision Node v24.22.3 (module ABI 137), npm 11.19.1, working unprivileged user/network namespaces
and the reviewed local compiler/Make/Python,
Node headers under /usr, npm-bundled node-gyp and trusted OS tools beforehand.
No installer, privileged operation or network configuration belongs in the script.
Record OS image identity, architecture, kernel and exact package versions.
Independently audit the complete resolved toolchain, npm/node-gyp dependency trees,
headers, compiler/linker/Python, shared libraries and shell/core utilities. Create a
SHA-256 inventory of their canonical regular-file paths under /usr, including
/usr/include/node/node_version.h and
/usr/lib/node_modules/npm/node_modules/node-gyp/bin/node-gyp.js. Pin this inventory
out of band; symlinked command entry points must resolve to inventoried real files.
Completeness of this inventory is an operator responsibility, not inferred by the script.

## Approved read-only transport (no generic tar import)

Review and approve a physically read-only, stable transport directory. No concurrent
writer, host share, directory substitution or credentials is allowed. Its only entries:

```text
source.bundle          # full Git bundle advertising only refs/heads/spike/core-runtime-validation
INPUTS.sha256          # strict lowercase SHA256 + two spaces + relative filename
TOOLCHAIN.sha256       # same syntax, canonical absolute /usr regular-file paths
OPERATOR.txt           # signed/attributable gate checks, caps, provenance and approval IDs
cache/_cacache/         # ONLY required frozen-lock npm cache content and index data
```

INPUTS.sha256 lists every regular file except itself, including all cache files,
source.bundle, TOOLCHAIN.sha256 and OPERATOR.txt, without duplicates. Use simple
ASCII names (letters, digits, underscore, dot, slash, plus, hyphen); no absolute
input names, empty components, traversal, links (including hard links), special
files, extra directories or archives. Verify that the bundle advertises only the approved commit on that branch.
Review cache indexes for private registry URLs,
credentials and unrelated data before transport. Cache provenance must map to the
frozen lock; npm integrity checks are additional, not a substitute for input hashes.
The old A1 tar input is rejected: do not extract it, rename it to source.bundle,
import an old node_modules tree, or support any hidden legacy fixture mount.
The script copies into exclusive private state, re-audits types/names, verifies
out-of-band manifest hashes, then verifies complete content hashes AFTER copying.
It never extracts a general archive. npm alone unpacks its locked packages;
normal npm-generated executable links are not imported transport links.

Independently pin the reviewed script hash, full 40-hex commit/tree, INPUTS.sha256
hash and TOOLCHAIN.sha256 hash in the operator run record. Validate the script
against that pin before launch. Never execute/source OPERATOR.txt or a manifest.
The frozen lock must be exactly SHA-256
`784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`.

## Preparation invocation (future authorization only)

The following is a contract, not an instruction to execute now. Substitute only
operator-approved absolute paths and independently pinned values; use a foreground
external supervisor with the caps above. The reviewed script path must be absolute.

```sh
/usr/bin/timeout --verbose --signal=TERM --kill-after=5s 20m \
  /usr/bin/env -i PATH=/usr/bin:/bin LANG=C HOME=/nonexistent \
  /bin/bash --noprofile --norc /approved/prepare-independent.sh \
  /approved/read-only-transport /independent-ext4/private-parent \
  COMMIT40 TREE40 INPUTS_SHA256 TOOLCHAIN_SHA256
```

The script prints its exclusively created workspace path before redirecting its raw
streams there. No cleanup, overwrite, fallback, retry or automatic resumption occurs.
Early failures and forced termination may leave no script.exit: retain that state and
the supervisor's evidence as INCOMPLETE, never reinterpret absence as success.

Preparation uses sanitized Git configuration/environment, no hooks/templates,
rejects source symlinks/submodules, and checks an exact detached clean checkout.
It copies package.json and package-lock.json from THAT checkout into the fixture.
Node API module ABI `137` is asserted before npm starts. Only private npm state is
used: `npm ci --offline --ignore-scripts --no-audit --no-fund`. Input hashes do not
prove offline cache completeness; any cache miss or nonzero install is a stop, with
no network fallback or retry.
Only better-sqlite3@12.11.1 is compiled using the local node-gyp inside `unshare -Urn`
with a 180-second limit: `rebuild --release --nodedir=/usr --python=/usr/bin/python3 --jobs=2`.
No lifecycle/prebuild downloads. The pinned Make build may generate hardlinks for
three `Release` COPY targets (the addon, the test extension, and `sqlite3.a`). The
script records and materializes only those exact canonical output pairs when they
share one inode with exactly two links; ordinary identical independent copies are
left unchanged. Bytes and safe modes must match; unexpected paths, mismatches and
extra links stop admission. The general fixture validator still rejects hardlinks.
sqlite-vec@0.1.9 comes from the pinned lock. The bounded smoke opens in-memory
SQLite only, loads vec on both bindings, checks vec version, records SQLite/Node/ABI
versions, resolved paths and native hashes; it performs no experiment or model call.
The checked-out runner validator then records the exact admitted fixture digest and
rejects unsupported entries. The operator must keep source and fixture read-only
for reproduction and recheck their identities without changing their permissions.

## Admission is a separate operator step

Successful script exit means PREPARED_PENDING_ADMISSION, never ADMITTED. Before
admission, the independent operator checks all gates and raw streams, every command
exit (including script.exit=0), clean checkout, frozen manifest/lock, npm dependency
inventory, Node ABI `137`, resolved toolchain/header hashes, native identities and
`build-output-links.stdout` (pair dispositions and hashes). Check completeness
of toolchain coverage and that the installed Linux x64 vec artifact is lock-derived.
Review compiler warnings and actual caps/usage; any timeout, kill, missing evidence,
hash mismatch or unapproved input means INCOMPLETE/REJECTED, no retry or cleanup.

After the process and all descendants have exited, seal all retained evidence,
including script streams/status, supervisor records and the operator's signed
admission decision. In an operator-owned evidence directory containing only regular
files and no previous seal, standard foreground shell commands suffice:

```sh
set -euo pipefail
find . -type f ! -path ./SHA256SUMS -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS
# Run only after every gate and the independent completeness review succeeded:
sha256sum --strict -c SHA256SUMS && printf '%s\n' ADMITTED
```

Capture the final hash-check streams, exit and ADMITTED in a separate operator
receipt bound to the SHA256SUMS hash; do not include a live stream in its own seal.
ADMITTED means only this fixture passed preparation/admission, not runtime success.
Retain rejected and incomplete workspaces verbatim; sanitize copies before sharing.

## Future runtime / formal Verify contract

STOP after admission. A later separately approved invocation must identify the
exact admitted source commit/tree, fixture and evidence hashes, absolute fixture
and fresh scratch-parent paths, platform profile (linux or wsl2), exact existing
runner command and arguments, external caps/supervisor and expected evidence.
Use the [supervised runner contract](../../../spikes/core-runtime-validation/platform/RUNNER_CONTRACT.md)
with explicit fixture, scratch-parent and platform-profile options; no hidden fixture,
ambient credentials, source changes or automatic experiment selection.
Runtime reproduction and formal independent Verify each require their own approval
and independent disposition. This draft initiates neither and does not weaken any
existing verifier restriction. Historical evidence and ADR statuses remain unchanged.

## Finding coverage and limits

| Finding | Proposed control (execution proof still pending) |
|---|---|
| A1-F01 | Actual cache/_cacache copied as private npm-cache/_cacache; offline ci. |
| A1-F02 | Exact detached checkout; fixture manifest/lock copied from it and compared. |
| A1-F03 | Separate fresh guest, disconnected networking, no host/implementation sharing. |
| A1-F04 | Pending preparation marker; independent post-exit sealed admission only. |
| A1-F05 | Canonical owned 0700 parent, exclusive mktemp workspace; no overwrite. |
| A1-F06 | External verified CPU/time/memory/tasks/file/disk caps; retained forced exits. |
| A1-F07 | Independently pinned toolchain/headers; scoped build and native load/identity. |
| A1-F08 | Pinned complete private-copy hashes; no tar, links, specials or traversal. |

S2: preserve existing work, pins and historical evidence. S5: reviewable correction
of all eight findings, not a claim of their runtime closure. S6: independent operator
and staged approvals, no formal Verify. Static validation only is authorized here.
