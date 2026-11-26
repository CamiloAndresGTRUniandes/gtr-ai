import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';

const rows = [{ id: 1, content: 'synthetic amber', category: 'seed' },
  { id: 2, content: 'synthetic cobalt', category: 'seed' }];
const finalRows = [...rows, { id: 3, content: 'synthetic committed WAL', category: 'wal' }];
for (const backend of ['better-sqlite3', 'node:sqlite']) {
  test(`${backend}: file reopen, transactional migration rollback/recovery, WAL backup and independent restore`, () => {
    const command = [process.execPath, '--disable-warning=ExperimentalWarning',
      new URL('./probe.mjs', import.meta.url).pathname, backend];
    const child = spawnSync(command[0], command.slice(1), {
      env: process.env, encoding: 'utf8', timeout: 15000, maxBuffer: 1024 * 1024,
    });
    console.log(JSON.stringify({ command, stdout: child.stdout, stderr: child.stderr,
      exit: child.status, signal: child.signal, timeout: child.error?.code === 'ETIMEDOUT' }));
    assert.equal(child.status, 0);
    assert.equal(child.signal, null);
    assert.equal(child.error, undefined);
    assert.equal(child.stderr, '');
    const r = JSON.parse(child.stdout);
    assert.equal(r.backend, backend);
    assert.equal(r.bindingVersion, backend === 'better-sqlite3' ? '12.11.1' : '24.22.3');
    assert.match(r.sqliteVersion, /^3\.\d+\.\d+$/);
    assert.equal(r.journalMode, 'wal');
    assert.equal(r.reopenMode, 'wal');
    assert.deepEqual(r.initial, { version: 1, applicationId: 1414,
      rows: [{ id: 1, content: 'synthetic amber' }] });
    assert.equal(r.migrated.version, 2);
    assert.deepEqual(r.migrated.rows, rows);
    const tableSql = "CREATE TABLE records(id INTEGER PRIMARY KEY AUTOINCREMENT, content TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'seed')";
    const tables = [{ type: 'table', name: 'records', tbl_name: 'records', sql: tableSql },
      { type: 'table', name: 'sqlite_sequence', tbl_name: 'sqlite_sequence',
        sql: 'CREATE TABLE sqlite_sequence(name,seq)' }];
    assert.deepEqual(r.migrated.schema, tables);
    assert.equal(r.failure.message, 'no such table: deliberately_missing');
    assert.deepEqual(r.failure.after, r.failure.before);
    assert.deepEqual(r.failure.before, r.migrated);
    assert.equal(r.failure.after.version, 2);
    assert.equal(r.failure.after.applicationId, 1414);
    assert.deepEqual(r.failure.after.sequence, [{ name: 'records', seq: 2 }]);
    assert.equal(r.failure.after.schema.some(s => s.name === 'should_rollback'), false);
    assert.equal(r.recovered.version, 3);
    assert.equal(r.recovered.applicationId, 1414);
    assert.equal(r.recovered.schemaVersion, r.migrated.schemaVersion + 1);
    assert.deepEqual(r.recovered.schema, [{ type: 'index', name: 'records_category',
      tbl_name: 'records', sql: 'CREATE INDEX records_category ON records(category)' }, ...tables]);
    assert.deepEqual(r.recovered.sequence, [{ name: 'records', seq: 3 }]);
    assert.deepEqual(r.recovered.rows, finalRows);
    assert.ok(r.walBytesBeforeBackup > 32, 'committed WAL must exist at backup time');
    // SQLite's backup API sets the destination schema cookie independently.
    // Compare all logical content; never weaken the rollback header comparison.
    const { schemaVersion: sourceCookie, ...sourceContent } = r.recovered;
    const { schemaVersion: backupCookie, ...backupContent } = r.backup;
    assert.ok(Number.isInteger(sourceCookie) && sourceCookie > 0);
    assert.ok(Number.isInteger(backupCookie) && backupCookie > 0);
    assert.deepEqual(backupContent, sourceContent);
    assert.deepEqual(r.restored, r.backup);
    assert.deepEqual(r.reopened, r.recovered);
    assert.deepEqual(r.integrity, { source: ['ok'], backup: ['ok'], restore: ['ok'] });
    assert.equal(r.restoredMutationCount, 4);
    assert.deepEqual(r.originalAfterRestoreMutation, finalRows);
    assert.equal(r.closed, true);
  });
}
