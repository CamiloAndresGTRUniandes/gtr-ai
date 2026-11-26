import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const observations = new Map();
function observe(backend) {
  if (observations.has(backend)) return observations.get(backend);
  const root = mkdtempSync(join(tmpdir(), 'retrieval-db-'));
  try {
    const child = spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning',
      new URL('./probe.mjs', import.meta.url).pathname, backend, join(root, 'runtime.sqlite')],
    { encoding: 'utf8', env: process.env, timeout: 15000, maxBuffer: 1024 * 1024 });
    console.log(JSON.stringify({ backend, stdout: child.stdout, stderr: child.stderr,
      exit: child.status, signal: child.signal, timeout: child.error?.code === 'ETIMEDOUT' }));
    assert.equal(child.status, 0);
    assert.equal(child.signal, null);
    assert.equal(child.stderr, '');
    const result = JSON.parse(child.stdout);
    assert.equal(result.node, 'v24.22.3');
    assert.equal(result.binding, '12.11.1');
    assert.equal(result.extension, '0.1.9');
    assert.equal(result.vec, 'v0.1.9');
    assert.equal(result.integrity, 'ok');
    assert.deepEqual(result.initial, { documents: 256, fts: 256, vectors: 256, changes: 0 });
    assert.deepEqual(result.final, result.initial, 'read-only queries leave stored counts and counters unchanged');
    observations.set(backend, result);
    return result;
  } finally { rmSync(root, { recursive: true, force: true }); }
}
for (const backend of ['better-sqlite3', 'node:sqlite']) {
  for (const mode of ['fts', 'vector']) {
    test(`${backend}: ${mode} isolation before top-k on reopened file`, () => {
      const result = observe(backend);
      assert.equal(result.global[mode], 1, 'foreign document is the attractive global hit');
      const { selected, other, absent } = result.results[mode];
      assert.deepEqual(selected.map(row => row.id), [129, 130, 131]);
      assert.equal(selected.length, 3, 'post-filtering a global top-k would underfill');
      assert.ok(selected.every(row => row.project === 1 && row.content.startsWith('beacon synthetic')));
      assert.deepEqual(other.map(row => row.id), [1, 2, 3]);
      assert.ok(other.every(row => row.project === 2));
      assert.deepEqual(absent, [], 'unknown project discloses no identifiers, content, score or distance');
    });
  }
  test(`${backend}: bounded benchmark raw samples and resources`, () => {
    const result = observe(backend);
    assert.deepEqual(result.benchmark.dataset, { rows: 256, projects: 2, rowsPerProject: 128, dimensions: 3, k: 3 });
    assert.equal(result.benchmark.warmupPairs, 5);
    assert.equal(result.benchmark.measuredPairs, 20);
    assert.equal(result.benchmark.samples.length, 40);
    for (const mode of ['fts', 'vector']) {
      const samples = result.benchmark.samples.filter(sample => sample.mode === mode);
      assert.equal(samples.length, 20);
      samples.forEach((sample, index) => {
        assert.equal(sample.index, index);
        assert.ok(Number.isFinite(sample.ms) && sample.ms >= 0);
        assert.deepEqual(sample.ids, [129, 130, 131]);
      });
    }
    for (const value of [result.resources.elapsedMs, result.resources.databaseBytes,
      result.resources.maxRssKiB, result.resources.memoryAfter.rss]) assert.ok(value > 0);
    assert.ok(result.resources.cpuMicros.user >= 0);
    assert.ok(result.resources.cpuMicros.system >= 0);
  });
}
test('equivalent deterministic results across both bindings', () => {
  const better = observe('better-sqlite3');
  const native = observe('node:sqlite');
  for (const key of ['global', 'results', 'initial', 'final']) assert.deepEqual(better[key], native[key]);
});
