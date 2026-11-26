import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { Annotation, StateGraph, START, END, interrupt, Command } from '@langchain/langgraph';
import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import Database from 'better-sqlite3';
import { z } from 'zod';

const require = createRequire(import.meta.url);
assert.equal(require('@langchain/langgraph/package.json').version, '1.7.5');
assert.equal(require('@langchain/langgraph-checkpoint-sqlite/package.json').version, '1.1.1');
const [mode, requestFile] = process.argv.slice(2);
assert.ok(['start', 'resume', 'read'].includes(mode));
const sha = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const Approval = z.strictObject({ id: z.string().min(1).max(100), operationId: z.string().min(1).max(100),
  workflow: z.string(), phase: z.string(), revision: z.string(), digest: z.string().regex(/^[a-f0-9]{64}$/),
  actor: z.literal('synthetic-reviewer'), decision: z.enum(['approve', 'reject']), timestamp: z.iso.datetime() });
const State = z.strictObject({ workflow: z.literal('synthetic-T17'), phase: z.enum(['approval', 'completed']),
  revision: z.literal('revision-1'), digest: z.string().regex(/^[a-f0-9]{64}$/),
  outcome: z.enum(['pending', 'approved', 'rejected']), approval: Approval.nullable() });
class Rejected extends Error {}
function validate(raw, state) {
  const parsed = Approval.safeParse(raw);
  if (!parsed.success) throw new Rejected('invalid approval');
  const approval = parsed.data;
  if (state.phase !== 'approval' || state.outcome !== 'pending') throw new Rejected('not awaiting approval');
  for (const key of ['workflow', 'phase', 'revision', 'digest']) {
    if (approval[key] !== state[key]) throw new Rejected(`${key} mismatch`);
  }
  if (sha('artifact.txt') !== state.digest) throw new Rejected('artifact digest mismatch');
  return approval;
}
const Channels = Annotation.Root({ data: Annotation() });
const config = { configurable: { thread_id: 'synthetic-T17' } };
const saver = SqliteSaver.fromConnString('checkpoint.sqlite');
const store = new Database('application.sqlite', { fileMustExist: mode !== 'start' });
let output;
try {
  if (mode === 'start') store.exec('CREATE TABLE approvals (id TEXT PRIMARY KEY, record TEXT NOT NULL); CREATE TABLE actions (operation_id TEXT PRIMARY KEY, count INTEGER NOT NULL)');
  // One shared writer preserves validation, uniqueness and local atomicity.
  // This is not atomic with the separate LangGraph checkpoint transaction.
  const recordDecision = store.transaction((raw, state) => {
    const approval = validate(raw, state);
    store.prepare('INSERT INTO approvals VALUES (?, ?)').run(approval.id, JSON.stringify(approval));
    if (approval.decision === 'approve') {
      // Re-read actual bytes at the execution boundary, not just request acceptance.
      if (sha('artifact.txt') !== state.digest) throw new Rejected('artifact digest mismatch');
      store.prepare('INSERT INTO actions VALUES (?, ?)').run(approval.operationId, 1);
    }
    return approval;
  });
  const graph = new StateGraph(Channels).addNode('protected', async ({ data }) => {
    const state = State.parse(data);
    const raw = interrupt({ workflow: state.workflow, phase: state.phase, revision: state.revision, digest: state.digest });
    const approval = recordDecision(raw, state);
    return { data: State.parse({ ...state, phase: 'completed', outcome: approval.decision === 'approve' ? 'approved' : 'rejected', approval }) };
  }).addEdge(START, 'protected').addEdge('protected', END).compile({ checkpointer: saver });
  if (mode === 'start') {
    await graph.invoke({ data: State.parse({ workflow: 'synthetic-T17', phase: 'approval', revision: 'revision-1', digest: sha('artifact.txt'), outcome: 'pending', approval: null }) }, config);
  } else if (mode === 'resume') {
    let raw;
    try { raw = JSON.parse(readFileSync(requestFile, 'utf8')); }
    catch (error) { if (error instanceof SyntaxError) throw new Rejected('invalid approval'); throw error; }
    const snapshot = await graph.getState(config);
    const approval = validate(raw, State.parse(snapshot.values.data));
    if (snapshot.next.length !== 1 || snapshot.next[0] !== 'protected') throw new Rejected('not awaiting approval');
    await graph.invoke(new Command({ resume: approval }), config);
  }
  const snapshot = await graph.getState(config);
  output = { status: 'ok', state: State.parse(snapshot.values.data), next: snapshot.next,
    interrupts: snapshot.tasks.flatMap(task => task.interrupts ?? []).map(item => item.value),
    approvals: store.prepare('SELECT record FROM approvals ORDER BY id').all().map(row => JSON.parse(row.record)),
    protectedCount: store.prepare('SELECT coalesce(sum(count), 0) AS count FROM actions').get().count };
} catch (error) {
  if (!(error instanceof Rejected)) throw error;
  process.stderr.write(`REJECTED: ${error.message}\n`);
  process.exitCode = 2;
} finally {
  saver.db.close();
  store.close();
}
if (output) process.stdout.write(JSON.stringify(output) + '\n');
