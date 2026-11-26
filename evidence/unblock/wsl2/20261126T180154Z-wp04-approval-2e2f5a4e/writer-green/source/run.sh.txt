#!/bin/bash
set -u
source_dir="$(cd -- "$(dirname -- "$0")" && pwd)"
root="$(mktemp -d /tmp/gtr-crv-wp04-approval.XXXXXXXX)"
chmod 700 "$root"
mkdir "$root/home" "$root/config" "$root/cache" "$root/tmp"
printf 'Retained private run: %s\n' "$root"
date -u +%FT%TZ > "$root/outer-start.txt"
env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" XDG_DATA_HOME="$root/home" TMPDIR="$root/tmp" /usr/bin/unshare -Urn /usr/bin/timeout --signal=TERM --kill-after=2s 120s /usr/bin/time -v -o "$root/resources.txt" /usr/bin/node "$source_dir/run.mjs" "$root" > "$root/outer.stdout" 2> "$root/outer.stderr"
code=$?
printf '%s\n' "$code" > "$root/outer-exit.txt"
date -u +%FT%TZ > "$root/outer-end.txt"
(cd "$root" && sha256sum outer-start.txt outer-end.txt outer-exit.txt outer.stdout outer.stderr resources.txt >> SHA256SUMS)
printf 'Outer exit: %s; streams: %s/outer.{stdout,stderr}\n' "$code" "$root"
exit "$code"
