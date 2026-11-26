# WP-01 platform evidence — WSL2

- Cycle: `core-runtime-validation`; run: `20261126T170622Z-wp01-e85b32ac`; status: **PARTIAL**.
- Approved main: `2c7f74c1453474fde276581c656c17f5d8aa8197`; platform source: `e85b32ac3a6e332539db5a322c74aed98221c665`.
- Retained scope: public npm lock resolution and registry archive review; disposable script-disabled clean and offline frozen npm installs; platform contract checks; strict TS compilation and execution; ESM import and minimum native loader probes; pnpm local workspace checks; audit and SBOM. No provider inference, Pi sessions, persistence durability, LangGraph workflows, non-WSL2 matrix or independent SDD Verify.
- The platform source paths were clean at runtime start; the ODD tracking document was modified. `$HOME` in retained evidence masks the private home prefix. `redactions.json` lists touched files; original files remain in the private disposable lab. All other retained command stdout/stderr are from observed runs, not reconstructed successes.
- `SHA256SUMS` covers this directory only and omits itself. No historical file or historical checksum manifest was changed.

## Reading order

1. [Checkpoint report](../../../../docs/changes/core-runtime-validation/WP-01_PLATFORM_REPORT.md) for acceptance status and proposed remediation.
2. `environment.json` and `results.json` for platform, source, timestamps, commands, exits, timeout status and resource usage. `logs/` holds raw command streams and per-command `/usr/bin/time -v` observations. The full large stdout records for the SBOM, dependency tree, and audit are at `sbom.cdx.json`, `npm-tree.json`, and `npm-audit.json` respectively.
3. `package.json` and `package-lock.json` are exact copies of the committed candidate inputs. `registry-inventory.jsonl` records every locked path and version, declared license, native/platform/engine metadata and detected lifecycle hooks. `registry-review.json` includes the preserved first failure and the bounded three-archive correction; `logs/initial-preinstall.*` and `logs/preinstall-correction.*` preserve their streams. Registry SHA-512 is content validation against the lock, not publisher identity.
4. `commands/` contains the runtime and pnpm follow-up collectors as run and the corrected archive-review collector. The first archive inspection version itself was not retained; its outputs are. `run-platform.py` reported a nonzero result. The first pnpm failure is distinct from the scoped workspace follow-up; the blocked `better-sqlite3` binding remains in the raw logs. `pnpm-lock.workspace.yaml` records the resulting local workspace lock, not a replacement for the npm candidate lock.

## Reproduction boundaries

Start from the recorded source commit with an empty ext4 fixture. Keep npm user/global configuration in separate empty locations, retain TLS validation, and use the exact `package-lock.json`. Use only the authorized npm registry for archive review and npm installation. For npm installation use `--ignore-scripts`; for frozen and runtime runs remove network access, import only the tested entry points and keep credentials out of the environment and HOME. The local runner verified the `better-sqlite3` constructor could not load an addon in that recipe; do not enable its default hook as a workaround. Assess separately any native build prerequisites and outcomes.

No databases, installed dependencies, compiler output, caches or unpublished binaries are retained. Runtime timings are command/resource observations, not performance benchmarks.
