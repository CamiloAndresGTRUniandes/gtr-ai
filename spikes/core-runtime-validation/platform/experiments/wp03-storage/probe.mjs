import assert from 'node:assert/strict';
import { copyFileSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync, backup as nativeBackup } from 'node:sqlite';
import Database from 'better-sqlite3';

// Public synthetic CLI: never accepts or opens an existing user database.
const backend = process.argv[2];
assert.equal(process.argv.length, 3, 'Expected exactly one backend argument');
assert.ok(['better-sqlite3', 'node:sqlite'].includes(backend), 'Unsupported backend');
assert.equal(process.version, 'v24.22.3');
const bindingVersion = JSON.parse(readFileSync(new URL('./node_modules/better-sqlite3/package.json', import.meta.url))).version;
assert.equal(bindingVersion, '12.11.1');
const directory = mkdtempSync(join(process.env.TMPDIR, 'disk-'));
const paths = { source: join(directory, 'source.db'), backup: join(directory, 'backup.db'),
  restore: join(directory, 'restore.db') };
const opened = new Set();
function open(path) {
  const db = backend === 'better-sqlite3' ? new Database(path) : new DatabaseSync(path);
  opened.add(db);
  return db;
}
function close(db) {
  db.close();
  opened.delete(db);
}
const plain = rows => rows.map(row => ({ ...row }));
const scalar = (db, sql) => Object.values(db.prepare(sql).get())[0];
const records = db => plain(db.prepare('SELECT id,content,category FROM records ORDER BY id').all());
const snapshot = db => ({ version: scalar(db, 'PRAGMA user_version'),
  schemaVersion: scalar(db, 'PRAGMA schema_version'),
  applicationId: scalar(db, 'PRAGMA application_id'), rows: records(db),
  schema: plain(db.prepare('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name').all()),
  sequence: plain(db.prepare('SELECT name,seq FROM sqlite_sequence ORDER BY name').all()) });
// All schema/header/data migrations share one transaction boundary and rollback path.
function migrate(db, sql) {
  db.exec('BEGIN IMMEDIATE');
  try {
    db.exec(sql);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
const started = new Date().toISOString();
const start = process.hrtime.bigint();
const result = { backend, bindingVersion: backend === 'better-sqlite3' ? bindingVersion : process.versions.node };
try {
  let db = open(paths.source);
  result.sqliteVersion = scalar(db, 'SELECT sqlite_version()');
  result.journalMode = scalar(db, 'PRAGMA journal_mode=WAL');
  migrate(db, `PRAGMA application_id=1414;
    CREATE TABLE records(id INTEGER PRIMARY KEY AUTOINCREMENT, content TEXT NOT NULL);
    INSERT INTO records(content) VALUES ('synthetic amber'); PRAGMA user_version=1;`);
  close(db);
  db = open(paths.source);
  result.reopenMode = scalar(db, 'PRAGMA journal_mode');
  result.initial = { version: scalar(db, 'PRAGMA user_version'),
    applicationId: scalar(db, 'PRAGMA application_id'),
    rows: plain(db.prepare('SELECT id,content FROM records ORDER BY id').all()) };
  db.exec('PRAGMA wal_autocheckpoint=0');
  migrate(db, `ALTER TABLE records ADD COLUMN category TEXT NOT NULL DEFAULT 'seed';
    INSERT INTO records(content) VALUES ('synthetic cobalt'); PRAGMA user_version=2;`);
  result.migrated = snapshot(db);
  const before = snapshot(db);
  let message = null;
  try {
    migrate(db, `CREATE TABLE should_rollback(id INTEGER);
      INSERT INTO records(content,category) VALUES ('must rollback','invalid');
      PRAGMA user_version=3; PRAGMA application_id=9999;
      INSERT INTO deliberately_missing VALUES (1);`);
  } catch (error) { message = error.message; }
  result.failure = { message, before, after: snapshot(db) };
  // Reopen makes rollback observably durable, rather than only connection-local.
  close(db);
  db = open(paths.source);
  assert.deepEqual(snapshot(db), before);
  db.exec('PRAGMA wal_autocheckpoint=0');
  migrate(db, `CREATE INDEX records_category ON records(category);
    INSERT INTO records(content,category) VALUES ('synthetic committed WAL','wal');
    PRAGMA user_version=3;`);
  result.recovered = snapshot(db);
  result.walBytesBeforeBackup = statSync(`${paths.source}-wal`).size;
  const integrity = db => db.prepare('PRAGMA integrity_check').all().map(row => Object.values(row)[0]);
  result.integrity = { source: integrity(db) };
  // Online backup runs with the source connection open and committed WAL uncheckpointed.
  if (backend === 'better-sqlite3') await db.backup(paths.backup);
  else await nativeBackup(db, paths.backup);
  const backup = open(paths.backup);
  result.backup = snapshot(backup);
  result.integrity.backup = integrity(backup);
  close(backup);
  // Restore is a separate disposable file, never a replacement of the source.
  copyFileSync(paths.backup, paths.restore);
  let restored = open(paths.restore);
  result.restored = snapshot(restored);
  result.integrity.restore = integrity(restored);
  restored.exec("INSERT INTO records(content,category) VALUES ('restore only','restore')");
  result.restoredMutationCount = scalar(restored, 'SELECT count(*) FROM records');
  close(restored);
  restored = open(paths.restore);
  assert.equal(scalar(restored, 'SELECT count(*) FROM records'), 4);
  close(restored);
  result.originalAfterRestoreMutation = records(db);
  close(db);
  db = open(paths.source);
  result.reopened = snapshot(db);
  close(db);
} finally {
  for (const db of opened) close(db);
}
result.closed = opened.size === 0;
writeFileSync(join(directory, 'probe-metadata.json'), JSON.stringify({ backend, paths,
  command: [process.execPath, ...process.execArgv, ...process.argv.slice(1)], started,
  ended: new Date().toISOString(), durationMs: Number(process.hrtime.bigint() - start) / 1e6,
  resources: process.resourceUsage(), cleanup: 'All connections closed; database evidence retained' }, null, 2) + '\n');
console.log(JSON.stringify(result));
