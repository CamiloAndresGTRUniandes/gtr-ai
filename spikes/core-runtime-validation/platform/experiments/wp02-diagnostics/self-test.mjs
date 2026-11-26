import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

function invoke(mode) {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('./probe.mjs', import.meta.url)), mode], {
    cwd: fileURLToPath(new URL('.', import.meta.url)), env: process.env,
    encoding: 'utf8', timeout: 15000,
  });
  return { ...result, report: JSON.parse(result.stdout) };
}
function checkEvidence(report) {
  assert.equal(report.cycle, 'core-runtime-validation');
  assert.equal(report.environment.filesystemType, 0xef53);
  assert.equal(report.environment.node, 'v24.22.3');
  assert.ok(Date.parse(report.startedAt) <= Date.parse(report.endedAt));
  assert.ok(report.durationMs >= 0);
  assert.equal(readFileSync(`${report.directory}/stdout.log`, 'utf8'), report.stdout);
  assert.equal(readFileSync(`${report.directory}/stderr.log`, 'utf8'), report.stderr);
  assert.ok(report.observations.every((o) => Number.isFinite(o.elapsedMs) && Date.parse(o.at)));
  assert.equal(report.spawnError, null);
}
test('real direct lifecycle has ordered flushed stages and observed natural exit', () => {
  const { status, stderr, report } = invoke('--lifecycle');
  assert.equal(status, 0);
  assert.equal(stderr, '');
  checkEvidence(report);
  assert.equal(report.status, 'PASS');
  assert.equal(report.exitCode, 0);
  assert.equal(report.signal, null);
  assert.equal(report.timedOut, false);
  assert.deepEqual(report.signalsSent, []);
  assert.equal(report.stderr, '');
  assert.ok(report.observations.some((o) => o.event === 'exit' && o.code === 0 && o.signal === null));
  assert.equal(report.observations.at(-1).event, 'close');
  const markers = report.stdout.trim().split('\n').map((line) => JSON.parse(line));
  assert.deepEqual(markers.map((m) => `${m.stage}:${m.phase}`), [
    'node-startup:after', 'esm-resolution:before', 'esm-resolution:after',
    'sdk-import:before', 'sdk-import:after', 'exports-inspection:before', 'exports-inspection:after',
    'session-manager:before', 'session-manager:after', 'settings:before', 'settings:after',
    'configuration:before', 'configuration:after', 'session-create:before', 'session-create:after',
    'session-dispose:before', 'session-dispose:after',
  ]);
  assert.ok(markers.every((m, i) => m.sequence === i && Date.parse(m.at) && m.elapsedMs >= 0));
  assert.deepEqual(markers.find((m) => m.stage === 'session-create' && m.phase === 'after').state,
    { messages: 0, activeTools: [], realSession: true });
  assert.equal(report.assertions.every((a) => a.status === 'PASS'), true);
});
test('synthetic timeout retains exact partial streams and supervisor signal, not original reproduction', () => {
  const { status, stderr, report } = invoke('--synthetic-timeout');
  assert.equal(status, 1);
  assert.equal(stderr, '');
  checkEvidence(report);
  assert.equal(report.kind, 'synthetic-supervisor-test');
  assert.equal(report.status, 'TIMEOUT');
  assert.equal(report.stdout, 'synthetic partial stdout\n');
  assert.equal(report.stderr, 'synthetic partial stderr\n');
  assert.equal(report.exitCode, null);
  assert.equal(report.signal, 'SIGTERM');
  assert.equal(report.timedOut, true);
  assert.equal(report.signalsSent[0].signal, 'SIGTERM');
  assert.equal(report.signalsSent[0].accepted, true);
  assert.ok(report.observations.some((o) => o.event === 'timeout'));
});
test('synthetic normal child retains exact streams and nonzero natural exit without timeout', () => {
  const { status, stderr, report } = invoke('--synthetic-exit');
  assert.equal(status, 1);
  assert.equal(stderr, '');
  checkEvidence(report);
  assert.equal(report.status, 'FAIL');
  assert.equal(report.stdout, 'synthetic partial stdout\n');
  assert.equal(report.stderr, 'synthetic partial stderr\n');
  assert.equal(report.exitCode, 7);
  assert.equal(report.signal, null);
  assert.equal(report.timedOut, false);
  assert.deepEqual(report.signalsSent, []);
});
