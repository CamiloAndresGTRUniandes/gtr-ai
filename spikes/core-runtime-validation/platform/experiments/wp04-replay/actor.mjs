import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { Annotation, StateGraph, START, END, interrupt, Command } from '@langchain/langgraph';
import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import Database from 'better-sqlite3';
import { z } from 'zod';
const require = createRequire(import.meta.url);
for (const [name, version] of [['@langchain/langgraph','1.7.5'], ['@langchain/langgraph-checkpoint-sqlite','1.1.1'], ['better-sqlite3','12.11.1']]) assert.equal(require(`${name}/package.json`).version, version);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = sha('synthetic-digest');
const [mode, raw = '{}'] = process.argv.slice(2), input = JSON.parse(raw);
assert.ok(['start','approve','recover','read','terminate','replay'].includes(mode));
class Rejected extends Error {}
const Approval = z.strictObject({ id: z.string().min(1), workflow: z.string(), phase: z.string(), revision: z.number().int(), digest: z.string(), decision: z.enum(['approve','reject','cancel','rework']), scenario: z.enum(['success','failure','unknown']).optional(), crash: z.boolean().optional(), crashBefore: z.boolean().optional() });
const lock = new Database('lock.sqlite'); lock.pragma('busy_timeout = 9000');
// A process-held SQLite lock serializes this experimental entry point only.
// It is not a LangGraph distributed execution guarantee; SIGKILL releases it.
lock.exec('BEGIN IMMEDIATE');
const store = new Database('application.sqlite'); store.pragma('journal_mode = WAL'); store.pragma('synchronous = FULL');
store.exec('CREATE TABLE IF NOT EXISTS approvals (id TEXT PRIMARY KEY, revision INTEGER UNIQUE, record TEXT NOT NULL); CREATE TABLE IF NOT EXISTS attempts (number INTEGER PRIMARY KEY, status TEXT NOT NULL); CREATE TABLE IF NOT EXISTS events (id INTEGER PRIMARY KEY, event TEXT NOT NULL)');
const saver = SqliteSaver.fromConnString('checkpoint.sqlite');
const config = { configurable: { thread_id: 'T9' }, durability: 'sync', recursionLimit: 20 };
function external(mode, scenario = 'success', number = 0) {
  const args = [new URL('./external.mjs', import.meta.url).pathname, mode, scenario, String(number)];
  const start = performance.now(), started = new Date().toISOString();
  const r = spawnSync(process.execPath, args, { env: process.env, encoding: 'utf8', timeout: 5000, killSignal: 'SIGKILL', maxBuffer: 1048576 });
  const label = `external-${process.pid}-${++external.sequence}`;
  const record = { command: [process.execPath,...args], started, ended: new Date().toISOString(), durationMs: performance.now()-start, exit:r.status, signal:r.signal, timeout:r.error?.code==='ETIMEDOUT', error:r.error?.message??null, stdout:r.stdout??'', stderr:r.stderr??'' };
  writeFileSync(`${label}.json`, JSON.stringify(record,null,2)+'\n');
  writeFileSync(`${label}.stdout`, record.stdout); writeFileSync(`${label}.stderr`, record.stderr);
  if (r.status !== 0 || r.error || r.signal || r.stderr) throw new Error('external process failed; recovery required');
  return JSON.parse(r.stdout);
}
external.sequence = 0;
// The sole journal writer commits each event and its counter/status atomically.
const journal = store.transaction((kind, status) => {
  if (kind === 'attempt') {
    const number = store.prepare('SELECT count(*) + 1 AS n FROM attempts').get().n;
    store.prepare('INSERT INTO attempts VALUES (?, ?)').run(number, 'uncertain');
    store.prepare('INSERT INTO events(event) VALUES (?)').run(`attempt:${number}`); return number;
  }
  const last = store.prepare('SELECT number FROM attempts ORDER BY number DESC LIMIT 1').get();
  store.prepare('UPDATE attempts SET status = ? WHERE number = ?').run(status, last.number);
  if (kind === 'reconcile') store.prepare('INSERT INTO events(event) VALUES (?)').run(`reconcile:${status}`);
});
function validate(raw, state) {
  const result = Approval.safeParse(raw); if (!result.success) throw new Rejected('invalid approval');
  const approval = result.data;
  if (store.prepare('SELECT 1 FROM approvals WHERE id = ?').get(approval.id)) throw new Rejected('duplicate approval');
  if (state.phase !== 'approval') throw new Rejected('not awaiting approval');
  for (const [key,value] of Object.entries({ workflow:'T9',phase:'approval',revision:state.revision,digest })) if (approval[key] !== value) throw new Rejected(`${key} mismatch`);
  if (sha(readFileSync('artifact.txt')) !== approval.digest) throw new Rejected('artifact digest mismatch');
  if (approval.decision === 'rework' && state.reworks >= 2) throw new Rejected('rework limit');
  return approval;
}
const recordDecision = store.transaction((raw, state) => {
  const approval = validate(raw,state);
  store.prepare('INSERT INTO approvals VALUES (?, ?, ?)').run(approval.id, approval.revision, JSON.stringify(approval)); return approval;
});
const Channels = Annotation.Root({ data: Annotation() });
const graph = new StateGraph(Channels)
  .addNode('gate', async ({data}) => {
    const approval = interrupt({ workflow:'T9', phase:'approval', revision:data.revision, digest });
    const recorded = store.prepare('SELECT record FROM approvals WHERE revision = ?').get(data.revision);
    assert.ok(recorded, 'protected transition needs durable admission'); assert.deepEqual(JSON.parse(recorded.record),approval);
    if (sha(readFileSync('artifact.txt')) !== approval.digest) throw new Rejected('artifact digest mismatch');
    if (approval.decision === 'rework') return {data:{phase:'approval',revision:data.revision+1,reworks:data.reworks+1,outcome:'pending'}};
    if (approval.decision !== 'approve') return {data:{...data,phase:'completed',outcome:approval.decision==='cancel'?'cancelled':'rejected'}};
    return {data:{...data,phase:'execution',outcome:'pending'}};
  })
  .addNode('action', async ({data}) => {
    const approval = JSON.parse(store.prepare('SELECT record FROM approvals WHERE revision = ?').get(data.revision).record);
    if (sha(readFileSync('artifact.txt')) !== approval.digest) throw new Rejected('artifact digest mismatch');
    let last = store.prepare('SELECT * FROM attempts ORDER BY number DESC LIMIT 1').get();
    let status;
    if (last) {
      // Never reissue a potentially executed external request before reconciliation.
      status = external('reconcile').status; journal('reconcile',status);
      if (status === 'unknown') return {data:{...data,phase:'completed',outcome:'unresolved'}};
    }
    if (!last || status === 'failure') {
      if (last && last.number >= 2) return {data:{...data,phase:'completed',outcome:'failed'}};
      const number = journal('attempt');
      if (approval.crashBefore && number === 1) process.kill(process.pid,'SIGKILL');
      status = external('execute',approval.scenario??'success',number).status;
      // Deterministic unexpected termination after external durable commit, before local acknowledgement.
      if (approval.crash && number === 1) process.kill(process.pid,'SIGKILL');
      journal('result',status);
    }
    return {data:{...data,phase:'completed',outcome:status==='success'?'success':status==='failure'?'failed':'unresolved'}};
  })
  .addEdge(START,'gate')
  .addConditionalEdges('gate',({data})=>data.phase==='approval'?'gate':data.phase==='execution'?'action':END)
  .addEdge('action',END).compile({checkpointer:saver});
