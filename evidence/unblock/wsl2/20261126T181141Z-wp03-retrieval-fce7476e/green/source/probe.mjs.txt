import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import Database from 'better-sqlite3';
import * as vec from 'sqlite-vec';

const [backend, filename] = process.argv.slice(2);
assert.equal(process.argv.length, 4);
assert.ok(['better-sqlite3', 'node:sqlite'].includes(backend));
assert.equal(process.version, 'v24.22.3');
const version = name => JSON.parse(readFileSync(new URL(`./node_modules/${name}/package.json`, import.meta.url))).version;
assert.equal(version('better-sqlite3'), '12.11.1');
assert.equal(version('sqlite-vec'), '0.1.9');
const open = () => backend === 'better-sqlite3' ? new Database(filename)
  : new DatabaseSync(filename, { allowExtension: true });
let db = open();
const start = performance.now();
const before = { cpu: process.cpuUsage(), memory: process.memoryUsage() };
try {
  vec.load(db);
  db.exec(`CREATE TABLE documents(id INTEGER PRIMARY KEY, project INTEGER NOT NULL, content TEXT NOT NULL);
    CREATE VIRTUAL TABLE search USING fts5(content);
    CREATE VIRTUAL TABLE vectors USING vec0(project INTEGER PARTITION KEY, embedding float[3]);
    BEGIN`);
  const document = db.prepare('INSERT INTO documents VALUES (?,?,?)');
  const text = db.prepare('INSERT INTO search(rowid,content) VALUES (?,?)');
  const vector = db.prepare('INSERT INTO vectors(rowid,project,embedding) VALUES (?,?,?)');
  // Identical deterministic data for each backend. Foreign row 1 is the best global hit.
  for (let i = 1; i <= 256; i++) {
    const project = i <= 128 ? 2 : 1;
    const content = i === 1 ? 'beacon '.repeat(32).trim() : `beacon synthetic document ${i}`;
    const embedding = [i === 1 ? 0 : i / 256, 0, 0];
    document.run(BigInt(i), project, content);
    text.run(BigInt(i), content);
    vector.run(BigInt(i), BigInt(project), JSON.stringify(embedding));
  }
  db.exec('COMMIT');
  db.close();
  db = open();
  vec.load(db);
  const plain = rows => rows.map(row => ({ ...row }));
  const matchText = db.prepare(`SELECT d.id,d.project,d.content
    FROM search JOIN documents d ON d.id=search.rowid
    WHERE search MATCH ? AND d.project=? ORDER BY bm25(search),d.id LIMIT 3`);
  const matchVector = db.prepare(`SELECT v.rowid AS id,d.project,d.content,v.distance
    FROM vectors v JOIN documents d ON d.id=v.rowid AND d.project=v.project
    WHERE v.embedding MATCH ? AND v.project=? AND k=3 ORDER BY v.distance`);
  const fts = project => plain(matchText.all('beacon', BigInt(project)));
  const nearest = project => plain(matchVector.all('[0,0,0]', BigInt(project)));
  const global = {
    fts: db.prepare(`SELECT rowid AS id FROM search WHERE search MATCH 'beacon' ORDER BY bm25(search),rowid LIMIT 1`).get().id,
    vector: db.prepare(`SELECT rowid AS id FROM vectors WHERE embedding MATCH '[0,0,0]' AND k=1`).get().id,
  };
  const counts = () => ({ documents: db.prepare('SELECT count(*) AS n FROM documents').get().n,
    fts: db.prepare('SELECT count(*) AS n FROM search').get().n,
    vectors: db.prepare('SELECT count(*) AS n FROM vectors').get().n,
    changes: db.prepare('SELECT total_changes() AS n').get().n });
  const initial = counts();
  const results = { fts: { selected: fts(1), other: fts(2), absent: fts(99) },
    vector: { selected: nearest(1), other: nearest(2), absent: nearest(99) } };
  const workload = [['fts', fts], ['vector', nearest]];
  const samples = [];
  const benchmark = { workload: 'alternating prepared project-scoped FTS5 and vec0 top-3; warm reopened connection; serial',
    dataset: { rows: 256, projects: 2, rowsPerProject: 128, dimensions: 3, k: 3 },
    warmupPairs: 5, measuredPairs: 20, samples };
  for (let i = 0; i < benchmark.warmupPairs; i++) {
    for (const [, query] of workload) query(1);
  }
  for (let index = 0; index < benchmark.measuredPairs; index++) {
    for (const [mode, query] of workload) {
      const started = performance.now();
      const rows = query(1);
      const ms = performance.now() - started;
      samples.push({ mode, index, ms, ids: rows.map(({ id }) => id) });
    }
  }
  console.log(JSON.stringify({ backend, node: process.version, binding: version('better-sqlite3'),
    extension: version('sqlite-vec'), sqlite: db.prepare('SELECT sqlite_version() AS v').get().v,
    vec: db.prepare('SELECT vec_version() AS v').get().v,
    global, results, initial, final: counts(), benchmark,
    resources: { elapsedMs: performance.now() - start, cpuMicros: process.cpuUsage(before.cpu),
      memoryBefore: before.memory, memoryAfter: process.memoryUsage(), maxRssKiB: process.resourceUsage().maxRSS,
      databaseBytes: statSync(filename).size }, integrity: db.prepare('PRAGMA integrity_check').get().integrity_check }));
} finally { db.close(); }
