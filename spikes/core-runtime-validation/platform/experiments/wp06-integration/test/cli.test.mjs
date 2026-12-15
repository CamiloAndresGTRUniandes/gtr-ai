import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readdirSync, lstatSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';
const cli = fileURLToPath(new URL('../cli.js', import.meta.url));
function fixture(t) {
  const root = mkdtempSync(join(process.env.CLI_TEST_ROOT ?? tmpdir(), 'gtr-cli-'));
  t.diagnostic(`Retained CLI test directory: ${root}`);
  return root;
}
function invoke(root, args, expected = 0) {
  const result = spawnSync(process.execPath, [cli, '--project', root, '--json', ...args], {
    cwd: root, encoding: 'utf8', timeout: 20000, maxBuffer: 1024 * 1024,
    env: { PATH: process.env.PATH ?? '/usr/bin:/bin', HOME: root, LANG: 'C.UTF-8' }
  });
  assert.ifError(result.error);
  assert.equal(result.status, expected, `command ${args.join(' ')}\nstdout: ${result.stdout}\nstderr: ${result.stderr}`);
  if (expected !== 0) { assert.match(result.stderr, /gtr:/); return result.stderr; }
  return JSON.parse(result.stdout);
}
const start = (root, id = 'run-1', values = '10,20') => invoke(root, ['run', 'synthetic-sum', '--operands', values, '--id', id]);
const read = (root, id = 'run-1') => invoke(root, ['runs', 'inspect', id]);
const decision = (root, action, target, status = 0, id = 'run-1') => invoke(root, ['runs', action, id, '--target', target], status);
function count(root, table) {
  const db = new Database(join(root,'.gtr-ai','application.db'), { readonly: true, fileMustExist: true });
  try { return db.prepare(`SELECT count(*) AS n FROM ${table}`).get().n; } finally { db.close(); }
}
test('CLI-01-01: idempotent project init, private state and empty list', t => {
  const root = fixture(t), first = invoke(root,['init']), second = invoke(root,['init']);
  assert.deepEqual(first,second);
  assert.equal(lstatSync(join(root,'.gtr-ai')).mode & 0o077,0);
  assert.equal(lstatSync(join(root,'.gtr-ai','project.json')).mode & 0o077,0);
  assert.deepEqual(invoke(root,['runs','list']),[]);
  assert.equal(invoke(root,['agents','list'])[0].transport,'synthetic');
  assert.equal(invoke(root,['workflows','list'])[0].approvalRequired,true);
});
test('CLI-01-02: run, fresh-process inspect, approve, resume and no duplicate effect attempt', { timeout: 60000 }, t => {
  const root = fixture(t); invoke(root,['init']);
  const a = start(root); assert.equal(a.snapshot.status,'AWAITING_APPROVAL'); assert.equal(a.result.sum,30);
  assert.deepEqual(read(root),a);
  assert.equal(invoke(root,['runs','list']).length,1);
  const b = decision(root,'approve',a.approvalTarget); assert.equal(b.snapshot.status,'SUCCEEDED'); assert.equal(b.result.sum,30);
  assert.equal(read(root).approvalTarget,null);
  assert.equal(invoke(root,['runs','resume','run-1']).snapshot.status,'SUCCEEDED');
  decision(root,'approve',a.approvalTarget,3);
  assert.equal(count(root,'approval'),1); assert.equal(count(root,'attempt'),1);
});
test('CLI-01-03: approval requires exact reviewed target and no effects on stale request', { timeout: 60000 }, t => {
  const root = fixture(t); invoke(root,['init']); const a = start(root);
  invoke(root,['runs','approve','run-1'],2);
  decision(root,'approve','0'.repeat(64),3);
  assert.deepEqual(read(root),a); assert.equal(count(root,'approval'),0); assert.equal(count(root,'attempt'),0);
});
test('CLI-01-04: rejection survives a new process without dispatch', { timeout: 60000 }, t => {
  const root = fixture(t); invoke(root,['init']); const a = start(root);
  assert.equal(decision(root,'reject',a.approvalTarget).snapshot.status,'REJECTED');
  assert.equal(read(root).snapshot.status,'REJECTED'); assert.equal(count(root,'attempt'),0);
});
test('CLI-01-05: cancellation at approval wait persists across processes', { timeout: 60000 }, t => {
  const root = fixture(t); invoke(root,['init']); const a = start(root);
  assert.equal(invoke(root,['runs','cancel','run-1']).snapshot.status,'CANCELLED');
  assert.equal(invoke(root,['runs','resume','run-1']).snapshot.status,'CANCELLED');
  decision(root,'approve',a.approvalTarget,3); assert.equal(count(root,'attempt'),0);
});
test('CLI-01-06: invalid arguments do not create workflow or project state', t => {
  const root = fixture(t);
  invoke(root,['run','synthetic-sum','--operands','1,2'],1);
  assert.deepEqual(readdirSync(root),[]);
  invoke(root,['init']); invoke(root,['run','synthetic-sum','--operands','1.2,2'],2);
  invoke(root,['run','synthetic-sum','--operands','9007199254740991,1'],2);
  invoke(root,['runs','list','--target','x'],2);
  assert.deepEqual(invoke(root,['runs','list']),[]);
});
test('CLI-01-07: explicit run ID is idempotent but cannot redirect task bytes', { timeout: 60000 }, t => {
  const root = fixture(t); invoke(root,['init']); const a = start(root);
  assert.deepEqual(start(root),a);
  invoke(root,['run','synthetic-sum','--operands','1,2','--id','run-1'],1);
  assert.deepEqual(read(root),a); assert.equal(count(root,'workflow'),1);
});
test('CLI-01-08: projects have separate scopes and approval targets', { timeout: 60000 }, t => {
  const root = fixture(t), p = join(root,'p'), q = join(root,'q'); mkdirSync(p); mkdirSync(q);
  const x = invoke(p,['init']), y = invoke(q,['init']); assert.notEqual(x.projectId,y.projectId);
  const a = start(p), b = start(q); assert.notEqual(a.approvalTarget,b.approvalTarget);
  decision(q,'approve',a.approvalTarget,3); assert.deepEqual(read(q),b); assert.equal(count(q,'attempt'),0);
});
test('CLI-01-09: refuse symlinked project root', t => {
  const root = fixture(t), other = join(root,'other'); mkdirSync(other,{mode:0o700});
  symlinkSync(other,join(root,'.gtr-ai'),'dir'); invoke(root,['init'],1); assert.deepEqual(readdirSync(other),[]);
});
