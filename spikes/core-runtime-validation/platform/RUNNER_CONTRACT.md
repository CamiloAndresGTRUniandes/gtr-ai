# Supervised component runner contract

These are the launch commands for **future, separately authorized** component reproduction. The ported runners are new revisions of the adapters, not byte-identical reruns. The experimental probes, actors, children, suites, and their original assertions are unchanged. Do not use this procedure for WP-06 or formal Verify.

## Preconditions

- The independent operator uses the [admitted environment](../../../docs/changes/core-runtime-validation/INDEPENDENT_PREPARATION.md) and an exact, clean Git checkout mounted read-only. Run from the checkout root; retain commit, tree, host/ABI, toolchain hashes, and bootstrap/supervisor hashes. No implicit Apply fixture or live provider.
- `FIXTURE` is the absolute admitted fixture; its `package.json` and lockfile are byte-identical to that checkout. Reconfirm the admitted digest and native identity, and mount it read-only without altering its modes. The runner checks owner, permissions, pinned lock, contained internal links, and hashes its tree again after execution. These are integrity checks, not a sandbox against the owning UID.
- `SCRATCH` is a different, canonical, existing ext4 directory, owned by the runner UID with mode `0700`. The supervisor checks trusted ancestry before `unshare -Ur`; shared writable ancestors require the sticky bit. Never put scratch inside the fixture or vice versa. Wrappers and runners create new private workspaces exclusively. Check disk/resources and no-network enforcement outside the process as well as in its own namespace.
- Use WSL2 x64 (`wsl2`) to compare to historical WSL2 runs. `linux` is an explicit native Linux profile and yields new platform evidence, not a WSL2 reproduction. Node is `v24.22.3`; package versions and resource bounds remain pinned.

## Exact WSL2 invocations (not run in Apply)

Set approved absolute `FIXTURE` and `SCRATCH` paths in the operator shell. Without a finalized admission record or explicit approval, stop. Run once, serially, from the repository root:

```bash
set -eu
umask 077
E=spikes/core-runtime-validation/platform/experiments
args=(--fixture "$FIXTURE" --scratch-parent "$SCRATCH" --platform-profile wsl2)
run() { /usr/bin/env -i PATH=/usr/bin:/bin /usr/bin/node "$E/runner-supervisor.mjs" "$SCRATCH" "$@"; }

run 45 -- /usr/bin/unshare -Urn /usr/bin/node "$E/wp02-diagnostics/run.mjs" "${args[@]}" --self-test
run 45 -- /usr/bin/unshare -Urn /usr/bin/node "$E/wp02-diagnostics/run.mjs" "${args[@]}" --lifecycle
run 60 -- /usr/bin/unshare -Urn /usr/bin/node "$E/wp02-tools/run.mjs" "${args[@]}"
run 60 -- /usr/bin/unshare -Urn /usr/bin/node "$E/wp02-transport/run.mjs" "${args[@]}"
run 90 -- /bin/bash "$E/wp03-recovery/run.sh" "${args[@]}"
run 90 -- /bin/bash "$E/wp03-retrieval/run.sh" "${args[@]}" green '.*'
run 75 -- /bin/bash "$E/wp03-saver/run.sh" "${args[@]}"
run 90 -- /usr/bin/timeout --signal=TERM --kill-after=5s 60s /bin/bash -c '
  root=$(/usr/bin/mktemp -d "$2/gtr-crv-wp03-storage.XXXXXXXX") || exit "$?"
  exec /usr/bin/env -i PATH=/usr/bin:/bin HOME="$root/home" XDG_CONFIG_HOME="$root/config" \
    XDG_CACHE_HOME="$root/cache" TMPDIR="$root" /usr/bin/unshare -Urn /usr/bin/node "$3" \
    --fixture "$1" --scratch-parent "$2" --platform-profile wsl2
' storage "$FIXTURE" "$SCRATCH" "$E/wp03-storage/run.mjs"
run 60 -- /usr/bin/unshare -Urn /usr/bin/node "$E/wp03-vector/run.mjs" "${args[@]}"
run 150 -- /bin/bash "$E/wp04-approval/run.sh" "${args[@]}"
run 210 -- /bin/bash "$E/wp04-replay/run.sh" "${args[@]}"
```

The supervisor's deadlines start at outer command launch and cover namespace and wrapper setup, with a two-second TERM/KILL grace. Existing inner bounds and argument contracts still apply. These are limits, not runtime measurements. Reserve up to 20 minutes and the externally enforced dedicated scratch/memory/CPU quotas in the preparation contract. The independent supervisor must enforce caps and terminate/reap the entire workload, including nested process groups; the Node/GNU timeout wrapper alone is not proof of descendant cleanup.

## Read the evidence before drawing a conclusion

1. Keep the announced `gtr-crv-supervision.*` directory, complete streams (`stdout.txt`, `stderr.txt`, `watchdog.stderr`) and the announced inner experiment directory. The fixed-purpose monitor records `started.json` before launch and writes `result.json` atomically on return. A start with no final record is **INCOMPLETE**, including a killed supervisor. The operator’s outside monitor must account for a stop that occurs before the start record. Keep partial files and the operator's external stop record.
2. Inspect `result.json`: raw watchdog exit/signal, deadline diagnostic and disposition. A child/inner wrapper can return a number reserved for timeouts or signals; without corroborating evidence do not attribute the cause. `timed_out`, nonzero, signal, ambiguous reserved exits, or missing evidence are not success. Do not retry or switch to unisolated execution.
3. Even outer exit `0` is not a claim about inner evidence. Require the experiment's final metadata, exact exit/stream and expected assertion results, valid manifests, and a verified unchanged admitted fixture digest. Verify inner `execution.json` (WP-02), `result.json` (retrieval), or `run.json` (other WP-03/04) as documented by the experiment; retain WP-02 start metadata as well. Check kernel, ext4 and namespaces, and repeat the fixture integrity calculation independently if the runner's final manifest does not record the post-run digest. A killed or missing end record cannot pass.
4. Seal the raw output, process-tree/cap observations, fixture/source hashes, and operator verdict by exact revision. Record a discrepancy without modifying or conflating the historical run; equivalence concerns inputs, dependency identities, assertions, isolation and results, not historical timestamps or binary identity across newly compiled toolchains.

Each experiment's README describes its inner command and artifacts. The outer record is authoritative for the observed launch; a runner's canonical invocation field describes the inner template. Use the **supervised** commands above for independent evidence.
