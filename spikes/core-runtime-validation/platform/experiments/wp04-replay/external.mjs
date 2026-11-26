// Independent process and database. No workflow checkpoint access.
import Database from 'better-sqlite3';
const [mode, scenario, number] = process.argv.slice(2);
const db = new Database('external.sqlite');
db.pragma('journal_mode = WAL'); db.pragma('synchronous = FULL');
db.exec('CREATE TABLE IF NOT EXISTS attempts (number INTEGER PRIMARY KEY, status TEXT NOT NULL); CREATE TABLE IF NOT EXISTS effects (operation TEXT PRIMARY KEY)');
let output;
try {
  if (mode === 'execute') {
    output = db.transaction(() => {
      const status = scenario === 'failure' && Number(number) === 1 ? 'failure' : scenario === 'unknown' ? 'unknown' : 'success';
      db.prepare('INSERT INTO attempts VALUES (?, ?)').run(Number(number), status);
      if (status === 'success') db.prepare('INSERT OR IGNORE INTO effects VALUES (?)').run('operation-T9');
      return { status };
    })();
  } else if (mode === 'reconcile') {
    output = { status: db.prepare('SELECT status FROM attempts ORDER BY number DESC LIMIT 1').get()?.status ?? 'unknown' };
  } else if (mode === 'read') {
    output = { protectedCount: db.prepare('SELECT count(*) AS n FROM effects').get().n, externalAttempts: db.prepare('SELECT count(*) AS n FROM attempts').get().n };
  } else throw new Error('invalid external command');
} finally { db.close(); }
process.stdout.write(JSON.stringify(output) + '\n');
