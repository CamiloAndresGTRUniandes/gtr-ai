# WP-03 standalone disk persistence slice (T14)

For independent reproduction use the [supervised launch contract](../../RUNNER_CONTRACT.md).

Apply public self-tests only; not independent Verify or a benchmark. Requires Linux x64/ext4, Node 24.22.3 and an existing verified offline fixture (better-sqlite3 12.11.1). No install, rebuild, credential access or provider/network calls.

Run from repository root:

```sh
fixture=/absolute/offline-fixture
scratch_parent=/absolute/ext4-scratch
profile=wsl2
scratch_parent="$(/usr/bin/node --input-type=module -e '
  import { validateScratchParent } from "./spikes/core-runtime-validation/platform/experiments/runner-bootstrap.mjs";
  console.log(validateScratchParent(process.argv[1]));
' "$scratch_parent")" || exit "$?"
timeout --signal=TERM --kill-after=5s 60s /bin/bash -c '
  umask 077
  root=$(mktemp -d "$2/gtr-crv-wp03-storage.XXXXXXXX") || exit "$?"
  exec env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" TMPDIR="$root" unshare -Urn /usr/bin/node spikes/core-runtime-validation/platform/experiments/wp03-storage/run.mjs --fixture "$1" --scratch-parent "$2" --platform-profile "$3"
' _ "$fixture" "$scratch_parent" "$profile"
```

All three bootstrap options are required; no positional arguments are accepted.
Choose `wsl2` for a Microsoft WSL2 kernel or `linux` for native Linux. The root
remains the private mode-0700 `TMPDIR`, directly under the validated scratch parent.
The fixture must be account-owned, not group/world-writable, and match the current
platform manifest and pinned lock. Its canonical `node_modules` target and the
scratch dependency symlink must resolve inside the fixture. Metadata records
profile, full fixture digest and toolchain paths/versions/SHA-256 identities;
the runner asserts an unchanged fixture digest after the suite.

The runner prints its private evidence root, copies only these sources into it, links the frozen dependency directory for resolution (never writes to it), and supervises the public tests (30 seconds) and each CLI child (15 seconds). Entire invocation has a 60-second limit and 5-second kill grace. Run metadata includes revision, dirty status, source/lock/native-addon digests, environment, streams, limits and outcomes. Tests keep databases and raw output in that distinct root. All connections close normally; evidence is intentionally retained, not deleted. Parent owns evidence inspection, canonical archival and exact-revision reruns/commits.

Both real bindings execute the same synthetic SQL: schema v1, close/reopen, successful v2 migration, failed transactional DDL/DML/header v3 migration with rollback (including sequence counter), valid v3 recovery, integrity, online backup while committed WAL exists, separate-file restore, reopen and independent restore mutation. Header means logical SQLite `user_version`, `schema_version` and `application_id` values, not byte-for-byte physical pages. Rollback compares all three unchanged. SQLite online backup has a destination-local schema cookie: source/backup logical content must match, and restore must match the backup including its cookie. The `node:sqlite` backup API is the equivalent comparison; failures remain separate test failures and never skip better-sqlite3.

No existing database paths are accepted. No saver database, contention, cross-process persistence, crash, concurrent writers, scoped retrieval, performance, platform portability or production readiness claim. Read-only fixture reuse is dependency reuse, not a security sandbox. Network namespace blocks egress; it is not a filesystem access-control boundary. Cleanup reports closed handles and retained artifacts, not physical deletion. If the outer watchdog kills the supervisor before metadata finalization, partial files are retained but final metadata may be absent; report that limitation rather than infer success.
