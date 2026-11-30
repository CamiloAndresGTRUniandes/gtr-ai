#!/bin/bash
# Review draft. Never run without separate operator authorization; see INDEPENDENT_PREPARATION.md.
set -euo pipefail
umask 077
# The operator must launch through env -i (documented contract); do not source configuration.
[[ $# == 6 ]] || { printf '%s\n' 'Expected transport parent commit tree inputs-sha256 toolchain-sha256' >&2; exit 2; }
transport=$1 parent=$2 commit=$3 tree=$4 input_hash=$5 tool_hash=$6
export PATH=/usr/bin:/bin LANG=C LC_ALL=C
[[ $(id -u) != 0 && $(uname -sm) == 'Linux x86_64' ]]
[[ $commit =~ ^[0-9a-f]{40}$ && $tree =~ ^[0-9a-f]{40}$ ]]
[[ $input_hash =~ ^[0-9a-f]{64}$ && $tool_hash =~ ^[0-9a-f]{64}$ ]]
for directory in "$transport" "$parent"; do
  [[ $directory == /* && $(realpath -e -- "$directory") == "$directory" && -d $directory ]]
done
[[ $transport != "$parent" && $parent != "$transport/"* && $transport != "$parent/"* ]]
[[ $(stat -c %u "$parent") == "$(id -u)" && $(stat -c %a "$parent") == 700 ]]
[[ $(findmnt -n -o FSTYPE -T "$parent") == ext4 ]]
[[ ,$(findmnt -n -o OPTIONS -T "$transport"), == *,ro,* ]]
# Parent ancestry, mount independence, caps and absence of host sharing are operator gates.
work=$(mktemp -d -- "$parent/preparation.XXXXXXXX")
export HOME="$work/home" TMPDIR="$work/tmp" XDG_CONFIG_HOME="$work/config"
export XDG_CACHE_HOME="$work/xdg-cache" XDG_DATA_HOME="$work/data"
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null GIT_ATTR_NOSYSTEM=1
export GIT_TERMINAL_PROMPT=0 GIT_CONFIG_SYSTEM=/dev/null
mkdir "$HOME" "$TMPDIR" "$XDG_CONFIG_HOME" "$XDG_CACHE_HOME" "$XDG_DATA_HOME" "$work/evidence"
evidence=$work/evidence
printf '%s\n' "$work"
trap 'rc=$?; trap - EXIT; printf "%s\n" "$rc" > "$evidence/script.exit"; if ((rc)); then printf "%s\n" INCOMPLETE >&2; fi; exit "$rc"' EXIT
exec >"$evidence/script.stdout" 2>"$evidence/script.stderr"
set -x
printf '%s\n' "$commit" "$tree" "$input_hash" "$tool_hash" > "$evidence/expected"
cp -- "$0" "$evidence/prepare-independent.sh"
ulimit -a > "$evidence/limits"
while IFS= read -r line; do printf '%s\n' "$line"; done < /proc/self/cgroup > "$evidence/cgroup"
findmnt > "$evidence/mounts"
uname -a > "$evidence/kernel"
# Reject links (including hard links), sockets, devices, FIFOs and unsafe names before copying.
audit_directory() {
  local root=$1 list=$2 path rel
  find "$root" -mindepth 1 -print0 > "$list"
  while IFS= read -r -d '' path; do
    rel=${path#"$root/"}
    [[ $rel =~ ^[a-zA-Z0-9_./+-]+$ && /$rel/ != */../* && /$rel/ != */./* ]]
    [[ ! -L $path ]]
    if [[ -f $path ]]; then [[ $(stat -c %h -- "$path") == 1 ]]; else [[ -d $path ]]; fi
  done < "$list"
}
audit_directory "$transport" "$evidence/transport.entries"
# No old tar input, general archive, fixture or implementation mount is accepted.
find "$transport" -mindepth 1 -maxdepth 1 -print0 > "$evidence/transport.top"
while IFS= read -r -d '' path; do
  case ${path#"$transport/"} in
    source.bundle|INPUTS.sha256|TOOLCHAIN.sha256|OPERATOR.txt|cache) ;;
    *) printf 'Unexpected transport entry: %s\n' "$path" >&2; exit 1 ;;
  esac
done < "$evidence/transport.top"
[[ -d $transport/cache/_cacache ]]
[[ $(find "$transport/cache" -mindepth 1 -maxdepth 1 -printf '%f\n') == _cacache ]]
mkdir "$work/input"
cp -R --no-dereference -- "$transport/." "$work/input/"
audit_directory "$work/input" "$evidence/private-input.entries"
cd "$work/input"
printf '%s  INPUTS.sha256\n' "$input_hash" | sha256sum --strict -c -
printf '%s  TOOLCHAIN.sha256\n' "$tool_hash" | sha256sum --strict -c -
# Validate all manifest names before sha256sum opens them. Require complete file coverage.
: > "$evidence/input.names"
while IFS= read -r line || [[ -n $line ]]; do
  [[ $line =~ ^[0-9a-f]{64}'  '([a-zA-Z0-9_./+-]+)$ ]]
  rel=${BASH_REMATCH[1]}
  [[ $rel != /* && /$rel/ != */../* && /$rel/ != */./* && $rel != INPUTS.sha256 ]]
  [[ -f $rel && ! -L $rel ]]
  printf '%s\n' "$rel" >> "$evidence/input.names"
done < INPUTS.sha256
sort "$evidence/input.names" > "$evidence/input.sorted"
[[ $(uniq -d "$evidence/input.sorted" | wc -l) == 0 ]]
find . -type f ! -path ./INPUTS.sha256 -printf '%P\n' | sort > "$evidence/actual.sorted"
cmp "$evidence/input.sorted" "$evidence/actual.sorted"
sha256sum --strict -c INPUTS.sha256 > "$evidence/input.hash-check"
# Independently supplied toolchain inventory covers resolved tools, npm/node-gyp trees,
# /usr/include/node headers, Python/compiler/linker, shared libraries and trusted OS tools.
while IFS= read -r line || [[ -n $line ]]; do
  [[ $line =~ ^[0-9a-f]{64}'  '(/usr/[a-zA-Z0-9_./+-]+)$ ]]
  path=${BASH_REMATCH[1]}
  [[ /$path/ != */../* && /$path/ != */./* && -f $path ]]
  [[ $(realpath -e -- "$path") == "$path" ]]
done < TOOLCHAIN.sha256
[[ -s TOOLCHAIN.sha256 && -s OPERATOR.txt ]]
sha256sum --strict -c TOOLCHAIN.sha256 > "$evidence/toolchain.hash-check"
cp -- INPUTS.sha256 TOOLCHAIN.sha256 OPERATOR.txt "$evidence/"
# Match the complete pinned path, not a prefix; the inventory has already been verified.
require_pin() {
  local path=$1 label=$2
  sha256sum -- "$path" > "$evidence/$label.identity"
  grep -Fx -f "$evidence/$label.identity" "$work/input/TOOLCHAIN.sha256" > "$evidence/$label.pin"
}
# Every substantive command has separate raw streams, status and time/maximum RSS.
run() {
  local label=$1 seconds=$2 rc
  shift 2
  set +e
  /usr/bin/time -v -o "$evidence/$label.time" \
    timeout --signal=TERM --kill-after=5s "${seconds}s" "$@" \
    > "$evidence/$label.stdout" 2> "$evidence/$label.stderr"
  rc=$?
  set -e
  printf '%s\n' "$rc" > "$evidence/$label.exit"
  [[ $rc == 0 ]]
}
for tool in node npm git python3 make gcc g++ ld unshare; do
  resolved=$(realpath -e -- "$(command -v "$tool")")
  require_pin "$resolved" "$tool"
  printf '%s %s\n' "$tool" "$resolved" >> "$evidence/resolved-tools"
done
run node 10 node --version
[[ $(<"$evidence/node.stdout") == v24.22.3 ]]
run node-abi 10 node -p 'process.versions.modules'
[[ $(<"$evidence/node-abi.stdout") == 137 ]]
run npm 10 npm --version
[[ $(<"$evidence/npm.stdout") == 11.19.1 ]]
run python 10 python3 --version
run make 10 make --version
run gcc 10 gcc --version
run gxx 10 g++ --version
run linker 10 ld --version
run git-version 10 git --version
[[ -f /usr/include/node/node_version.h ]]
require_pin /usr/include/node/node_version.h header
# No inherited Git configuration, hooks, templates, replacements or checkout filters.
mkdir "$work/empty-template"
run init 10 git -c core.hooksPath=/dev/null init --template="$work/empty-template" "$work/source"
cd "$work/source"
run bundle 30 git bundle verify "$work/input/source.bundle"
run bundle-heads 10 git bundle list-heads "$work/input/source.bundle"
ref=refs/heads/spike/core-runtime-validation
[[ $(<"$evidence/bundle-heads.stdout") == "$commit $ref" ]]
run fetch 60 git -c core.hooksPath=/dev/null -c protocol.file.allow=always \
  fetch --no-tags "$work/input/source.bundle" "$ref:refs/input/candidate"
[[ $(git rev-parse "$commit^{commit}") == "$commit" ]]
[[ $(git rev-parse "$commit^{tree}") == "$tree" ]]
git ls-tree -rz "$commit" > "$evidence/source-tree"
while IFS= read -r -d '' entry; do
  mode=${entry%% *}; name=${entry#*$'\t'}
  [[ $mode == 100644 || $mode == 100755 ]]
  [[ $name =~ ^[a-zA-Z0-9_./+-]+$ && $name != /* && /$name/ != */../* && /$name/ != */./* ]]
done < "$evidence/source-tree"
run checkout 30 git -c core.hooksPath=/dev/null checkout --detach "$commit"
git status --porcelain=v1 --untracked-files=all > "$evidence/source.status"
[[ ! -s $evidence/source.status && $(git rev-parse HEAD) == "$commit" ]]
if git symbolic-ref -q HEAD; then exit 1; fi
platform=$work/source/spikes/core-runtime-validation/platform
lock=784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455
printf '%s  %s\n' "$lock" "$platform/package-lock.json" | sha256sum --strict -c -
mkdir "$work/fixture" "$work/npm-cache"
# Manifest is copied from this exact clean checkout, never an old fixture baseline.
cp -- "$platform/package.json" "$platform/package-lock.json" "$work/fixture/"
cp -R --no-dereference -- "$work/input/cache/_cacache" "$work/npm-cache/"
export npm_config_cache="$work/npm-cache" npm_config_userconfig=/dev/null
export npm_config_globalconfig=/dev/null npm_config_update_notifier=false
export npm_config_offline=true npm_config_ignore_scripts=true
export npm_config_audit=false npm_config_fund=false
cd "$work/fixture"
sha256sum package.json package-lock.json > "$evidence/fixture-input.sha256"
run install 300 npm ci --offline --ignore-scripts --no-audit --no-fund
sha256sum --strict -c "$evidence/fixture-input.sha256" > "$evidence/install-input-check"
run dependencies 30 npm ls --all --json
run pins 10 node --input-type=commonjs -e '
const a=require("node:assert/strict"),f=require("node:fs");
for(const [name,version] of [["better-sqlite3","12.11.1"],["sqlite-vec","0.1.9"]])
  a.equal(JSON.parse(f.readFileSync(`node_modules/${name}/package.json`,"utf8")).version,version);
console.log(JSON.stringify({node:process.version,abi:process.versions.modules,versions:process.versions}));'
# Only this reviewed native build is allowed. No prebuild-install or general lifecycle hooks.
gyp=/usr/lib/node_modules/npm/node_modules/node-gyp/bin/node-gyp.js
[[ -f $gyp ]]
require_pin "$gyp" node-gyp
run node-gyp-version 10 node "$gyp" --version
cd node_modules/better-sqlite3
run native-build 180 /usr/bin/unshare -Urn /usr/bin/node "$gyp" rebuild --release --nodedir=/usr --python=/usr/bin/python3 --jobs=2
cd "$work/fixture"
# node-gyp Make may hardlink these exact outputs; materialize them before fixture admission.
run build-output-links 30 node --input-type=module -e '
import { pathToFileURL } from "node:url";
const [source, fixture] = process.argv.slice(1);
const { materializeBuildOutputs } = await import(pathToFileURL(source));
console.log(JSON.stringify(materializeBuildOutputs(fixture)));
' "$platform/experiments/materialize-build-outputs.mjs" "$work/fixture"
run admission-load 15 node --input-type=commonjs -e '
const a=require("node:assert/strict"),f=require("node:fs"),c=require("node:crypto");
const vec=require("sqlite-vec"),Database=require("better-sqlite3");
const db=new Database(":memory:"); vec.load(db);
const builtin=new (require("node:sqlite").DatabaseSync)(":memory:",{allowExtension:true});
vec.load(builtin);
for(const connection of [db,builtin]) {
  const row=connection.prepare("select sqlite_version() as sqlite, vec_version() as vec").get();
  a.equal(row.vec,"v0.1.9"); console.log(JSON.stringify(row)); connection.close();
}
const paths=[require.resolve("better-sqlite3/build/Release/better_sqlite3.node"),vec.getLoadablePath()];
for(const path of paths) {
  const resolved=f.realpathSync(path); a.ok(resolved.startsWith(process.cwd()+"/node_modules/"));
  console.log(JSON.stringify({path:resolved,sha256:c.createHash("sha256").update(f.readFileSync(resolved)).digest("hex")}));
}'
# Retain actual native bytes' hashes in addition to the paths reported by the loader.
find node_modules -type f \( -name '*.node' -o -name '*.so' \) -print0 | \
  sort -z | xargs -0 -r sha256sum > "$evidence/native.sha256"
[[ -s $evidence/native.sha256 ]]
sha256sum --strict -c "$evidence/native.sha256" > "$evidence/native.hash-check"
cmp package.json "$platform/package.json"
cmp package-lock.json "$platform/package-lock.json"
run fixture-identity 120 node --input-type=module -e '
import { pathToFileURL } from "node:url";
const [platformRoot, fixture, expectedLockSha256] = process.argv.slice(1);
const { validateFixture } = await import(pathToFileURL(`${platformRoot}/experiments/runner-bootstrap.mjs`));
console.log(JSON.stringify(validateFixture({ fixture, platformRoot, expectedLockSha256 })));
' "$platform" "$work/fixture" "$lock"
cd "$work/input"
sha256sum --strict -c INPUTS.sha256 > "$evidence/input.final-check"
sha256sum --strict -c TOOLCHAIN.sha256 > "$evidence/toolchain.final-check"
cd "$evidence"
# Streams are still live: final evidence sealing and ADMITTED belong to the operator after exit.
printf '%s\n' PREPARED_PENDING_ADMISSION
