import assert from 'node:assert/strict';
import { cpSync, mkdirSync, readFileSync, realpathSync, readlinkSync, statfsSync, symlinkSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { release } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const source = dirname(fileURLToPath(import.meta.url)), root = realpathSync(process.argv[2]);
const fixture = '/tmp/gtr-crv-wp01.aATgmHbk/frozen';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
assert.match(root, /^\/tmp\/gtr-crv-wp04-replay\.[A-Za-z0-9]+$/);
assert.equal(process.version, 'v24.22.3'); assert.match(release(), /WSL2/i);
assert.equal(statfsSync(root).type, 0xef53); assert.equal(statfsSync(source).type, 0xef53);
assert.deepEqual(readFileSync('/proc/net/dev', 'utf8').trim().split('\n').slice(2).map(x => x.split(':')[0].trim()), ['lo']);
assert.equal(readFileSync('/proc/net/route', 'utf8').trim().split('\n').length, 1);
assert.deepEqual(Object.keys(process.env).sort(), ['HOME','PATH','TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME','XDG_DATA_HOME']);
for (const key of ['HOME','TMPDIR','XDG_CACHE_HOME','XDG_CONFIG_HOME','XDG_DATA_HOME']) assert.ok(process.env[key].startsWith(root + '/'));
const lockDigest = sha(readFileSync(join(fixture, 'package-lock.json')));
assert.equal(lockDigest, '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455');
assert.equal(sha(readFileSync(join(source, '../../package-lock.json'))), lockDigest);
const work = join(root, 'source'); mkdirSync(work);
const sourceDigests = {};
for (const entry of readdirSync(source, { withFileTypes: true })) if (entry.isFile()) {
  cpSync(join(source, entry.name), join(work, entry.name)); sourceDigests[entry.name] = sha(readFileSync(join(source, entry.name)));
}
symlinkSync(join(fixture, 'node_modules'), join(work, 'node_modules'), 'dir');
const git = args => execFileSync('/usr/bin/git', ['-C', source, ...args], { env: process.env, encoding: 'utf8' }).trim();
const metadata = { scope: 'T9 S11/S13 local Apply; not independent Verify', sourceRevision: git(['rev-parse','HEAD']), dirtyStatus: git(['status','--short']), sourceDigests,
  environment: { node: process.version, versions: process.versions, os: release(), workspace: source, scratch: root, filesystemType: statfsSync(root).type, fixture, lockDigest,
    bindingSha256: sha(readFileSync(join(fixture, 'node_modules/better-sqlite3/build/Release/better_sqlite3.node'))),
    packages: Object.fromEntries(['@langchain/langgraph','@langchain/langgraph-checkpoint-sqlite','better-sqlite3','zod'].map(name => [name, JSON.parse(readFileSync(join(fixture, 'node_modules', name, 'package.json'))).version])),
    networkNamespace: readlinkSync('/proc/self/ns/net'), env: process.env, limits: readFileSync('/proc/self/limits','utf8') }, started: new Date().toISOString() };
writeFileSync(join(root, 'run.json'), JSON.stringify(metadata, null, 2));
const args = ['--test','--test-concurrency=1',join(work,'contract.test.mjs')], start = performance.now();
const result = spawnSync(process.execPath, args, { cwd: root, env: process.env, encoding: 'utf8', timeout: 165000, killSignal: 'SIGKILL', maxBuffer: 4194304 });
for (const stream of ['stdout','stderr']) writeFileSync(join(root, `${stream}.txt`), result[stream] ?? '');
Object.assign(metadata, { command: [process.execPath,...args], ended: new Date().toISOString(), durationMs: performance.now() - start, exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT', error: result.error?.message ?? null });
writeFileSync(join(root,'run.json'), JSON.stringify(metadata,null,2) + '\n');
const manifest = [];
function collect(dir, prefix = '') { for (const entry of readdirSync(dir, { withFileTypes:true })) {
  if (entry.isSymbolicLink() || (!prefix && (entry.name.startsWith('outer') || entry.name === 'resources.txt'))) continue;
  const relative = prefix + entry.name;
  if (entry.isDirectory()) collect(join(dir,entry.name), relative + '/'); else manifest.push(`${sha(readFileSync(join(dir,entry.name)))}  ${relative}`);
} }
collect(root); writeFileSync(join(root,'SHA256SUMS'),manifest.sort().join('\n')+'\n');
process.stdout.write(result.stdout ?? ''); process.stderr.write(result.stderr ?? '');
process.exitCode = result.status === 0 && !result.signal && !result.error ? 0 : 1;
