import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const supervisor = fileURLToPath(new URL('../experiments/runner-supervisor.mjs', import.meta.url));
const scratch = t => {
  const root = mkdtempSync(join(realpathSync(tmpdir()), 'runner-supervisor-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
};
const invocation = (root, seconds, program) => [supervisor, root, seconds, '--', process.execPath, '-e', program];
const launch = (root, seconds, program) => spawnSync(process.execPath, invocation(root, seconds, program), {
  encoding: 'utf8', timeout: 7000,
});
function artifacts(root, stdout) {
  const leaves = readdirSync(root);
  assert.equal(leaves.length, 1);
  assert.match(leaves[0], /^gtr-crv-supervision\.[0-9a-zA-Z]+$/);
  const path = join(root, leaves[0]);
  assert.equal(stdout, `Supervisor evidence: ${path}\n`);
  return path;
}
const read = (path, leaf) => readFileSync(join(path, leaf), 'utf8');
const json = (path, leaf) => JSON.parse(read(path, leaf));

// Only synthetic processes run here; never invoke an experiment or preparation script.
test('rejects invalid invocation before creating an evidence workspace', t => {
  const root = scratch(t);
  const result = launch(root, '0', 'process.exit(99)');
  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, 'Usage: node runner-supervisor.mjs <scratch-parent> <seconds> -- <absolute-command> [arguments...]\n');
  assert.deepEqual(readdirSync(root), []);
});

test('retains raw command streams, exact argv and normal exit without attesting to runner evidence', t => {
  const root = scratch(t);
  const script = 'if (JSON.stringify(process.env) !== \'{"PATH":"/usr/bin:/bin"}\') process.exit(8); console.log("synthetic stdout"); console.error("synthetic stderr"); process.exit(7)';
  const result = launch(root, '5', script);
  assert.equal(result.status, 7);
  assert.equal(result.stderr, '');
  const path = artifacts(root, result.stdout);
  const started = json(path, 'started.json');
  assert.deepEqual(started.argv, [process.execPath, '-e', script]);
  assert.deepEqual(started.commandEnvironment, { PATH: '/usr/bin:/bin' });
  assert.equal(read(path, 'stdout.txt'), 'synthetic stdout\n');
  assert.equal(read(path, 'stderr.txt'), 'synthetic stderr\n');
  assert.equal(read(path, 'watchdog.stderr'), '');
  assert.deepEqual(json(path, 'result.json').outcome, {
    disposition: 'exited', exitCode: 7, signal: null, error: null,
    supervisorExit: 7, runnerEvidence: 'unverified',
  });
});

test('retains streams and a non-success outcome when the command is killed', t => {
  const root = scratch(t);
  const result = launch(root, '5', 'process.stdout.write("before kill\\n", () => process.kill(process.pid, "SIGKILL"))');
  assert.equal(result.status, 137);
  assert.equal(result.stderr, '');
  const path = artifacts(root, result.stdout);
  assert.equal(read(path, 'stdout.txt'), 'before kill\n');
  assert.equal(read(path, 'stderr.txt'), '');
  const { outcome } = json(path, 'result.json');
  assert.match(outcome.disposition, /^signalled(?:_or_reserved_exit)?$/);
  assert.equal(outcome.supervisorExit, 137);
  assert.equal(outcome.runnerEvidence, 'possibly_incomplete');
});

test('records a watchdog timeout and partial streams before forced termination', t => {
  const root = scratch(t);
  const result = launch(root, '1', 'process.on("SIGTERM", () => {}); console.log("before deadline"); setInterval(() => {}, 1000)');
  assert.equal(result.status, 137);
  assert.equal(result.stderr, '');
  const path = artifacts(root, result.stdout);
  assert.equal(read(path, 'stdout.txt'), 'before deadline\n');
  assert.equal(read(path, 'stderr.txt'), '');
  assert.match(read(path, 'watchdog.stderr'), /sending signal TERM[\s\S]*sending signal KILL/);
  const { outcome } = json(path, 'result.json');
  assert.equal(outcome.disposition, 'timed_out');
  assert.equal(outcome.supervisorExit, 137);
  assert.equal(outcome.runnerEvidence, 'possibly_incomplete');
});

test('a killed supervisor leaves a start receipt without a final result', { timeout: 7000 }, async t => {
  const root = scratch(t);
  const child = spawn(process.execPath, invocation(root, '1', 'setTimeout(() => process.exit(4), 500)'), {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  child.stdout.setEncoding('utf8').on('data', chunk => {
    stdout += chunk;
    if (stdout.includes('\n')) child.kill('SIGKILL');
  });
  child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
  const exit = await new Promise((resolve, reject) => {
    child.once('close', (code, signal) => resolve({ code, signal }));
    child.once('error', reject);
  });
  assert.deepEqual(exit, { code: null, signal: 'SIGKILL' });
  assert.equal(stderr, '');
  const path = artifacts(root, stdout);
  assert.ok(existsSync(join(path, 'started.json')));
  assert.equal(existsSync(join(path, 'result.json')), false);
});
