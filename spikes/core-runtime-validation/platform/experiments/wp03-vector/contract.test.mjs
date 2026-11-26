import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const observations = new Map();
for (const backend of ['better-sqlite3', 'node:sqlite']) {
  test(`${backend}: real FTS5, rejected rowids, stable insertions and exact nearest neighbors`, () => {
    const child = spawnSync(process.execPath,
      ['--disable-warning=ExperimentalWarning', new URL('./probe.mjs', import.meta.url).pathname, backend],
      { encoding: 'utf8', env: process.env, timeout: 10000 });
    console.log(JSON.stringify({ backend, stdout: child.stdout, stderr: child.stderr,
      exit: child.status, signal: child.signal, error: child.error?.message }));
    assert.equal(child.status, 0);
    assert.equal(child.signal, null);
    assert.equal(child.stderr, '');
    const result = JSON.parse(child.stdout);
    assert.equal(result.backend, backend);
    assert.match(result.sqliteVersion ?? '', /^3\.\d+\.\d+$/);
    assert.equal(result.bindingVersion, backend === 'better-sqlite3' ? '12.11.1' : '24.22.3');
    assert.equal(result.extensionPackageVersion, '0.1.9');
    assert.equal(result.extensionVersion, 'v0.1.9');
    assert.deepEqual(result.fts.positive, [{ rowid: 1, content: 'synthetic amber archive' }]);
    assert.deepEqual(result.fts.negative, []);
    assert.equal(result.fts.count, 3);
    assert.deepEqual(result.rowids, [1, 2, 3]);
    assert.equal(result.rejected.length, 2);
    for (const [index, input] of ['not-an-integer', 1.5].entries()) {
      const rejection = result.rejected[index];
      assert.equal(rejection.input, input);
      assert.match(rejection.error, /integer/i);
      assert.equal(rejection.beforeCount, 3);
      assert.equal(rejection.afterCount, 3);
      assert.deepEqual(rejection.beforeRows, result.rowids);
      assert.deepEqual(rejection.afterRows, result.rowids);
      assert.deepEqual(rejection.afterNearest, result.nearest);
    }
    assert.deepEqual(result.nearest.map(row => row.rowid), [1, 2]);
    const expected = [Math.sqrt(0.02), Math.sqrt(1.62)];
    result.nearest.forEach((row, index) => assert.ok(Math.abs(row.distance - expected[index]) < 1e-6));
    observations.set(backend, result);
  });
}
test('equivalent synthetic workload returns identical FTS and vector results across bindings', () => {
  assert.equal(observations.size, 2, 'both real backend contracts must pass first');
  const better = observations.get('better-sqlite3');
  const native = observations.get('node:sqlite');
  for (const field of ['fts', 'rowids', 'nearest']) assert.deepEqual(better[field], native[field]);
});
