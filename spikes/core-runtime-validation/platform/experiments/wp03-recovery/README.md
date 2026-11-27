# WP-03 recovery / T16 — Apply experiment

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Scope: S3 (native WSL2/ext4 metadata), S4 (offline fixture, empty environment/config,
network namespace), S10 (cross-process WAL snapshots, independent writer contention,
busy timeout, recovery before/after commit and integrity), S13 (pins and raw evidence).
This is not independent SDD Verify, full WP-03 validation or ADR adoption.

## Reproduction

From the repository root, with the already approved offline-built WP-01 fixture:

```sh
bash spikes/core-runtime-validation/platform/experiments/wp03-recovery/run.sh \
  --fixture /absolute/offline-fixture --scratch-parent /absolute/ext4-scratch \
  --platform-profile wsl2
```

No installation, build or network access. Requires Node 24.22.3 at `/usr/bin/node`,
Linux x64, an existing ext4 scratch parent, user/network namespaces, GNU time and timeout.
All three options are required; choose `wsl2` for a Microsoft WSL2 kernel or `linux`
for native Linux. The fixture must be account-owned, not group/world-writable, and
match the current platform manifest and pinned lock. Its canonical `node_modules`
target and the scratch resolution symlink must stay inside the fixture. Metadata
records profile, full fixture digest and toolchain paths/versions/SHA-256 identities;
the runner asserts the fixture digest is unchanged after the suite.
The script creates a unique mode-0700 `gtr-crv-wp03-recovery.*` under the validated parent,
uses `env -i`, empty HOME/XDG directories, `unshare -Urn`, and a 60-second outer
limit with two-second kill grace. The runner checks the platform, environment,
loopback-only namespace and empty routing table. It checks both frozen lock digests
(`784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455`),
requires actual `better-sqlite3@12.11.1`, copies only this unit's sources to scratch
and symlinks the selected fixture's `node_modules` there.
Do not replace that fixture or run package lifecycle scripts. Direct `run.mjs`
accepts only the three bootstrap options; its root remains the private `TMPDIR`.

Four public process-contract tests use JSON-line stdio acknowledgements as barriers.
No fixed sleeps determine transaction order. Each actor owns a real SQLite connection
with WAL, FULL synchronous and 150 ms busy timeout. Read assertions include complete
ordered rows and AUTOINCREMENT sequence. A live reader retains its old snapshot
while another process commits; after ending its transaction it sees that commit.
An independent writer waits for SQLITE_BUSY, rejects without changing visible rows
or the sequence, then writes successfully after rollback releases the lock.
Crash tests acknowledge an inserted uncommitted transaction or a completed COMMIT,
then deliver SIGKILL to that exact tracked child, wait for its authentic close signal,
reopen in a new process, check rows/sequence/integrity and perform a further write.

Actors are lifetime-bounded to 12 seconds; tests also have 12-second limits and the
suite supervisor has 50 seconds. Teardown kills only tracked live children and waits
for close. No detached actors or unrelated PID/group signalling. Successful actors
must exit 0 with no signal and empty stderr; intentional crashes must exit with null
status and SIGKILL, not a timeout. Child stdout contains the exact protocol transcript;
actor JSON records preserve it with stderr, argv, timestamps, elapsed times, exit,
signal, timeout and resourceUsage per response. Crash records include pre-kill proc
status/stat samples. The suite captures streams and aggregate GNU time resources.

Private evidence is intentionally retained (including failed runs and disposable DBs):
`run-start.json`, `run.json`, `stdout.txt`, `stderr.txt`, `actor-*.json`, source copies,
`SHA256SUMS`, plus outer streams/status/times and `resources.txt`. The scoped digest
manifest covers source copies, run records, suite streams and actor records; outer
files finish later and are not in that manifest. Parent must inspect/sanitize and
retain canonical exact-revision evidence; dirty-source digests are not a committed
revision result. Test DB directories are retained as evidence under this private
run root, not temporary directories to be silently cleaned.

## Limitations

Actual independent processes and native binding, not simulated WAL. Process death
is not power loss, filesystem corruption or Windows/macOS evidence. Busy timing is a
bounded observation, not a throughput benchmark or scheduling guarantee. No native
`node:sqlite` comparison is needed for this correctness slice. No retrieval, saver,
backup or migration coverage follows from this unit. No production design selection,
review receipt, full spike closure, independent Verify or Archive claim is made.