let output;
try {
  if (mode==='start') await graph.invoke({data:{phase:'approval',revision:1,reworks:0,outcome:'pending'}},config);
  else if (mode==='terminate') {
    const snapshot = await graph.getState(config); assert.deepEqual(snapshot.next,['gate']);
    process.kill(process.pid,'SIGKILL');
  } else if (mode==='replay') {
    let replay;
    for await (const snapshot of graph.getStateHistory(config)) {
      if (snapshot.next.includes('action')) { replay = snapshot; break; }
    }
    assert.ok(replay, 'historical execution checkpoint exists');
    await graph.invoke(null,{...config,configurable:replay.config.configurable});
  } else if (mode==='approve') {
    const snapshot = await graph.getState(config);
    const approval = recordDecision(input,snapshot.values.data);
    await graph.invoke(new Command({resume:approval}),config);
  } else if (mode==='recover') {
    const snapshot = await graph.getState(config);
    if (snapshot.next.length) {
      const state = snapshot.values.data;
      if (snapshot.next.includes('gate')) {
        const record = store.prepare('SELECT record FROM approvals WHERE revision = ?').get(state.revision);
        if (record) await graph.invoke(new Command({resume:JSON.parse(record.record)}),config);
      } else await graph.invoke(null,config);
    }
  }
  const snapshot = await graph.getState(config);
  const counts = existsSync('external.sqlite') ? external('read') : {protectedCount:0,externalAttempts:0};
  output = {state:snapshot.values.data,next:snapshot.next,approvals:store.prepare('SELECT count(*) AS n FROM approvals').get().n,
    attempts:store.prepare('SELECT * FROM attempts ORDER BY number').all(),...counts,events:store.prepare('SELECT event FROM events ORDER BY id').all().map(x=>x.event)};
} catch (error) {
  if (!(error instanceof Rejected)) throw error;
  process.stderr.write(`REJECTED: ${error.message}\n`); process.exitCode=2;
} finally { saver.db.close(); store.close(); lock.exec('ROLLBACK'); lock.close(); }
if (output) process.stdout.write(JSON.stringify(output)+'\n');
