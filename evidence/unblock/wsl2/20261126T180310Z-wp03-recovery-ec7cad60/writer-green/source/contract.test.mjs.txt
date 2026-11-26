import assert from 'node:assert/strict';
import test from 'node:test';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

let serial = 0;
function actor(t, database) {
  const id = ++serial;
  const command = [process.execPath, new URL('./actor.mjs', import.meta.url).pathname, database];
  const child = spawn(command[0], command.slice(1), { env: process.env, stdio: ['pipe', 'pipe', 'pipe'] });
  const record = { command, pid: child.pid, started: new Date().toISOString(), stdin: '', stdout: '', stderr: '', events: [], timeout: false };
  const start = performance.now();
  let pending;
  const closed = new Promise(resolve => child.once('close', (exit, signal) => {
    clearTimeout(lifetime);
    Object.assign(record, { exit, signal, ended: new Date().toISOString(), durationMs: performance.now() - start });
    if (pending) { pending.reject(new Error(`actor closed: ${JSON.stringify(record)}`)); pending = null; }
    writeFileSync(join(process.env.TMPDIR, `actor-${id}.json`), JSON.stringify(record, null, 2));
    resolve({ exit, signal });
  }));
  const lifetime = setTimeout(() => { record.timeout = true; child.kill('SIGKILL'); }, 12000);
  child.stdout.on('data', bytes => { record.stdout += bytes; });
  child.stderr.on('data', bytes => { record.stderr += bytes; });
  createInterface({ input: child.stdout }).on('line', line => {
    try {
      const event = JSON.parse(line);
      record.events.push(event);
      assert.ok(pending, 'unsolicited actor response');
      const current = pending; pending = null; current.resolve(event);
    } catch (error) { pending?.reject(error); }
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await closed;
  });
  return {
    async send(op, value) {
      assert.equal(pending, undefined);
      const response = new Promise((resolve, reject) => { pending = { resolve, reject }; });
      // Every command is a deterministic request/response barrier, never a scheduling sleep.
      const request = JSON.stringify({ op, value }) + '\n';
      record.stdin += request;
      child.stdin.write(request);
      const event = await response;
      pending = undefined;
      assert.equal(event.op, op);
      return event;
    },
    async kill() {
      record.beforeKill = { status: readFileSync(`/proc/${child.pid}/status`, 'utf8'), stat: readFileSync(`/proc/${child.pid}/stat`, 'utf8') };
      assert.equal(child.kill('SIGKILL'), true);
      assert.deepEqual(await closed, { exit: null, signal: 'SIGKILL' });
      assert.equal(record.stderr, ''); assert.equal(record.timeout, false);
    },
    async stop() {
      assert.equal((await this.send('stop')).ok, true);
      assert.deepEqual(await closed, { exit: 0, signal: null });
      assert.equal(record.stderr, ''); assert.equal(record.timeout, false);
    },
  };
}
const initial = { rows: [{ id: 1, value: 'seed' }], sequence: 1 };
const appended = value => ({ rows: [...initial.rows, { id: 2, value }], sequence: 2 });
async function open(t, database, initialize = false) {
  const a = actor(t, database);
  const r = await a.send('open', initialize ? 'initialize' : undefined);
  assert.equal(r.ok, true); assert.equal(r.version, '12.11.1');
  assert.equal(r.sqliteVersion, '3.53.2');
  assert.equal(r.wal, 'wal'); assert.equal(r.synchronous, 2); assert.equal(r.busyTimeout, 150);
  return a;
}
function database() { return join(mkdtempSync(join(process.env.TMPDIR, 'db-')), 'test.sqlite'); }
async function state(a, expected) { const r = await a.send('read'); assert.equal(r.ok, true); assert.deepEqual(r.state, expected); }
async function integrity(a) { assert.deepEqual((await a.send('integrity')).checks, ['ok']); }

test('WAL: independent writer commit does not block an active reader snapshot; later read sees commit', { timeout: 12000 }, async t => {
  const path = database(); const writer = await open(t, path, true); const reader = await open(t, path);
  assert.equal((await reader.send('beginRead')).ok, true);
  await state(reader, initial);
  assert.equal((await writer.send('beginWrite', 'visible')).ok, true);
  await state(reader, initial);
  assert.equal((await writer.send('commit')).ok, true);
  await state(reader, initial);
  assert.equal((await reader.send('commit')).ok, true);
  await state(reader, appended('visible'));
  await integrity(reader); await writer.stop(); await reader.stop();
});

test('independent writer busy timeout rejects atomically; same writer succeeds after lock release', { timeout: 12000 }, async t => {
  const path = database(); const holder = await open(t, path, true); const contender = await open(t, path);
  await state(contender, initial);
  assert.equal((await holder.send('beginWrite', 'uncommitted')).ok, true);
  const busy = await contender.send('write', 'rejected');
  assert.equal(busy.ok, false); assert.equal(busy.code, 'SQLITE_BUSY'); assert.equal(busy.message, 'database is locked');
  assert.ok(busy.elapsedMs >= 100 && busy.elapsedMs < 3000, JSON.stringify(busy));
  await state(contender, initial);
  assert.equal((await holder.send('rollback')).ok, true);
  await state(contender, initial);
  assert.equal((await contender.send('write', 'later')).ok, true);
  await state(holder, appended('later')); await integrity(holder);
  await holder.stop(); await contender.stop();
});

for (const committed of [false, true]) {
  test(`SIGKILL ${committed ? 'after' : 'before'} commit acknowledgement: independent recovery and integrity`, { timeout: 12000 }, async t => {
    const path = database(); const writer = await open(t, path, true);
    assert.equal((await writer.send('beginWrite', 'durable')).ok, true);
    if (committed) assert.equal((await writer.send('commit')).ok, true);
    await writer.kill();
    const recovered = await open(t, path);
    await state(recovered, committed ? appended('durable') : initial);
    await integrity(recovered);
    assert.equal((await recovered.send('write', 'after-recovery')).ok, true);
    const r = await recovered.send('read');
    assert.deepEqual(r.state, committed
      ? { rows: [...appended('durable').rows, { id: 3, value: 'after-recovery' }], sequence: 3 }
      : appended('after-recovery'));
    await integrity(recovered); await recovered.stop();
  });
}
