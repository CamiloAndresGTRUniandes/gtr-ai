import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SqliteSaver } from '@langchain/langgraph-checkpoint-sqlite';
import Database from 'better-sqlite3';

const mode = process.argv[2];
assert.equal(process.argv.length, 3);
assert.ok(['write', 'read', 'wrong-thread'].includes(mode));
const require = createRequire(import.meta.url);
const saverEntry = import.meta.resolve('@langchain/langgraph-checkpoint-sqlite');
const transitiveRequire = createRequire(saverEntry);
const rootResolved = realpathSync(require.resolve('better-sqlite3'));
const transitiveResolved = realpathSync(transitiveRequire.resolve('better-sqlite3'));
assert.equal(rootResolved, transitiveResolved);
assert.equal(Database, transitiveRequire('better-sqlite3'));
const bindingRoot = dirname(dirname(rootResolved));
const sha = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const bindingPath = realpathSync(join(bindingRoot, 'build/Release/better_sqlite3.node'));
const rootVersion = JSON.parse(readFileSync(join(bindingRoot, 'package.json'))).version;
const saverVersion = require('@langchain/langgraph-checkpoint-sqlite/package.json').version;
assert.equal(rootVersion, '12.11.1');
assert.equal(saverVersion, '1.1.1');
const checkpointFile = join(process.cwd(), 'checkpoint.sqlite');
const applicationFile = join(process.cwd(), 'application.sqlite');
const saver = SqliteSaver.fromConnString(checkpointFile);
let application;
let result;
try {
  application = new Database(applicationFile, { readonly: mode !== 'write', fileMustExist: mode !== 'write' });
  assert.notEqual(saver.db, application);
  assert.equal(saver.db.constructor, Database);
  assert.notEqual(saver.db.name, application.name);
  if (mode === 'write') {
    application.exec('CREATE TABLE marker (value TEXT NOT NULL)');
    application.prepare('INSERT INTO marker VALUES (?)').run('independent-application-marker');
  }
  const marker = application.prepare('SELECT value FROM marker').get();
  const checkpoint = { v: 4, id: '00000000-0000-6000-8000-000000000013', ts: '2026-01-01T00:00:00.000Z',
    channel_values: { state: { task: 'synthetic-T13', status: 'persisted', count: 13 } },
    channel_versions: { state: 1 }, versions_seen: {} };
  const config = { configurable: { thread_id: mode === 'wrong-thread' ? 'not-thread-T13' : 'thread-T13', checkpoint_ns: '' } };
  const metadata = { source: 'input', step: 0, parents: {} };
  if (mode === 'write') {
    const storedConfig = await saver.put(config, checkpoint, metadata);
    await saver.putWrites(storedConfig, [['state', { status: 'pending' }]], 'task-T13');
  }
  const tuple = await saver.getTuple(config);
  const retrieved = await saver.get(config);
  if (mode === 'wrong-thread') {
    assert.equal(tuple, undefined);
    assert.equal(retrieved, undefined);
  } else {
    assert.deepEqual(retrieved, checkpoint);
    assert.deepEqual(tuple.checkpoint, checkpoint);
  }
  result = { mode, pid: process.pid, parentPid: process.ppid,
    identity: { rootVersion, saverVersion, rootResolved, transitiveResolved,
      constructorIdentical: Database === transitiveRequire('better-sqlite3'), saverUsesRootConstructor: saver.db.constructor === Database,
      bindingPath, bindingSha256: sha(bindingPath), saverEntry, saverSourceSha256: sha(new URL(saverEntry)) },
    capabilities: { get: typeof saver.get, getTuple: typeof saver.getTuple, close: typeof saver.close, dbClose: typeof saver.db.close },
    filesDistinct: realpathSync(checkpointFile) !== realpathSync(applicationFile) && statSync(checkpointFile).ino !== statSync(applicationFile).ino,
    connectionsDistinct: saver.db !== application,
    marker, applicationHasCheckpointTables: application.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('checkpoints','writes')").all().length !== 0,
    checkpoint: retrieved ?? null, tuple: tuple ?? null, config: tuple?.config ?? null,
    metadata: tuple?.metadata ?? null, pendingWrites: tuple?.pendingWrites ?? null };
} finally {
  saver.db.close();
  if (application?.open) application.close();
}
assert.equal(saver.db.open, false);
assert.equal(application.open, false);
result.closed = { checkpoint: !saver.db.open, application: !application.open };
result.activeResources = process.getActiveResourcesInfo().filter(name => !['PipeWrap', 'TTYWrap'].includes(name));
process.stdout.write(JSON.stringify(result) + '\n');
