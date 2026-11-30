import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, linkSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { directoryDigest } from '../experiments/fixture-integrity.mjs';

const source = new URL('../experiments/materialize-build-outputs.mjs', import.meta.url);
const preparation = new URL('../../../../docs/changes/core-runtime-validation/prepare-independent.sh', import.meta.url);
const pairs = [
  ['better_sqlite3.node', 'obj.target/better_sqlite3.node'],
  ['test_extension.node', 'obj.target/test_extension.node'],
  ['sqlite3.a', 'obj.target/deps/sqlite3.a'],
];

function fixture(t, link = true) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), 'a1-outputs-'));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  const release = join(root, 'node_modules/better-sqlite3/build/Release');
  for (const [product, alias] of pairs) {
    mkdirSync(dirname(join(release, alias)), { recursive: true });
    writeFileSync(join(release, product), product);
    chmodSync(join(release, product), 0o750);
    if (link) linkSync(join(release, product), join(release, alias));
    else {
      writeFileSync(join(release, alias), product);
      chmodSync(join(release, alias), 0o750);
    }
  }
  return { root, release };
}

const snapshot = (release) => pairs.flat().map((name) => {
  const path = join(release, name);
  const { ino, nlink, mode } = lstatSync(path);
  return { name, ino, nlink, mode, bytes: readFileSync(path, 'utf8') };
});

test('materializes exactly the three node-gyp hardlink pairs with identical bytes and mode', async (t) => {
  const { root, release } = fixture(t);
  const before = snapshot(release);
  assert.throws(() => directoryDigest(root), /hardlink/);
  const { materializeBuildOutputs } = await import(source);
  const report = materializeBuildOutputs(root);
  assert.deepEqual(report.map(({ product, disposition }) => [product, disposition]),
    pairs.map(([product]) => [product, 'materialized']));
  const after = snapshot(release);
  for (let i = 0; i < before.length; i += 2) {
    assert.equal(after[i].ino, before[i].ino);
    assert.notEqual(after[i].ino, after[i + 1].ino);
    for (const index of [i, i + 1]) {
      assert.equal(after[index].nlink, 1);
      assert.equal(after[index].mode, before[index].mode);
      assert.equal(after[index].bytes, before[index].bytes);
    }
  }
  assert.doesNotThrow(() => directoryDigest(root));
  assert.deepEqual(readdirSync(join(release, 'obj.target')).sort(), ['better_sqlite3.node', 'deps', 'test_extension.node']);
});

test('preserves independent COPY output and leaves the general hardlink rule in force', async (t) => {
  const { root, release } = fixture(t, false);
  const before = snapshot(release);
  const unrelated = join(root, 'unrelated');
  writeFileSync(unrelated, 'not a native output');
  linkSync(unrelated, join(root, 'unrelated-link'));
  const { materializeBuildOutputs } = await import(source);
  assert.deepEqual(materializeBuildOutputs(root).map(({ disposition }) => disposition),
    pairs.map(() => 'already-independent'));
  assert.deepEqual(snapshot(release), before);
  assert.equal(lstatSync(unrelated).nlink, 2);
  assert.throws(() => directoryDigest(root), /hardlink/);
});

test('rejects escaping aliases, extra links, or mismatched copies before touching earlier pairs', async (t) => {
  const { materializeBuildOutputs } = await import(source);
  for (const scenario of ['extra', 'escape', 'mismatch', 'foreign']) {
    const { root, release } = fixture(t);
    const outside = mkdtempSync(join(realpathSync(tmpdir()), 'a1-external-'));
    t.after(() => rmSync(outside, { force: true, recursive: true }));
    const product = join(release, pairs[2][0]);
    const alias = join(release, pairs[2][1]);
    const third = join(outside, 'outside');
    if (scenario === 'extra') linkSync(product, third);
    else {
      rmSync(alias);
      if (scenario === 'foreign') { writeFileSync(third, 'sqlite3.a'); linkSync(third, alias); }
      if (scenario === 'escape') { writeFileSync(third, 'outside'); symlinkSync(third, alias); }
      if (scenario === 'mismatch') writeFileSync(alias, 'different');
    }
    const first = snapshot(release).slice(0, 4);
    assert.throws(() => materializeBuildOutputs(root), /canonical|hardlink|bytes/);
    assert.deepEqual(snapshot(release).slice(0, 4), first);
    if (scenario === 'extra' || scenario === 'foreign') assert.equal(lstatSync(third).nlink, scenario === 'extra' ? 3 : 2);
    if (scenario === 'escape') assert.equal(readFileSync(third, 'utf8'), 'outside');
  }
});

test('A1 checks the observed Node ABI before npm and rejects a different ABI', (t) => {
  const text = readFileSync(preparation, 'utf8');
  const abi = text.match(/^run node-abi 10 node -p 'process\.versions\.modules'\n\[\[ \$\(<"\$evidence\/node-abi\.stdout"\) == 137 \]\]$/m);
  assert.ok(abi && abi.index < text.indexOf('run npm 10 npm --version'));
  const evidence = mkdtempSync(join(realpathSync(tmpdir()), 'a1-abi-'));
  t.after(() => rmSync(evidence, { force: true, recursive: true }));
  // Evaluate only the extracted guard with a synthetic run stub, never the preparation script.
  for (const [value, status] of [['137', 0], ['138', 1]]) {
    const result = spawnSync('/bin/bash', ['--noprofile', '--norc', '-euc',
      `evidence=$1; value=$2\nrun() { printf '%s\\n' "$value" > "$evidence/node-abi.stdout"; }\n${abi[0]}`,
      'test-abi', evidence, value], { env: { PATH: '/usr/bin:/bin' }, encoding: 'utf8' });
    assert.equal(result.status, status);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, '');
    assert.equal(readFileSync(join(evidence, 'node-abi.stdout'), 'utf8'), `${value}\n`);
  }
});
