import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import { initializeProject, loadProject } from './cli-project.js';
import { actor, hasApplication, inspect, listRuns, openGraph, openStore, scope, type RunView } from './cli-runtime.js';
import { parseTask, parseRequest } from './validation.js';

const help = `GTR-AI CLI-01 (synthetic development preview)
Usage: gtr [--project DIR] [--json] COMMAND
  init
  run synthetic-sum --operands 10,20 [--id ID]
  runs list
  runs inspect ID
  runs approve ID --target TOKEN
  runs reject ID --target TOKEN
  runs resume ID
  runs cancel ID
  agents list
  workflows list
  --help
Review the result and copy the approval target from runs inspect before approving/rejecting.
Resume reconciles existing work; it does not explicitly retry a fenced attempt.
Only synthetic model transport and synthetic external effects are supported.`;
class UsageError extends Error {}
class DecisionError extends Error {}
function usage(message: string): never { throw new UsageError(message); }
function operands(text: string | undefined): [number, number] {
  if (!text || !/^-?\d+,-?\d+$/.test(text)) usage('Provide two integers: --operands 10,20 (use --operands=-1,2 for negative first operand)');
  const [a, b] = text.split(',').map(Number);
  if (a === undefined || b === undefined || !Number.isSafeInteger(a) || !Number.isSafeInteger(b) || !Number.isSafeInteger(a+b)) usage('Operands and sum must be safe integers');
  return [a,b];
}
function show(value: unknown, json: boolean): void {
  if (json) { console.log(JSON.stringify(value)); return; }
  if (value && typeof value === 'object' && 'snapshot' in value) {
    const v = value as RunView;
    console.log(`Run ID: ${v.snapshot.workflowId}\nStatus: ${v.snapshot.status}\nRevision: ${v.snapshot.revision}\nState version: ${v.snapshot.stateVersion}`);
    if (v.result) console.log(`Result: ${v.result.sum}`);
    if (v.approvalTarget) console.log(`Approval target: ${v.approvalTarget}\nReview the result, then run: gtr runs approve ${v.snapshot.workflowId} --target ${v.approvalTarget}`);
    return;
  }
  console.log(JSON.stringify(value, null, 2));
}
async function main(args: string[]): Promise<void> {
  const options = { project: { type: 'string' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, operands: { type: 'string' }, id: { type: 'string' }, target: { type: 'string' } } as const;
  const parsed = (() => {
    try { return parseArgs({ args, options, allowPositionals: true, strict: true }); }
    catch (e) { return usage(e instanceof Error ? e.message : String(e)); }
  })();
  const { values, positionals: pos } = parsed;
  if (values.help || pos.length === 0) { console.log(help); return; }
  const [first, second, third] = pos;
  const command = first === 'init' ? 'init' : first === 'run' ? 'run' : `${first} ${second ?? ''}`;
  const runCommands = ['runs inspect','runs approve','runs reject','runs resume','runs cancel'];
  const allowed = ['init','run','runs list','agents list','workflows list',...runCommands];
  if (!allowed.includes(command)) usage('Unknown command; use --help');
  const count = command === 'init' ? 1 : runCommands.includes(command) ? 3 : 2;
  if (pos.length !== count) usage('Wrong number of positional arguments');
  if (command === 'run' && second !== 'synthetic-sum') usage('Only synthetic-sum is supported');
  if (command !== 'run' && (values.operands !== undefined || values.id !== undefined)) usage('--operands and --id belong to run');
  const deciding = command === 'runs approve' || command === 'runs reject';
  if (deciding ? !values.target || !/^[a-f0-9]{64}$/.test(values.target) : values.target !== undefined) usage('Approve/reject requires --target from inspect; other commands do not accept it');
  const json = values.json === true;
  const directory = values.project ?? process.cwd();
  if (command === 'init') { show(initializeProject(directory), json); return; }
  if (command === 'agents list') { show([{ id: 'synthetic-sum', runtime: 'pi', transport: 'synthetic' }], json); return; }
  if (command === 'workflows list') { show([{ id: 'synthetic-sum', approvalRequired: true, engine: 'langgraph' }], json); return; }
  const project = loadProject(directory);
  const s = command === 'run' ? scope(project, values.id ?? randomUUID()) : command === 'runs list' ? null : scope(project, third!);
  const task = command === 'run' && s ? parseTask({ ...s, version: 1, taskId: s.workflowId, kind: 'synthetic-sum', operands: operands(values.operands) }) : null;
  const present = hasApplication(project);
  if (!present && command === 'runs list') { show([], json); return; }
  if (!present && command !== 'run') throw new Error('Run not found');
  const store = openStore(project);
  try {
    if (command === 'runs list') { show(listRuns(project, store), json); return; }
    if (!s) throw new Error('Missing workflow scope');
    if (command === 'runs inspect') { show(inspect(store, s), json); return; }
    // Require a reviewed target before constructing a mutation request. The core CAS is final authority.
    const view = deciding ? inspect(store, s) : null;
    if (deciding && (!view?.approvalTarget || view.approvalTarget !== values.target)) throw new DecisionError('Stale or missing approval target; inspect the run again');
    const graph = await openGraph(project, store);
    try {
      if (task) await graph.start(task);
      else if (command === 'runs resume') await graph.recover(s);
      else if (command === 'runs cancel') await graph.cancel(s, actor(project));
      else if (view) {
        const v = view.snapshot;
        const request = parseRequest({ ...s, phase: 'approval', revision: v.revision, expectedStateVersion: v.stateVersion,
          artifactDigest: v.artifactDigest, operationId: v.operationId, approvalId: randomUUID(), decision: command === 'runs approve' ? 'approve' : 'reject' });
        const result = await graph.decide(request, actor(project));
        if (result.kind === 'rejected') throw new DecisionError(`Decision rejected: ${result.reason}`);
      } else throw new Error('Unsupported command');
      show(inspect(store, s), json);
    } finally { graph.close(); }
  } finally { store.close(); }
}
process.umask(0o077);
main(process.argv.slice(2)).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`gtr: ${message}`);
  process.exitCode = error instanceof UsageError ? 2 : error instanceof DecisionError ? 3 : 1;
});
