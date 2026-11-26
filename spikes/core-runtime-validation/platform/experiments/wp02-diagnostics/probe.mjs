import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, statfsSync, writeFileSync, readlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { release, arch } from 'node:os';
import { fileURLToPath } from 'node:url';
import { supervise } from './supervisor.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2];
assert.ok(['--lifecycle', '--synthetic-timeout', '--synthetic-exit'].includes(mode));
// This entry point is only for the disposable copy created by run.mjs.
const inputs = JSON.parse(readFileSync(join(root, 'inputs.json'), 'utf8'));
assert.equal(root, inputs.workspace);
assert.equal(statfsSync(root).type, 0xef53);
assert.equal(readlinkSync('/proc/self/ns/net'), inputs.networkNamespace);
const directory = mkdtempSync(join(root, 'probe-'));
for (const name of ['home', 'app', 'work', 'config', 'cache', 'tmp']) mkdirSync(join(directory, name));
const env = { PATH: '/usr/bin:/bin', HOME: join(directory, 'home'),
  PI_CODING_AGENT_DIR: join(directory, 'app'), PI_OFFLINE: '1',
  XDG_CONFIG_HOME: join(directory, 'config'), XDG_CACHE_HOME: join(directory, 'cache'),
  TMPDIR: join(directory, 'tmp') };
const args = [join(root, 'child.mjs'), mode];
const result = await supervise(args, { cwd: join(directory, 'work'), env,
  timeoutMs: mode === '--synthetic-timeout' ? 500 : 10000 });
const assertions = [];
const check = (name, passed) => assertions.push({ name, status: passed ? 'PASS' : 'FAIL' });
if (mode === '--lifecycle') {
  const expected = ['node-startup:after', ...['esm-resolution', 'sdk-import', 'exports-inspection',
    'session-manager', 'settings', 'configuration', 'session-create', 'session-dispose']
    .flatMap((stage) => [`${stage}:before`, `${stage}:after`])];
  let markers = [];
  try { markers = result.stdout.trim().split('\n').map((line) => JSON.parse(line)); } catch { /* retained raw output */ }
  check('ordered lifecycle markers', JSON.stringify(markers.map((m) => `${m.stage}:${m.phase}`)) === JSON.stringify(expected));
  check('natural successful exit observed', result.exitCode === 0 && result.signal === null && !result.timedOut && result.signalsSent.length === 0);
  check('complete streams without errors', result.stderr === '' && !result.spawnError && !result.drainIncomplete && !result.outputLimited);
}
const status = result.timedOut ? 'TIMEOUT' : result.exitCode === 0 && !result.signal &&
  !result.spawnError && !result.drainIncomplete && !result.outputLimited && assertions.every((a) => a.status === 'PASS') ? 'PASS' : 'FAIL';
const report = { cycle: 'core-runtime-validation', kind: mode === '--lifecycle' ? 'real-sdk-lifecycle' : 'synthetic-supervisor-test',
  directory, command: [process.execPath, ...args], environment: {
    node: process.version, release: release(), arch: arch(), filesystemType: statfsSync(directory).type,
    cwd: join(directory, 'work'), env,
  }, inputs, ...result, assertions, status,
  limitations: ['No original timeout reproduction attempted; historical spawnSync case differs',
    'No filesystem causality established', 'No simulated transport, prompt, tool policy or persistence validation'] };
writeFileSync(join(directory, 'stdout.log'), report.stdout);
writeFileSync(join(directory, 'stderr.log'), report.stderr);
writeFileSync(join(directory, 'results.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
process.exitCode = status === 'PASS' ? 0 : 1;
