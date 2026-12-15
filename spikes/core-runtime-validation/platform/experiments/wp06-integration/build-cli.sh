#!/usr/bin/env bash
set -euo pipefail
EXP=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
PLATFORM=$(cd -- "$EXP/../.." && pwd -P)
cd "$PLATFORM"
[[ $(node --version) == v24.22.3 && $(node -p 'process.versions.modules') == 137 ]] || { echo 'Activate the frozen GTR-AI toolchain first.' >&2; exit 1; }
./node_modules/.bin/tsc --project "$EXP/tsconfig.wp06.json"
BUILD="$EXP/.wp06-build"
cp -- "$EXP/persistence.sql" "$BUILD/"
for f in execution-gate synthetic-transport pi-adapter graph-adapter external-fixture external-port integration-actor; do
  cp -- "$EXP/$f.mjs" "$BUILD/"
done
cp -- "$EXP/test/integration.test.mjs" "$EXP/test/cli.test.mjs" "$BUILD/test/"
echo "CLI built: $BUILD/cli.js"
