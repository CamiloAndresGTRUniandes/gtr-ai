# WP-01 platform lab (experimental)

Exact pins and the npm lockfile describe the experimental inputs, not production adoption.
See the WP-01 checkpoint report for measured outcomes, limitations, and the native install decision.
No providers, SDK sessions, databases, file creation by the smoke source, or inference.

## Public commands

From this directory, `node --test test/*.test.mjs` checks the manifest, build layout,
fixture guards and supervisor (synthetic processes only), without dependencies. The
runner contracts require Linux/ext4 and GNU timeout. These checks do not prove
TypeScript compilation, workspace linking, native loading or experiment results.
For future authorized component runs, see the [supervised runner contract](RUNNER_CONTRACT.md).
After the parent's dependency review and disposable installation:

- `npm run typecheck`: strict NodeNext checking, no emit; expected exit 0.
- `npm run build`: expected exit 0; emits only `dist/smoke.js` from `src/smoke.ts`.
  No declarations or source maps. `noEmitOnError` prevents new output on errors;
  it does not remove stale output, so use a fresh fixture for each run.
- `npm run smoke`: runs compiled JavaScript; expected exit 0, empty stderr and
  this application stdout line (npm itself also prints its script banner):

```text
{"status":"ok","payload":{"kind":"synthetic","count":1},"nodePath":"synthetic/payload.json"}
```

The smoke validates a synthetic Zod object (including rejection of a negative
count) and a typed, pure Node path API. It does not import Pi or load native modules.

## Disposable ext4 workflow — parent execution only

Copy this directory, excluding dependencies and emitted output, into a fresh
system-temp fixture on native WSL2 ext4; verify the filesystem rather than assuming
`/tmp` is ext4. Keep installs, caches, logs and generated locks outside this source
tree. Record actual path, filesystem, OS, versions, commands, exits, and resources.
The parent owns fixture creation, sanitized environment, evidence and cleanup.

Before installation, the parent must confirm identities, metadata, integrity,
transitive dependencies, licenses and lifecycle scripts. Only `--ignore-scripts`
installs are permitted here: use `npm install --ignore-scripts` in the disposable
copy, then a separate clean copy with the reviewed lock and `npm ci --ignore-scripts`
for the frozen run. Use the committed candidate `package-lock.json` in both copies.
No overrides, peer bypass, git dependencies, hooks, global shims or system installs. A native module that cannot load without a reviewed,
separately authorized build is blocked, not a reason to enable lifecycle scripts.

For the **real import probe**, the parent must first supply an OS-enforced
no-network namespace and a sanitized environment (allowlisted variables only,
no provider credentials, fresh HOME/config/cache paths, no inherited NODE_OPTIONS).
Inside that boundary and the disposable lab copy, run:

```sh
node --input-type=module <<'JS'
for (const name of [
  'zod', '@earendil-works/pi-coding-agent', '@langchain/core',
  '@langchain/langgraph', '@langchain/langgraph-checkpoint-sqlite',
  'better-sqlite3', 'sqlite-vec',
]) {
  console.log(`import:start ${name}`);
  await import(name);
  console.log(`import:ok ${name}`);
}
JS
```

The parent must bound/supervise this probe. Missing namespace support is a blocker,
not permission to run unsandboxed. Imports may have side effects: this is not an
SDK session probe, native database/extension load proof, or provider call approval.
Keep errors and partial output; successful imports alone do not complete WP-01.

## Standalone pnpm fixture

`fixtures/pnpm-workspace/` has two private ESM packages and one `workspace:*` edge;
it needs no npm-registry payload of its own. Copy it separately to a fresh ext4
fixture. The pinned pnpm CLI is local to the disposable platform installation,
not a global shim. Use it only if it runs after `--ignore-scripts` installation;
otherwise report a blocker without enabling scripts or substituting versions.

The parent will exercise that CLI's strict/offline install with scripts disabled,
then a second clean frozen/offline install using the generated reviewed lock.
CLI package acquisition is separate from the workspace's zero external dependencies.
After linking, `node packages/consumer/index.js` must exit 0 with exactly
`workspace: synthetic` plus a newline and empty stderr. Workspace resolution,
strict/offline and frozen behavior remain pending; contract tests do not prove them.
Stop after WP-01 reporting for the mandatory human checkpoint.
