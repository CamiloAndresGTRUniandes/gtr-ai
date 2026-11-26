import { spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
let sequence = 0;
export function runChild(cwd, mode) {
  const label = `${++sequence}-${mode}`;
  const args = ['-v', '-o', join(cwd, `${label}.resources.txt`), process.execPath, new URL('./child.mjs', import.meta.url).pathname, mode];
  if (mode === 'resume') args.push(join(cwd, 'request.json'));
  const started = new Date().toISOString();
  const start = performance.now();
  const result = spawnSync('/usr/bin/time', args, { cwd, env: process.env, encoding: 'utf8', timeout: 8000, killSignal: 'SIGKILL', maxBuffer: 1048576 });
  const record = { mode, command: ['/usr/bin/time', ...args], cwd, pid: result.pid, started, ended: new Date().toISOString(), durationMs: performance.now() - start,
    exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT', error: result.error?.message ?? null,
    stdout: result.stdout ?? '', stderr: result.stderr ?? '', sourceSha256: createHash('sha256').update(readFileSync(new URL('./child.mjs', import.meta.url))).digest('hex'),
    limits: readFileSync('/proc/self/limits', 'utf8') };
  for (const stream of ['stdout', 'stderr']) writeFileSync(join(cwd, `${label}.${stream}`), record[stream]);
  writeFileSync(join(cwd, `${label}.json`), JSON.stringify(record, null, 2) + '\n');
  return record;
}
