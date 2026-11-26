#!/bin/bash
set -u
source_dir="$(cd -- "$(dirname -- "$0")" && pwd)"
root="$(mktemp -d /tmp/gtr-crv-wp03-retrieval.XXXXXXXX)"
chmod 700 "$root"
printf 'Retained private run: %s\n' "$root"
date -u +%FT%TZ > "$root/outer-start.txt"
env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" XDG_CACHE_HOME="$root/cache" TMPDIR="$root" /usr/bin/unshare -Urn /usr/bin/timeout --signal=TERM --kill-after=2s 60s /usr/bin/time -v -o "$root/resources.txt" /usr/bin/node "$source_dir/run.mjs" "$root" "${1:-green}" "${2:-.*}" > "$root/outer.stdout" 2> "$root/outer.stderr"
code=$?
printf '%s\n' "$code" > "$root/outer-exit.txt"
date -u +%FT%TZ > "$root/outer-end.txt"
(cd "$root" && sha256sum outer-start.txt outer-end.txt outer-exit.txt outer.stdout outer.stderr resources.txt SHA256SUMS > OUTER-SHA256SUMS)
printf 'Outer exit: %s; streams: %s/{test,outer}.{stdout,stderr}\n' "$code" "$root"
exit "$code"
