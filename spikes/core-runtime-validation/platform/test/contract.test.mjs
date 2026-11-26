import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));

// These checks deliberately need neither installed packages nor emitted output.
test('public manifest pins the reviewed toolchain and exposes only explicit commands', async () => {
  const manifest = await json('package.json');
  assert.equal(manifest.private, true);
  assert.equal(manifest.type, 'module');
  assert.deepEqual(manifest.engines, { node: '24.22.3', npm: '11.19.1' });
  assert.equal(manifest.packageManager, 'npm@11.19.1');
  assert.deepEqual(manifest.dependencies, {
    '@earendil-works/pi-coding-agent': '1.6.1',
    '@langchain/core': '1.5.1',
    '@langchain/langgraph': '1.7.5',
    '@langchain/langgraph-checkpoint-sqlite': '1.1.1',
    'better-sqlite3': '12.11.1',
    'sqlite-vec': '0.1.9',
    zod: '4.6.7',
  });
  assert.deepEqual(manifest.devDependencies, {
    '@types/node': '24.19.4', typescript: '7.0.2', pnpm: '12.23.0',
  });
  assert.deepEqual(manifest.scripts, {
    test: 'node --test test/contract.test.mjs',
    typecheck: 'tsc --noEmit',
    build: 'tsc',
    smoke: 'node dist/smoke.js',
  });
  assert.equal(Object.hasOwn(manifest, 'overrides'), false);
  assert.equal(Object.hasOwn(manifest, 'workspaces'), false);
});

test('strict NodeNext build maps the public source entry point to dist/smoke.js', async () => {
  const config = await json('tsconfig.json');
  assert.deepEqual(config, {
    compilerOptions: {
      target: 'ES2023', module: 'NodeNext', moduleResolution: 'NodeNext',
      strict: true, noEmitOnError: true, rootDir: 'src', outDir: 'dist',
      types: ['node'], skipLibCheck: false,
    },
    include: ['src/**/*.ts'],
  });
  await access(new URL('src/smoke.ts', root));
});

test('standalone pnpm fixture declares two local workspace packages and a workspace protocol edge', async () => {
  const prefix = 'fixtures/pnpm-workspace/';
  const workspace = await json(`${prefix}package.json`);
  assert.equal(workspace.private, true);
  assert.equal(workspace.packageManager, 'pnpm@12.23.0');
  assert.equal(await readFile(new URL(`${prefix}pnpm-workspace.yaml`, root), 'utf8'),
    "packages:\n  - 'packages/*'\n");
  const value = await json(`${prefix}packages/value/package.json`);
  const consumer = await json(`${prefix}packages/consumer/package.json`);
  assert.equal(value.name, '@platform-fixture/value');
  assert.equal(consumer.name, '@platform-fixture/consumer');
  assert.deepEqual(consumer.dependencies, { '@platform-fixture/value': 'workspace:*' });
  for (const [directory, manifest] of [['value', value], ['consumer', consumer]]) {
    assert.equal(manifest.private, true);
    assert.equal(manifest.type, 'module');
    assert.equal(manifest.exports, './index.js');
    assert.equal(manifest.scripts, undefined);
    await access(new URL(`${prefix}packages/${directory}/index.js`, root));
  }
  assert.equal(workspace.dependencies, undefined);
  assert.equal(workspace.devDependencies, undefined);
  assert.equal(value.dependencies, undefined);
  assert.equal(workspace.scripts, undefined);
});

test('workspace value package public entry point returns only the synthetic value', async () => {
  const { value } = await import('../fixtures/pnpm-workspace/packages/value/index.js');
  assert.equal(value, 'synthetic');
});
