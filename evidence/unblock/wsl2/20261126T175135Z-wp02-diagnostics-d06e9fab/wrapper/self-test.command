env -i PATH=/usr/bin:/bin /usr/bin/timeout 45s /usr/bin/unshare -Urn /usr/bin/node spikes/core-runtime-validation/platform/experiments/wp02-diagnostics/run.mjs --self-test
