import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readlinkSync, realpathSync, statSync,
  statfsSync, symlinkSync, writeFileSync } from 'node:fs';
import { release, arch } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';

const source = dirname(fileURLToPath(import.meta.url));
import { readRunnerBootstrap, assertProfile, assertScratchFilesystem, validateFixture,
  validateScratchParent, assertFixtureUnchanged, toolchainIdentity, assertContained, assertSeparatePaths, validateScratchRoot } from '../runner-bootstrap.mjs';
const bootstrap = readRunnerBootstrap(process.argv.slice(2));
assert.equal(bootstrap.runnerArgs.length, 0);
assertProfile(bootstrap.platformProfile, { release: release() });
if (bootstrap.platformProfile === 'wsl2') assert.match(release(), /microsoft.*WSL2/i);
const scratchParent = validateScratchParent(bootstrap.scratchParent);
const fixtureIdentity = validateFixture({ fixture: bootstrap.fixture, platformRoot: join(source, '../..'),
  expectedLockSha256: '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455' });
const fixture = fixtureIdentity.realpath;
assertSeparatePaths(fixture, scratchParent);
const toolchain = toolchainIdentity();
const lockDigest = '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal(process.version, 'v24.22.3');
assert.equal(process.platform, 'linux');
assert.equal(arch(), 'x64');
assert.deepEqual(Object.keys(process.env).sort(),
  ['HOME', 'PATH', 'TMPDIR', 'XDG_CACHE_HOME', 'XDG_CONFIG_HOME']);
const root = validateScratchRoot(process.env.TMPDIR, scratchParent, 'gtr-crv-wp03-storage.');
assertScratchFilesystem(statfsSync(root).type);
for (const [key, directory] of [['HOME', 'home'], ['XDG_CONFIG_HOME', 'config'], ['XDG_CACHE_HOME', 'cache']]) {
  assert.equal(process.env[key], join(root, directory));
  mkdirSync(process.env[key], { mode: 0o700 });
}
assert.deepEqual(readFileSync('/proc/net/dev', 'utf8').trim().split('\n').slice(2)
  .map(line => line.split(':')[0].trim()), ['lo']);
assert.equal(readFileSync('/proc/net/route', 'utf8').trim().split('\n').length, 1);
assert.equal(sha(readFileSync(join(fixture, 'package-lock.json'))), lockDigest);
assert.equal(sha(readFileSync(join(source, '../../package-lock.json'))), lockDigest);
assert.equal(JSON.parse(readFileSync(join(fixture, 'node_modules/better-sqlite3/package.json'))).version, '12.11.1');
const work = join(root, 'source');
mkdirSync(work);
const sourceDigests = {};
for (const file of ['probe.mjs', 'contract.test.mjs', 'run.mjs', 'README.md']) {
  cpSync(join(source, file), join(work, file));
  sourceDigests[file] = sha(readFileSync(join(work, file)));
}
symlinkSync(join(fixture, 'node_modules'), join(work, 'node_modules'), 'dir');
assertContained(fixture, realpathSync(join(work, 'node_modules')));
const git = args => execFileSync('/usr/bin/git', ['-C', source, ...args],
  { encoding: 'utf8', env: process.env, timeout: 3000 }).trim();
const command = [process.execPath, '--disable-warning=ExperimentalWarning', '--test',
  '--test-concurrency=1', join(work, 'contract.test.mjs')];
const metadata = { platformProfile: bootstrap.platformProfile, fixtureIdentity, toolchain, cycle: 'core-runtime-validation', scope: 'T14 Apply public self-tests only',
  sourceRevision: git(['rev-parse', 'HEAD']), dirtyStatus: git(['status', '--short']), sourceDigests,
  command, standaloneCommand: readFileSync(join(work, 'README.md'), 'utf8').split('```sh\n')[1].split('\n```')[0],
  environment: { node: process.version, versions: process.versions, os: release(), arch: arch(),
    workspace: source, scratch: root, filesystemType: statfsSync(root).type, fixture, lockDigest,
    networkNamespace: readlinkSync('/proc/self/ns/net'), env: process.env,
    nativeAddonDigest: sha(readFileSync(join(fixture, 'node_modules/better-sqlite3/build/Release/better_sqlite3.node'))) },
  limits: { outerSeconds: 60, outerKillGraceSeconds: 5, testMilliseconds: 30000,
    childMilliseconds: 15000, maxBufferBytes: 1048576,
    inherited: readFileSync('/proc/self/limits', 'utf8') },
  started: new Date().toISOString() };
console.log(`Retained private run: ${root}`);
writeFileSync(join(root, 'run-start.json'), JSON.stringify(metadata, null, 2) + '\n');
const start = process.hrtime.bigint();
const result = spawnSync(command[0], command.slice(1), {
  cwd: work, env: process.env, encoding: 'utf8', timeout: 30000, maxBuffer: 1048576,
});
writeFileSync(join(root, 'stdout.txt'), result.stdout ?? '');
writeFileSync(join(root, 'stderr.txt'), result.stderr ?? '');
Object.assign(metadata, { ended: new Date().toISOString(),
  durationMs: Number(process.hrtime.bigint() - start) / 1e6,
  exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT',
  error: result.error?.message ?? null, supervisorResources: process.resourceUsage(),
  cleanup: 'Connections closed by probe finally blocks; all scratch and failed evidence retained; no deletion',
  limitations: ['Not independent Verify', 'No contention, crash, cross-process, saver or retrieval evidence',
    'Parent retains exact-revision evidence in canonical directories; this run uses dirty source digests'] });
metadata.fixtureAfterDigest = assertFixtureUnchanged(fixture, fixtureIdentity.digest);
writeFileSync(join(root, 'run.json'), JSON.stringify(metadata, null, 2) + '\n');
writeFileSync(join(root, 'SHA256SUMS'), ['run-start.json', 'run.json', 'stdout.txt', 'stderr.txt',
  ...Object.keys(sourceDigests).map(file => `source/${file}`)]
  .map(file => `${sha(readFileSync(join(root, file)))}  ${file}\n`).join(''));
process.stdout.write(result.stdout ?? '');
process.stderr.write(result.stderr ?? '');
console.log(JSON.stringify({ root, exit: result.status, signal: result.signal, timeout: metadata.timeout }));
process.exitCode = result.status === 0 && !result.error && !result.signal ? 0 : 1;
