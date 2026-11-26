import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { supervise } from './supervisor.mjs';

const root = process.cwd();
const inputs = JSON.parse(readFileSync(join(root, 'inputs.json'), 'utf8'));
async function run(mode, directory = mode, sessionFile) {
  const base = join(root, directory);
  mkdirSync(base, { recursive: true });
  for (const name of ['home', 'app', 'work', 'config', 'cache', 'sessions']) mkdirSync(join(base, name), { recursive: true });
  const env = { PATH: '/usr/bin:/bin', HOME: join(base, 'home'), PI_CODING_AGENT_DIR: join(base, 'app'),
    XDG_CONFIG_HOME: join(base, 'config'), XDG_CACHE_HOME: join(base, 'cache'), PI_OFFLINE: '1' };
  const args = [join(root, 'child.mjs'), mode, join(base, 'sessions'), ...(sessionFile ? [sessionFile] : [])];
  const result = await supervise(args, { cwd: join(base, 'work'), env, timeoutMs: 8000 });
  writeFileSync(join(base, `${mode}.json`), JSON.stringify({ inputs, command: [process.execPath, ...args], env, ...result }, null, 2));
  writeFileSync(join(base, `${mode}.stdout`), result.stdout);
  writeFileSync(join(base, `${mode}.stderr`), result.stderr);
  assert.equal(result.exitCode, 0, result.stderr);
  assert.equal(result.signal, null);
  assert.equal(result.timedOut, false);
  assert.deepEqual(result.signalsSent, []);
  assert.equal(result.stderr, '');
  assert.equal(result.spawnError, null);
  assert.equal(result.outputLimited || result.drainIncomplete, false);
  const lines = result.stdout.trim().split('\n').map((line) => JSON.parse(line));
  const report = lines.at(-1);
  assert.equal(report.type, 'result');
  assert.equal(report.disposed, true);
  assert.ok(report.resources.maxRSS > 0 && report.resources.maxRSS < 524288);
  assert.ok(result.durationMs < 8000);
  return report;
}
function lifecycle(report) {
  assert.equal(report.realSession, true);
  assert.equal(report.calls, 1);
  assert.deepEqual(report.events.filter((e) => ['agent_start', 'message_start', 'message_end', 'agent_end', 'agent_settled'].includes(e.type))
    .map((e) => e.type).slice(-4), ['message_start', 'message_end', 'agent_end', 'agent_settled']);
  assert.equal(report.events.filter((e) => e.type === 'agent_settled').length, 1);
}
test('structured request, delta/final lifecycle and durable separate-process resume', async () => {
  const first = await run('success');
  lifecycle(first);
  assert.deepEqual(first.result, { version: 1, taskId: 'synthetic-1', sum: 5 });
  assert.equal(first.deltas.join(''), JSON.stringify(first.result));
  assert.equal(first.deltas.length, 2);
  assert.equal(first.final.stopReason, 'stop');
  const resumed = await run('resume', 'resume', first.sessionFile);
  lifecycle(resumed);
  assert.notEqual(first.pid, resumed.pid);
  assert.deepEqual(resumed.before, first.messages);
  assert.deepEqual(resumed.context.slice(0, -1).filter((m) => m.role !== 'system'), first.messages.filter((m) => m.role !== 'system'));
  assert.deepEqual(resumed.result, first.result);
  assert.equal(resumed.messages.filter((m) => m.role === 'assistant').length, 2);
});
for (const mode of ['thrown', 'in-band']) test(`${mode} transport failure propagates through real runtime`, async () => {
  const report = await run(mode);
  lifecycle(report);
  assert.equal(report.final.stopReason, 'error');
  assert.equal(report.final.errorMessage, `synthetic ${mode} failure`);
  assert.equal(report.result, null);
  assert.equal(report.deltas.length, 0);
});
test('abort after observable stream barrier reaches transport signal and settles', async () => {
  const report = await run('cancel');
  lifecycle(report);
  assert.deepEqual(report.barriers, ['transport-waiting', 'abort-requested', 'signal-aborted']);
  assert.equal(report.final.stopReason, 'aborted');
  assert.equal(report.events.at(-1).aborted, true);
  assert.equal(report.result, null);
});
test('invalid task and invalid structured result are rejected without acceptance', async () => {
  const report = await run('invalid');
  assert.equal(report.rejected, 2);
  assert.equal(report.calls, 0);
  assert.deepEqual(report.before, report.messages);
  assert.equal(report.persistedFiles, 0);
});
