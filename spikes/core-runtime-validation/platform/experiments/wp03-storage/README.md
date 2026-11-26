# WP-03 standalone disk persistence slice (T14)

Apply public self-tests only; not independent Verify or a benchmark. Requires Linux x64 WSL2/ext4, Node 24.22.3 and the verified read-only fixture `/tmp/gtr-crv-wp01.aATgmHbk/frozen/node_modules` (better-sqlite3 12.11.1). No install, rebuild, credential access or provider/network calls.

Run from repository root:

```sh
timeout --signal=TERM --kill-after=5s 60s /bin/bash -c 'umask 077; root=$(mktemp -d /tmp/gtr-crv-wp03-storage.XXXXXXXX); exec env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" TMPDIR="$root" unshare -Urn /usr/bin/node spikes/core-runtime-validation/platform/experiments/wp03-storage/run.mjs'
```

The runner prints its private evidence root, copies only these sources into it, links the frozen dependency directory for resolution (never writes to it), and supervises the public tests (30 seconds) and each CLI child (15 seconds). Entire invocation has a 60-second limit and 5-second kill grace. Run metadata includes revision, dirty status, source/lock/native-addon digests, environment, streams, limits and outcomes. Tests keep databases and raw output in that distinct root. All connections close normally; evidence is intentionally retained, not deleted. Parent owns evidence inspection, canonical archival and exact-revision reruns/commits.

Both real bindings execute the same synthetic SQL: schema v1, close/reopen, successful v2 migration, failed transactional DDL/DML/header v3 migration with rollback (including sequence counter), valid v3 recovery, integrity, online backup while committed WAL exists, separate-file restore, reopen and independent restore mutation. Header means logical SQLite `user_version`, `schema_version` and `application_id` values, not byte-for-byte physical pages. Rollback compares all three unchanged. SQLite online backup has a destination-local schema cookie: source/backup logical content must match, and restore must match the backup including its cookie. The `node:sqlite` backup API is the equivalent comparison; failures remain separate test failures and never skip better-sqlite3.

No existing database paths are accepted. No saver database, contention, cross-process persistence, crash, concurrent writers, scoped retrieval, performance, platform portability or production readiness claim. Read-only fixture reuse is dependency reuse, not a security sandbox. Network namespace blocks egress; it is not a filesystem access-control boundary. Cleanup reports closed handles and retained artifacts, not physical deletion. If the outer watchdog kills the supervisor before metadata finalization, partial files are retained but final metadata may be absent; report that limitation rather than infer success.
