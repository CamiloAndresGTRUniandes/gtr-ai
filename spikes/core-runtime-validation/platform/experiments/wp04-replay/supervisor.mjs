import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
let sequence = 0;
export function run(cwd, mode, input) {
  const label = `${++sequence}-${mode}`;
  const args = [new URL('./actor.mjs', import.meta.url).pathname, mode, JSON.stringify(input)];
  const started = new Date().toISOString(), start = performance.now();
  return new Promise(resolve => {
    const child = spawn(process.execPath, args, { cwd, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '', stderr = '', error = null, timeout = false;
    const timer = setTimeout(() => { timeout = true; child.kill('SIGKILL'); }, 12000);
    child.stdout.on('data', x => { stdout += x; if (stdout.length > 1048576) child.kill('SIGKILL'); });
    child.stderr.on('data', x => { stderr += x; if (stderr.length > 1048576) child.kill('SIGKILL'); });
    child.on('error', e => { error = e.message; });
    child.on('close', (exit, signal) => {
      clearTimeout(timer);
      const record = { command: [process.execPath, ...args], cwd, pid: child.pid, started, ended: new Date().toISOString(), durationMs: performance.now() - start, exit, signal, timeout, error, stdout, stderr };
      for (const stream of ['stdout', 'stderr']) writeFileSync(join(cwd, `${label}.${stream}`), record[stream]);
      writeFileSync(join(cwd, `${label}.json`), JSON.stringify(record, null, 2) + '\n'); resolve(record);
    });
  });
}
