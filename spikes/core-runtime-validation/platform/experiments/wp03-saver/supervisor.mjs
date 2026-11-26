import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function runChild(mode) {
  const args = [new URL('./child.mjs', import.meta.url).pathname, mode];
  const started = new Date().toISOString();
  const start = performance.now();
  const result = spawnSync(process.execPath, args, { cwd: process.cwd(), env: process.env,
    encoding: 'utf8', timeout: 8000, killSignal: 'SIGKILL', maxBuffer: 1048576 });
  const record = { mode, command: [process.execPath, ...args], pid: result.pid, parentPid: process.pid,
    started, ended: new Date().toISOString(), durationMs: performance.now() - start,
    exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT',
    error: result.error?.message ?? null, stdout: result.stdout ?? '', stderr: result.stderr ?? '',
    limits: readFileSync('/proc/self/limits', 'utf8'), cleanup: result.status === 0 ? 'natural exit; explicit connection close asserted in stdout' : 'failed; inspect streams' };
  writeFileSync(join(process.cwd(), `${mode}.stdout`), record.stdout);
  writeFileSync(join(process.cwd(), `${mode}.stderr`), record.stderr);
  writeFileSync(join(process.cwd(), `${mode}.json`), JSON.stringify(record, null, 2) + '\n');
  return record;
}
