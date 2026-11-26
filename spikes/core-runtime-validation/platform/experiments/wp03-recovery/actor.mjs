import Database from 'better-sqlite3';
import { createRequire } from 'node:module';
import { createInterface } from 'node:readline';
const version = createRequire(import.meta.url)('better-sqlite3/package.json').version;
let db;
const input = createInterface({ input: process.stdin });
input.on('line', line => {
  const { op, value } = JSON.parse(line);
  const start = performance.now();
  let result;
  try {
    if (op === 'open') {
      db = new Database(process.argv[2], { timeout: 150 });
      db.pragma('journal_mode = WAL'); db.pragma('synchronous = FULL');
      if (value === 'initialize') db.exec("CREATE TABLE records(id INTEGER PRIMARY KEY AUTOINCREMENT, value TEXT NOT NULL); INSERT INTO records(value) VALUES('seed')");
      result = { version, sqliteVersion: db.prepare('SELECT sqlite_version() AS version').get().version,
        wal: db.pragma('journal_mode', { simple: true }), synchronous: db.pragma('synchronous', { simple: true }), busyTimeout: db.pragma('busy_timeout', { simple: true }) };
    } else if (op === 'read') {
      result = { state: { rows: db.prepare('SELECT id,value FROM records ORDER BY id').all(), sequence: db.prepare("SELECT seq FROM sqlite_sequence WHERE name='records'").get().seq } };
    } else if (op === 'integrity') {
      result = { checks: db.pragma('integrity_check').map(row => row.integrity_check) };
    } else if (op === 'beginRead') { db.exec('BEGIN'); }
    else if (op === 'beginWrite') {
      db.exec('BEGIN IMMEDIATE');
      db.prepare('INSERT INTO records(value) VALUES(?)').run(value);
    } else if (op === 'write') {
      db.prepare('INSERT INTO records(value) VALUES(?)').run(value);
    } else if (op === 'commit') { db.exec('COMMIT'); }
    else if (op === 'rollback') { db.exec('ROLLBACK'); }
    else if (op === 'stop') { db.close(); input.close(); process.stdin.destroy(); }
    else throw new Error('unknown actor command');
    process.stdout.write(JSON.stringify({ op, ok: true, ...result, elapsedMs: performance.now() - start, resources: process.resourceUsage() }) + '\n');
  } catch (error) {
    process.stdout.write(JSON.stringify({ op, ok: false, code: error.code, message: error.message, elapsedMs: performance.now() - start, resources: process.resourceUsage() }) + '\n');
  }
});
