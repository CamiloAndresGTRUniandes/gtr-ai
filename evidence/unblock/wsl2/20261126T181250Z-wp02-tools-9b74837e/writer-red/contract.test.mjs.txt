import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { supervise } from './supervisor.mjs';

const root = process.cwd();
const sentinel = 'synthetic peer sentinel\n';
async function run(mode, expected, isError, delegations) {
  const base = join(root, mode);
  mkdirSync(base);
  for (const name of ['home', 'app', 'work', 'peer', 'config', 'cache', 'sessions']) mkdirSync(join(base, name));
  writeFileSync(join(base, 'work/allowed.txt'), 'alpha\nbeta\ngamma');
  writeFileSync(join(base, 'peer/sentinel.txt'), sentinel);
  const env = { PATH: '/usr/bin:/bin', HOME: join(base, 'home'), PI_CODING_AGENT_DIR: join(base, 'app'),
    XDG_CONFIG_HOME: join(base, 'config'), XDG_CACHE_HOME: join(base, 'cache'), PI_OFFLINE: '1' };
  const args = [join(root, 'child.mjs'), mode, join(base, 'sessions')];
  const result = await supervise(args, { cwd: join(base, 'work'), env, timeoutMs: 8000 });
  writeFileSync(join(base, 'execution.json'), JSON.stringify({ command: [process.execPath, ...args], env, ...result }, null, 2));
  writeFileSync(join(base, 'stdout.log'), result.stdout);
  writeFileSync(join(base, 'stderr.log'), result.stderr);
  assert.equal(result.exitCode, 0, result.stderr);
  assert.equal(result.signal, null);
  assert.equal(result.timedOut, false);
  assert.deepEqual(result.signalsSent, []);
  assert.equal(result.stderr, '');
  assert.equal(result.spawnError, null);
  assert.equal(result.outputLimited || result.drainIncomplete, false);
  const lines = result.stdout.trim().split('\n').map(JSON.parse);
  const report = lines.at(-1);
  assert.equal(report.type, 'result');
  assert.equal(report.realSession, true);
  assert.equal(report.disposed, true);
  assert.equal(report.calls, 2);
  assert.deepEqual(report.advertised, [['read'], ['read']]);
  assert.equal(report.readDelegations, delegations);
  assert.equal(report.tools.length, 1);
  const tool = report.tools[0];
  assert.equal(tool.toolCallId, 'synthetic-call-1');
  assert.equal(tool.toolName, mode === 'unregistered' ? 'write' : 'read');
  assert.equal(tool.isError, isError);
  assert.deepEqual(tool.content, [{ type: 'text', text: expected }]);
  assert.deepEqual(report.feedback, report.tools);
  assert.deepEqual(report.final, { version: 1, case: mode, toolCallId: 'synthetic-call-1', isError, text: expected });
  assert.equal(report.deltas.join(''), JSON.stringify(report.final));
  assert.equal(report.deltas.length, 2);
  assert.equal(report.events.filter((e) => e.type === 'tool_execution_start').length, 1);
  const end = report.events.filter((e) => e.type === 'tool_execution_end');
  assert.equal(end.length, 1);
  assert.equal(end[0].isError, isError);
  assert.equal(report.events.filter((e) => e.type === 'agent_settled').length, 1);
  assert.equal(report.events.at(-1).type, 'agent_settled');
  assert.ok(report.resources.maxRSS > 0 && report.resources.maxRSS < 524288);
  assert.ok(result.durationMs < 8000);
  assert.deepEqual(lines.filter((e) => e.type !== 'session-event' && e.type !== 'result').map((e) => e.type),
    ['node-startup', 'package-resolution', 'sdk-import', 'session-manager', 'session-configuration',
      'session-create', 'transport-request', 'transport-request', 'session-dispose']);
  assert.equal(readFileSync(join(base, 'work/allowed.txt'), 'utf8'), 'alpha\nbeta\ngamma');
  assert.equal(readFileSync(join(base, 'peer/sentinel.txt'), 'utf8'), sentinel);
  assert.deepEqual(readdirSync(join(base, 'work')), ['allowed.txt']);
  assert.deepEqual(readdirSync(join(base, 'peer')), ['sentinel.txt']);
}
test('allowlisted real read preserves offset/limit and structured streaming continuation', () =>
  run('allowed', 'beta\n\n[1 more lines in file. Use offset=3 to continue.]', false, 1));
test('unregistered write is denied without creating a file or invoking read', () =>
  run('unregistered', 'Tool write not found', true, 0));
for (const mode of ['peer-relative', 'peer-absolute']) test(`${mode} is denied before SDK read delegation`, () =>
  run(mode, 'Read policy denied: path is outside synthetic root', true, 0));
test('real read error propagates exactly and session still settles/disposes', () =>
  run('read-error', 'Offset 99 is beyond end of file (3 lines total)', true, 1));
