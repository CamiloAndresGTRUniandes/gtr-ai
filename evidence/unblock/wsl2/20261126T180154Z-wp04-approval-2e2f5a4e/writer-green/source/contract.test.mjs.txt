import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { runChild } from './supervisor.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const artifact = 'Synthetic protected artifact T17\n';
const digest = hash(artifact);
const initial = { workflow: 'synthetic-T17', phase: 'approval', revision: 'revision-1', digest, outcome: 'pending', approval: null };
const base = { id: 'approval-T17', operationId: 'operation-T17', workflow: 'synthetic-T17', phase: 'approval', revision: 'revision-1', digest,
  actor: 'synthetic-reviewer', decision: 'approve', timestamp: '2026-11-26T00:00:00.000Z' };
const pids = new Set([process.pid]);
function observe(cwd, mode, expectedError) {
  const child = runChild(cwd, mode);
  assert.equal(child.exit, expectedError ? 2 : 0, child.stderr);
  assert.equal(child.signal, null);
  assert.equal(child.timeout, false);
  assert.equal(child.error, null);
  assert.ok(!pids.has(child.pid));
  pids.add(child.pid);
  assert.equal(existsSync(`/proc/${child.pid}`), false);
  if (expectedError) {
    assert.equal(child.stdout, '');
    assert.equal(child.stderr, `REJECTED: ${expectedError}\n`);
    return;
  }
  assert.equal(child.stderr, '');
  const out = JSON.parse(child.stdout);
  assert.equal(child.stdout, JSON.stringify(out) + '\n');
  assert.equal(out.status, 'ok');
  return out;
}
function setup(name) {
  const cwd = join(process.cwd(), name);
  mkdirSync(cwd);
  writeFileSync(join(cwd, 'artifact.txt'), artifact);
  const started = observe(cwd, 'start');
  assert.deepEqual(started, { status: 'ok', state: initial, next: ['protected'], interrupts: [{ workflow: initial.workflow, phase: initial.phase, revision: initial.revision, digest }], approvals: [], protectedCount: 0 });
  assert.deepEqual(observe(cwd, 'read'), started, 'interrupt survives independent reader');
  return { cwd, started };
}
for (const decision of ['approve', 'reject']) test(`independent start/resume/read: ${decision} persists final state and exact protected count`, () => {
  const { cwd } = setup(decision);
  const approval = { ...base, decision };
  writeFileSync(join(cwd, 'request.json'), JSON.stringify(approval));
  const resumed = observe(cwd, 'resume');
  assert.deepEqual(resumed, { status: 'ok', state: { ...initial, phase: 'completed', outcome: decision === 'approve' ? 'approved' : 'rejected', approval },
    next: [], interrupts: [], approvals: [approval], protectedCount: decision === 'approve' ? 1 : 0 });
  assert.deepEqual(observe(cwd, 'read'), resumed, 'completion survives a separate process');
});
const negatives = [
  ['wrong-workflow', { workflow: 'another-workflow' }, 'workflow mismatch'],
  ['wrong-phase', { phase: 'apply' }, 'phase mismatch'],
  ['stale-revision', { revision: 'revision-0' }, 'revision mismatch'],
  ['wrong-digest', { digest: '0'.repeat(64) }, 'digest mismatch'],
  ['changed-artifact', {}, 'artifact digest mismatch'],
  ['invalid-decision', { decision: 'maybe' }, 'invalid approval'],
  ['invalid-actor', { actor: 'unknown' }, 'invalid approval'],
  ['missing-id', { id: '' }, 'invalid approval'],
  ['invalid-timestamp', { timestamp: 'yesterday' }, 'invalid approval'],
  ['unknown-field', { bypass: true }, 'invalid approval'],
];
for (const [name, patch, error] of negatives) test(`${name}: fail closed with unchanged durable state, approvals and side-effect counter`, () => {
  const { cwd, started } = setup(name);
  writeFileSync(join(cwd, 'request.json'), JSON.stringify({ ...base, ...patch }));
  if (name === 'changed-artifact') writeFileSync(join(cwd, 'artifact.txt'), 'tampered synthetic artifact\n');
  const files = ['checkpoint.sqlite', 'application.sqlite', 'artifact.txt'];
  const before = files.map(file => hash(readFileSync(join(cwd, file))));
  observe(cwd, 'resume', error);
  assert.deepEqual(observe(cwd, 'read'), started);
  assert.deepEqual(files.map(file => hash(readFileSync(join(cwd, file)))), before, 'rejected request changes no stored bytes');
});
