#!/bin/bash
set -u
source_dir="$(cd -- "$(/usr/bin/dirname -- "$0")" && pwd -P)" || exit "$?"
scratch_parent="$(/usr/bin/env -i PATH=/usr/bin:/bin /usr/bin/node --input-type=module - "$source_dir" "$@" <<'NODE'
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { release } from 'node:os';
import assert from 'node:assert/strict';
const api = await import(pathToFileURL(join(process.argv[2], '../runner-bootstrap.mjs')));
const options = api.readRunnerBootstrap(process.argv.slice(3));
assert.equal(options.runnerArgs.length, 0);
api.assertProfile(options.platformProfile, { release: release() });
const fixture = api.validateFixture({ fixture: options.fixture, platformRoot: join(process.argv[2], '../..'),
  expectedLockSha256: '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455' });
const scratchParent = api.validateScratchParent(options.scratchParent, { checkAncestry: true });
api.assertSeparatePaths(fixture.realpath, scratchParent);
console.log(scratchParent);
NODE
)" || exit "$?"
umask 077
root="$(mktemp -d "$scratch_parent/gtr-crv-wp03-saver.XXXXXXXX")" || exit "$?"
chmod 700 "$root" || exit "$?"
mkdir "$root/home" "$root/config" "$root/cache" "$root/tmp" || exit "$?"
printf 'Retained private run: %s\n' "$root"
date -u +%FT%TZ > "$root/outer-start.txt" || exit "$?"
env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" XDG_DATA_HOME="$root/home" TMPDIR="$root/tmp" /usr/bin/unshare -Urn /usr/bin/timeout --signal=TERM --kill-after=2s 45s /usr/bin/time -v -o "$root/resources.txt" /usr/bin/node "$source_dir/run.mjs" "$root" "$@" > "$root/outer.stdout" 2> "$root/outer.stderr"
code=$?
printf '%s\n' "$code" > "$root/outer-exit.txt"
date -u +%FT%TZ > "$root/outer-end.txt"
printf 'Outer exit: %s; streams: %s/outer.{stdout,stderr}\n' "$code" "$root"
exit "$code"
