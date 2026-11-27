#!/bin/bash
set -u
source_dir="$(cd -- "$(/usr/bin/dirname -- "$0")" && pwd -P)" || exit "$?"
scratch_parent="$(/usr/bin/env -i PATH=/usr/bin:/bin /usr/bin/node --input-type=module - "$source_dir/../runner-bootstrap.mjs" "$@" <<'NODE'
import assert from 'node:assert/strict';
import { realpathSync } from 'node:fs';
import { release } from 'node:os';
import { pathToFileURL } from 'node:url';
const { readRunnerBootstrap, assertProfile, validateScratchParent, assertSeparatePaths } = await import(pathToFileURL(process.argv[2]));
const options = readRunnerBootstrap(process.argv.slice(3));
assert.equal(options.runnerArgs.length, 0, 'Wrapper accepts only bootstrap options');
assertProfile(options.platformProfile, { release: release() });
const scratchParent = validateScratchParent(options.scratchParent, { checkAncestry: true });
assertSeparatePaths(realpathSync(options.fixture), scratchParent);
console.log(scratchParent);
NODE
)" || exit "$?"
umask 077
root="$(mktemp -d "$scratch_parent/gtr-crv-wp04-approval.XXXXXXXX")" || exit "$?"
chmod 700 "$root" || exit "$?"
mkdir "$root/home" "$root/config" "$root/cache" "$root/tmp" || exit "$?"
printf 'Retained private run: %s\n' "$root"
date -u +%FT%TZ > "$root/outer-start.txt" || exit "$?"
env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" XDG_DATA_HOME="$root/home" TMPDIR="$root/tmp" /usr/bin/unshare -Urn /usr/bin/timeout --signal=TERM --kill-after=2s 120s /usr/bin/time -v -o "$root/resources.txt" /usr/bin/node "$source_dir/run.mjs" "$root" "$@" > "$root/outer.stdout" 2> "$root/outer.stderr"
code=$?
printf '%s\n' "$code" > "$root/outer-exit.txt"
date -u +%FT%TZ > "$root/outer-end.txt"
(cd "$root" && sha256sum outer-start.txt outer-end.txt outer-exit.txt outer.stdout outer.stderr resources.txt >> SHA256SUMS)
printf 'Outer exit: %s; streams: %s/outer.{stdout,stderr}\n' "$code" "$root"
exit "$code"
