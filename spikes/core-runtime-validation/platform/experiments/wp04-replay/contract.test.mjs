import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { run } from './supervisor.mjs';
const initial = { phase: 'approval', revision: 1, reworks: 0, outcome: 'pending' };
const request = { id: 'approval-1', workflow: 'T9', phase: 'approval', revision: 1, digest: createHash('sha256').update('synthetic-digest').digest('hex'), decision: 'approve' };
let sequence = 0;
async function call(cwd, mode, input = {}, expected = null) {
  const r = await run(cwd, mode, input);
  assert.equal(r.timeout, false); assert.equal(r.error, null); assert.equal(r.signal, null);
  assert.equal(r.exit, expected ? 2 : 0, r.stderr);
  assert.equal(r.stderr, expected ? `REJECTED: ${expected}\n` : '');
  if (expected) { assert.equal(r.stdout, ''); return; }
  const out = JSON.parse(r.stdout); assert.equal(r.stdout, JSON.stringify(out) + '\n'); return out;
}
async function setup(name) {
  const cwd = join(process.cwd(), `${++sequence}-${name}`); mkdirSync(cwd);
  writeFileSync(join(cwd, 'artifact.txt'), 'synthetic-digest');
  const out = await call(cwd, 'start');
  assert.deepEqual(out, { state: initial, next: ['gate'], approvals: 0, attempts: [], protectedCount: 0, externalAttempts: 0, events: [] });
  assert.deepEqual(await call(cwd, 'read'), out); return { cwd, out };
}
for (const decision of ['approve', 'reject']) test(`preserve independent ${decision} and durable final state`, async () => {
  const { cwd } = await setup(decision);
  const out = await call(cwd, 'approve', { ...request, decision });
  assert.equal(out.state.outcome, decision === 'approve' ? 'success' : 'rejected');
  assert.equal(out.state.phase, 'completed'); assert.deepEqual(out.next, []);
  assert.equal(out.protectedCount, decision === 'approve' ? 1 : 0); assert.equal(out.approvals, 1);
  assert.deepEqual(await call(cwd, 'read'), out);
});
for (const [key, value, error] of [['workflow','other','workflow mismatch'], ['phase','apply','phase mismatch'], ['revision',0,'revision mismatch'], ['digest','wrong','digest mismatch'], ['decision','maybe','invalid approval'], ['extra',true,'invalid approval']]) test(`negative ${key}: exact rejection and no durable mutation`, async () => {
  const { cwd, out } = await setup(key);
  await call(cwd, 'approve', { ...request, [key]: value }, error);
  assert.deepEqual(await call(cwd, 'read'), out);
});
test('artifact bytes validated before protected execution', async () => {
  const { cwd, out } = await setup('artifact'); writeFileSync(join(cwd, 'artifact.txt'), 'tampered');
  await call(cwd, 'approve', request, 'artifact digest mismatch'); assert.deepEqual(await call(cwd, 'read'), out);
});
test('known failure without crash persists failure and never performs protected action', async () => {
  const { cwd } = await setup('known-failure');
  const done = await call(cwd, 'approve', { ...request, scenario: 'failure' });
  assert.equal(done.state.outcome, 'failed'); assert.equal(done.state.phase, 'completed'); assert.deepEqual(done.next, []);
  assert.equal(done.approvals, 1); assert.equal(done.protectedCount, 0); assert.equal(done.externalAttempts, 1);
  assert.deepEqual(done.attempts, [{ number: 1, status: 'failure' }]); assert.deepEqual(done.events, ['attempt:1']);
  assert.deepEqual(await call(cwd, 'recover'), done); assert.deepEqual(await call(cwd, 'read'), done);
});
test('duplicate approval and completed replay cannot repeat protected action', async () => {
  const { cwd } = await setup('duplicate'); const done = await call(cwd, 'approve', request);
  await call(cwd, 'approve', request, 'duplicate approval'); assert.deepEqual(await call(cwd, 'recover'), done);
  assert.deepEqual(await call(cwd, 'read'), done);
});
test('concurrent approvals admit one decision and reject the loser exactly', async () => {
  const { cwd } = await setup('race');
  const results = await Promise.all([run(cwd, 'approve', request), run(cwd, 'approve', { ...request, id: 'approval-2' })]);
  assert.deepEqual(results.map(r => r.exit).sort(), [0, 2]);
  for (const r of results) { assert.equal(r.signal, null); assert.equal(r.timeout, false); assert.equal(r.error, null);
    if (r.exit === 2) { assert.equal(r.stdout, ''); assert.equal(r.stderr, 'REJECTED: not awaiting approval\n'); }
    else { assert.equal(r.stderr, ''); assert.equal(r.stdout, JSON.stringify(JSON.parse(r.stdout)) + '\n'); } }
  const done = await call(cwd, 'read'); assert.equal(done.approvals, 1); assert.equal(done.protectedCount, 1); assert.equal(done.externalAttempts, 1);
  assert.deepEqual(await call(cwd, 'recover'), done);
});
test('cancellation is durable and rejects subsequent approval without action', async () => {
  const { cwd } = await setup('cancel'); const done = await call(cwd, 'approve', { ...request, decision: 'cancel' });
  assert.equal(done.state.outcome, 'cancelled'); assert.equal(done.protectedCount, 0); assert.equal(done.externalAttempts, 0);
  await call(cwd, 'approve', { ...request, id: 'late' }, 'not awaiting approval'); assert.deepEqual(await call(cwd, 'read'), done);
});
test('bounded rework rejects stale revision and third rework without counters changing', async () => {
  const { cwd } = await setup('rework');
  for (let revision = 1; revision <= 2; revision++) {
    const out = await call(cwd, 'approve', { ...request, id: `rework-${revision}`, revision, decision: 'rework' });
    assert.deepEqual(out.state, { ...initial, revision: revision + 1, reworks: revision }); assert.equal(out.protectedCount, 0);
  }
  const before = await call(cwd, 'read');
  await call(cwd, 'approve', { ...request, id: 'stale' }, 'revision mismatch');
  await call(cwd, 'approve', { ...request, id: 'over', revision: 3, decision: 'rework' }, 'rework limit');
  assert.deepEqual(await call(cwd, 'read'), before);
  const done = await call(cwd, 'approve', { ...request, id: 'final', revision: 3 }); assert.equal(done.protectedCount, 1); assert.equal(done.approvals, 3);
  assert.deepEqual(await call(cwd, 'read'), done);
});
for (const scenario of ['success', 'failure', 'unknown']) test(`SIGKILL after independent ${scenario}: reconcile before retry and fail closed`, async () => {
  const { cwd } = await setup(scenario);
  const crash = await run(cwd, 'approve', { ...request, scenario, crash: true });
  assert.equal(crash.exit, null); assert.equal(crash.signal, 'SIGKILL'); assert.equal(crash.timeout, false); assert.equal(crash.error, null);
  assert.equal(crash.stdout, ''); assert.equal(crash.stderr, '');
  const interrupted = await call(cwd, 'read'); assert.equal(interrupted.approvals, 1);
  assert.equal(interrupted.attempts.length, 1); assert.equal(interrupted.attempts[0].status, 'uncertain');
  assert.equal(interrupted.externalAttempts, 1); assert.equal(interrupted.protectedCount, scenario === 'success' ? 1 : 0);
  const done = await call(cwd, 'recover');
  assert.equal(done.state.outcome, scenario === 'unknown' ? 'unresolved' : 'success');
  assert.equal(done.protectedCount, scenario === 'unknown' ? 0 : 1);
  assert.equal(done.externalAttempts, scenario === 'failure' ? 2 : 1);
  assert.deepEqual(done.events, scenario === 'failure' ? ['attempt:1', 'reconcile:failure', 'attempt:2'] : [`attempt:1`, `reconcile:${scenario}`]);
  assert.deepEqual(await call(cwd, 'recover'), done); assert.deepEqual(await call(cwd, 'read'), done);
});
test('termination at durable interrupt resumes in independent process', async () => {
  const { cwd, out } = await setup('restart');
  const killed = await run(cwd, 'terminate', {});
  assert.equal(killed.signal, 'SIGKILL'); assert.equal(killed.exit, null); assert.equal(killed.timeout, false); assert.equal(killed.error, null);
  assert.equal(killed.stdout, ''); assert.equal(killed.stderr, ''); assert.deepEqual(await call(cwd, 'read'), out);
  const done = await call(cwd, 'approve', request);
  assert.equal(done.state.outcome, 'success'); assert.equal(done.protectedCount, 1); assert.deepEqual(await call(cwd, 'read'), done);
});
test('actual historical checkpoint replay reconciles without repeating external execution', async () => {
  const { cwd } = await setup('history'); const done = await call(cwd, 'approve', request);
  const replay = await call(cwd, 'replay');
  assert.deepEqual(replay, { ...done, events: ['attempt:1','reconcile:success'] });
  assert.deepEqual(await call(cwd, 'read'), replay);
});
test('SIGKILL after durable intent but before external request fails closed with no retry', async () => {
  const { cwd } = await setup('before-request');
  const crash = await run(cwd, 'approve', { ...request, crashBefore: true });
  assert.equal(crash.exit, null); assert.equal(crash.signal, 'SIGKILL'); assert.equal(crash.timeout, false); assert.equal(crash.error, null);
  assert.equal(crash.stdout, ''); assert.equal(crash.stderr, '');
  const before = await call(cwd, 'read'); assert.equal(before.externalAttempts, 0); assert.equal(before.protectedCount, 0); assert.equal(before.attempts[0].status, 'uncertain');
  const done = await call(cwd, 'recover');
  assert.equal(done.state.outcome, 'unresolved'); assert.equal(done.protectedCount, 0); assert.equal(done.externalAttempts, 0);
  assert.deepEqual(done.events, ['attempt:1','reconcile:unknown']); assert.deepEqual(await call(cwd, 'recover'), done);
});
