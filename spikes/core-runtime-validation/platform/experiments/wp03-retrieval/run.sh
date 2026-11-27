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
assert.ok(options.runnerArgs.length <= 2);
api.assertProfile(options.platformProfile, { release: release() });
const fixture = api.validateFixture({ fixture: options.fixture, platformRoot: join(process.argv[2], '../..'),
  expectedLockSha256: '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455' });
const scratchParent = api.validateScratchParent(options.scratchParent, { checkAncestry: true });
api.assertSeparatePaths(fixture.realpath, scratchParent);
console.log(scratchParent);
NODE
)" || exit "$?"
umask 077
# The shared parser above validates options; separate only the existing stage/pattern.
bootstrap_args=()
runner_args=()
while (( $# )); do
  case "$1" in
    --fixture|--scratch-parent|--platform-profile) bootstrap_args+=("$1" "$2"); shift 2 ;;
    *) runner_args+=("$1"); shift ;;
  esac
done
root="$(mktemp -d "$scratch_parent/gtr-crv-wp03-retrieval.XXXXXXXX")" || exit "$?"
chmod 700 "$root" || exit "$?"
printf 'Retained private run: %s\n' "$root"
date -u +%FT%TZ > "$root/outer-start.txt" || exit "$?"
env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" TMPDIR="$root" /usr/bin/unshare -Urn /usr/bin/timeout --signal=TERM --kill-after=2s 60s /usr/bin/time -v -o "$root/resources.txt" /usr/bin/node "$source_dir/run.mjs" "${bootstrap_args[@]}" "$root" "${runner_args[0]:-green}" "${runner_args[1]:-.*}" > "$root/outer.stdout" 2> "$root/outer.stderr"
code=$?
printf '%s\n' "$code" > "$root/outer-exit.txt"
date -u +%FT%TZ > "$root/outer-end.txt"
(cd "$root" && sha256sum outer-start.txt outer-end.txt outer-exit.txt outer.stdout outer.stderr resources.txt SHA256SUMS > OUTER-SHA256SUMS)
printf 'Outer exit: %s; streams: %s/{test,outer}.{stdout,stderr}\n' "$code" "$root"
exit "$code"
