import { spawnSync } from 'node:child_process';
import { closeSync, mkdtempSync, openSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { constants } from 'node:os';
import { isAbsolute, join } from 'node:path';
import { validateScratchParent } from './runner-bootstrap.mjs';

const usage = 'Usage: node runner-supervisor.mjs <scratch-parent> <seconds> -- <absolute-command> [arguments...]';
const watchdog = '/usr/bin/timeout';

function record(root, name, data) {
  const pending = join(root, `.${name}.tmp`);
  writeFileSync(pending, `${JSON.stringify(data, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  renameSync(pending, join(root, name));
}

function supervise(parent, seconds, argv) {
  const root = mkdtempSync(join(parent, 'gtr-crv-supervision.'));
  const paths = ['stdout.txt', 'stderr.txt', 'watchdog.stderr'].map(name => join(root, name));
  for (const path of paths) closeSync(openSync(path, 'wx', 0o600));
  const [stdoutPath, stderrPath, watchdogPath] = paths;
  const meta = {
    schema: 'gtr-ai/runner-supervision-v1', cwd: process.cwd(), argv,
    commandEnvironment: { PATH: '/usr/bin:/bin' },
    watchdog: { path: watchdog, seconds, killGraceSeconds: 2 }, startedAt: new Date().toISOString(),
  };
  record(root, 'started.json', meta);
  console.log(`Supervisor evidence: ${root}`);

  // Keep GNU timeout's diagnostics separate from the command's raw streams.
  // Clear the shell's own exported variables as well as the watchdog's locale.
  // The watchdog survives abrupt loss of this monitor. A missing result.json
  // is incomplete, even when the command happened to exit successfully.
  const stream = openSync(watchdogPath, 'a');
  let result;
  const start = process.hrtime.bigint();
  try {
    result = spawnSync(watchdog, ['--verbose', '--signal=TERM', '--kill-after=2s', `${seconds}s`,
      '/bin/bash', '-c', 'exec >"$1" 2>"$2" || exit 125; shift 2; exec /usr/bin/env -i PATH=/usr/bin:/bin "$@"', 'runner-supervisor',
      stdoutPath, stderrPath, ...argv], {
      env: { PATH: '/usr/bin:/bin', LC_ALL: 'C' }, stdio: ['ignore', 'ignore', stream],
    });
  } finally {
    closeSync(stream);
  }
  const diagnostic = readFileSync(watchdogPath, 'utf8');
  const exitCode = result.status;
  const signal = result.signal;
  const error = result.error?.code ?? null;
  let disposition = 'exited';
  if (error) disposition = 'watchdog_error';
  else if (/^(?:\/usr\/bin\/)?timeout: sending signal (?:TERM|KILL) to command /m.test(diagnostic)) disposition = 'timed_out';
  else if (signal) disposition = 'signalled';
  else if (exitCode >= 128) disposition = 'signalled_or_reserved_exit';
  else if ([124, 125, 126, 127].includes(exitCode)) disposition = 'reserved_exit';
  const supervisorExit = exitCode ?? (signal ? 128 + constants.signals[signal] : 125);
  record(root, 'result.json', {
    ...meta, endedAt: new Date().toISOString(), durationMs: Number(process.hrtime.bigint() - start) / 1e6,
    outcome: { disposition, exitCode, signal, error, supervisorExit,
      runnerEvidence: disposition === 'exited' ? 'unverified' : 'possibly_incomplete' },
  });
  process.exitCode = supervisorExit;
}

const [, , path, seconds, separator, ...argv] = process.argv;
if (!path || !/^[1-9]\d{0,3}$/.test(seconds ?? '') || Number(seconds) > 3600 || separator !== '--' || !isAbsolute(argv[0] ?? '')) {
  console.error(usage);
  process.exitCode = 2;
} else {
  let parent;
  try {
    parent = validateScratchParent(path, { checkAncestry: true });
  } catch (error) {
    console.error(`Runner supervision error: ${error.message}`);
    process.exitCode = 2;
  }
  if (parent) supervise(parent, Number(seconds), argv);
}
