import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runChild } from './supervisor.mjs';

const checkpoint = { v: 4, id: '00000000-0000-6000-8000-000000000013', ts: '2026-01-01T00:00:00.000Z',
  channel_values: { state: { task: 'synthetic-T13', status: 'persisted', count: 13 } },
  channel_versions: { state: 1 }, versions_seen: {} };
const config = { configurable: { thread_id: 'thread-T13', checkpoint_ns: '', checkpoint_id: checkpoint.id } };
const metadata = { source: 'input', step: 0, parents: {} };
const digest = name => createHash('sha256').update(readFileSync(join(process.cwd(), name))).digest('hex');
const pids = new Set([process.pid]);
function observe(mode) {
  const child = runChild(mode);
  assert.equal(child.exit, 0, child.stderr);
  assert.equal(child.signal, null);
  assert.equal(child.timeout, false);
  assert.equal(child.error, null);
  assert.equal(child.stderr, '');
  assert.equal(child.stdout.split('\n').length, 2, 'exactly one JSON line');
  const out = JSON.parse(child.stdout);
  assert.equal(out.pid, child.pid);
  assert.equal(out.parentPid, process.pid);
  assert.ok(!pids.has(out.pid), 'independent child PID');
  pids.add(out.pid);
  assert.equal(out.mode, mode);
  assert.deepEqual(out.capabilities, { get: 'function', getTuple: 'function', close: 'undefined', dbClose: 'function' });
  assert.equal(out.identity.rootVersion, '12.11.1');
  assert.equal(out.identity.saverVersion, '1.1.1');
  assert.equal(out.identity.rootResolved, out.identity.transitiveResolved);
  assert.equal(out.identity.constructorIdentical, true);
  assert.equal(out.identity.saverUsesRootConstructor, true);
  assert.deepEqual(out.closed, { checkpoint: true, application: true });
  assert.equal(out.connectionsDistinct, true);
  assert.equal(out.filesDistinct, true);
  assert.deepEqual(out.marker, { value: 'independent-application-marker' });
  assert.equal(out.applicationHasCheckpointTables, false);
  assert.deepEqual(out.activeResources, []);
  assert.equal(child.stdout, JSON.stringify(out) + '\n');
  assert.equal(existsSync(`/proc/${child.pid}`), false, 'child exited without lingering process');
  return out;
}

test('maintained saver persists exact checkpoint and pending writes across independent processes; wrong thread is unchanged no-result; application data stays separate', () => {
  const written = observe('write');
  assert.deepEqual(written.config, config);
  assert.deepEqual(written.checkpoint, checkpoint);
  assert.deepEqual(written.metadata, metadata);
  assert.deepEqual(written.pendingWrites, [['task-T13', 'state', { status: 'pending' }]]);
  for (const file of ['checkpoint.sqlite', 'application.sqlite']) assert.ok(statSync(join(process.cwd(), file)).size > 0);
  assert.notEqual(statSync(join(process.cwd(), 'checkpoint.sqlite')).ino, statSync(join(process.cwd(), 'application.sqlite')).ino);
  const before = [digest('checkpoint.sqlite'), digest('application.sqlite')];
  const reopened = observe('read');
  for (const field of ['config', 'checkpoint', 'metadata', 'pendingWrites']) assert.deepEqual(reopened[field], written[field]);
  assert.deepEqual([digest('checkpoint.sqlite'), digest('application.sqlite')], before);
  const missing = observe('wrong-thread');
  assert.equal(missing.checkpoint, null);
  assert.equal(missing.tuple, null);
  assert.deepEqual([digest('checkpoint.sqlite'), digest('application.sqlite')], before, 'negative lookup changes neither database');
  for (const file of ['checkpoint.sqlite', 'application.sqlite']) {
    assert.equal(existsSync(join(process.cwd(), file + '-wal')), false);
    assert.equal(existsSync(join(process.cwd(), file + '-shm')), false);
  }
});
