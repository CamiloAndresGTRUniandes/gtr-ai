import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import Database from 'better-sqlite3';
import * as vec from 'sqlite-vec';

// Public experimental CLI. Both real bindings run the exact same synthetic SQL.
const backend = process.argv[2];
assert.equal(process.argv.length, 3, 'Expected exactly one backend argument');
assert.ok(['better-sqlite3', 'node:sqlite'].includes(backend), 'Unsupported backend');
assert.equal(process.version, 'v24.22.3');
// Read fixture metadata through the same local linkage used for imports; sqlite-vec
// intentionally does not export its package.json as a package subpath.
const version = name => JSON.parse(readFileSync(new URL(`./node_modules/${name}/package.json`, import.meta.url), 'utf8')).version;
assert.equal(version('better-sqlite3'), '12.11.1');
assert.equal(version('sqlite-vec'), '0.1.9');
const db = backend === 'better-sqlite3' ? new Database(':memory:')
  : new DatabaseSync(':memory:', { allowExtension: true });
try {
  vec.load(db);
  const sqliteVersion = db.prepare('SELECT sqlite_version() AS version').get().version;
  const extensionVersion = db.prepare('SELECT vec_version() AS version').get().version;
  db.exec('CREATE VIRTUAL TABLE documents USING fts5(content); CREATE VIRTUAL TABLE vectors USING vec0(embedding float[3]);');
  const insertDocument = db.prepare('INSERT INTO documents(rowid,content) VALUES (?,?)');
  const insertVector = db.prepare('INSERT INTO vectors(rowid,embedding) VALUES (?,?)');
  const documents = ['synthetic amber archive', 'synthetic cobalt ledger', 'synthetic jade notes'];
  const vectors = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  documents.forEach((content, index) => {
    const rowid = BigInt(index + 1);
    insertDocument.run(rowid, content);
    insertVector.run(rowid, JSON.stringify(vectors[index]));
  });
  // Normalize row object prototypes only; retain the real numeric distances.
  const plain = rows => rows.map(row => ({ ...row }));
  const ftsQuery = db.prepare('SELECT rowid,content FROM documents WHERE documents MATCH ? ORDER BY rowid');
  const fts = { positive: plain(ftsQuery.all('amber')), negative: plain(ftsQuery.all('missingtoken')),
    count: db.prepare('SELECT count(*) AS count FROM documents').get().count };
  const query = db.prepare('SELECT rowid,distance FROM vectors WHERE embedding MATCH ? AND k=2 ORDER BY distance');
  const nearest = () => plain(query.all(JSON.stringify([0.9, 0.1, 0])));
  const rowids = () => db.prepare('SELECT rowid FROM vectors ORDER BY rowid').all().map(row => row.rowid);
  const count = () => db.prepare('SELECT count(*) AS count FROM vectors').get().count;
  const rejected = [];
  for (const input of ['not-an-integer', 1.5]) {
    const beforeCount = count();
    const beforeRows = rowids();
    let error = null;
    try { insertVector.run(input, JSON.stringify([0.9, 0.1, 0])); }
    catch (failure) { error = failure.message; }
    rejected.push({ input, error, beforeCount, afterCount: count(), beforeRows,
      afterRows: rowids(), afterNearest: nearest() });
  }
  console.log(JSON.stringify({ backend, bindingVersion: backend === 'better-sqlite3' ? version(backend) : process.versions.node,
    sqliteVersion, extensionPackageVersion: version('sqlite-vec'), extensionVersion,
    fts, rowids: rowids(), rejected, nearest: nearest() }));
} finally {
  db.close();
}
