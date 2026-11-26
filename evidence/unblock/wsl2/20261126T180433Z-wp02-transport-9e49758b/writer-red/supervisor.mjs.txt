import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';

// Exit is observed independently from child markers; close follows stream drainage.
export function supervise(args, options) {
  return new Promise((resolve) => {
    const start = performance.now();
    const result = { startedAt: new Date().toISOString(), stdout: '', stderr: '',
      exitCode: null, signal: null, timedOut: false, spawnError: null,
      signalsSent: [], observations: [], outputLimited: false, drainIncomplete: false };
    const observe = (event, data = {}) => result.observations.push({
      event, at: new Date().toISOString(), elapsedMs: performance.now() - start, ...data,
    });
    observe('node-startup-before');
    const child = spawn(process.execPath, args, { cwd: options.cwd, env: options.env,
      stdio: ['ignore', 'pipe', 'pipe'] });
    let escalation;
    let drain;
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(deadline); clearTimeout(escalation); clearTimeout(drain);
      result.endedAt = new Date().toISOString();
      result.durationMs = performance.now() - start;
      resolve(result);
    }
    function signal(name) {
      const accepted = child.kill(name);
      const entry = { signal: name, accepted, at: new Date().toISOString() };
      result.signalsSent.push(entry);
      observe('signal-sent', entry);
    }
    function stop() {
      signal('SIGTERM');
      escalation = setTimeout(() => {
        signal('SIGKILL');
        drain = setTimeout(() => {
          result.drainIncomplete = true;
          observe('drain-deadline');
          child.stdout.destroy(); child.stderr.destroy(); child.unref();
          finish();
        }, 250);
      }, 250);
    }
    for (const stream of ['stdout', 'stderr']) {
      child[stream].setEncoding('utf8');
      child[stream].on('data', (text) => {
        observe(stream, { text });
        result[stream] += text;
        if (result[stream].length > 1024 * 1024 && !result.outputLimited) {
          result.outputLimited = true;
          stop();
        }
      });
    }
    child.on('spawn', () => observe('spawn', { pid: child.pid }));
    child.on('error', (error) => { result.spawnError = error.message; observe('spawn-error', { message: error.message }); });
    child.on('exit', (code, sig) => {
      result.exitCode = code; result.signal = sig;
      observe('exit', { code, signal: sig });
    });
    child.on('close', (code, sig) => { observe('close', { code, signal: sig }); finish(); });
    const deadline = setTimeout(() => {
      result.timedOut = true;
      let childStatus;
      try { childStatus = readFileSync(`/proc/${child.pid}/status`, 'utf8'); }
      catch (error) { childStatus = error.code; }
      observe('timeout', { childStatus, supervisorResourceUsage: process.resourceUsage() });
      stop();
    }, options.timeoutMs);
  });
}
