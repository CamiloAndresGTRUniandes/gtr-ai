import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, realpathSync,
  statfsSync, symlinkSync, writeFileSync } from 'node:fs';
import { release, platform, arch } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';

// No installation/build, model/provider calls, or writes to the fixture.
const source = dirname(fileURLToPath(import.meta.url));
import { readRunnerBootstrap, assertProfile, assertScratchFilesystem, validateFixture,
  validateScratchParent, assertFixtureUnchanged, toolchainIdentity, assertContained, assertSeparatePaths } from '../runner-bootstrap.mjs';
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
assert.equal(platform(), 'linux');
assert.equal(arch(), 'x64');
const interfaces = readFileSync('/proc/net/dev', 'utf8').trim().split('\n').slice(2)
  .map(line => line.split(':')[0].trim());
assert.deepEqual(interfaces, ['lo'], 'Require unshare -Urn with only isolated loopback');
assert.equal(readFileSync('/proc/net/route', 'utf8').trim().split('\n').length, 1,
  'Isolated namespace must have no IPv4 routes');
assert.deepEqual(Object.keys(process.env).sort(), ['PATH'], 'Use env -i PATH=/usr/bin:/bin');
assert.equal(sha(readFileSync(join(fixture, 'package-lock.json'))), lockDigest);
assert.equal(sha(readFileSync(join(source, '../../package-lock.json'))), lockDigest);
const lock = JSON.parse(readFileSync(join(fixture, 'package-lock.json'), 'utf8'));
for (const [name, version] of [['better-sqlite3', '12.11.1'], ['sqlite-vec', '0.1.9']]) {
  assert.equal(lock.packages[`node_modules/${name}`].version, version);
  assert.equal(JSON.parse(readFileSync(join(fixture, 'node_modules', name, 'package.json'))).version, version);
}
const scratch = mkdtempSync(join(scratchParent, 'gtr-crv-wp03-vector-'));
console.log(`Retained private run: ${scratch}`);
assertScratchFilesystem(statfsSync(scratch).type);
const work = join(scratch, 'source');
mkdirSync(work);
const sourceDigests = {};
for (const file of ['probe.mjs', 'contract.test.mjs', 'run.mjs', 'README.md']) {
  cpSync(join(source, file), join(work, file));
  sourceDigests[file] = sha(readFileSync(join(source, file)));
}
symlinkSync(join(fixture, 'node_modules'), join(work, 'node_modules'), 'dir');
assertContained(fixture, realpathSync(join(work, 'node_modules')));
for (const directory of ['home', 'tmp', 'config', 'cache']) mkdirSync(join(scratch, directory));
const env = { PATH: '/usr/bin:/bin', HOME: join(scratch, 'home'), TMPDIR: join(scratch, 'tmp'),
  XDG_CONFIG_HOME: join(scratch, 'config'), XDG_CACHE_HOME: join(scratch, 'cache') };
const args = ['--disable-warning=ExperimentalWarning', '--test', '--test-concurrency=1', join(work, 'contract.test.mjs')];
const started = new Date().toISOString();
const start = process.hrtime.bigint();
const result = spawnSync(process.execPath, args, { cwd: work, env, encoding: 'utf8', timeout: 30000,
  maxBuffer: 1024 * 1024 });
const ended = new Date().toISOString();
const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
// Keep raw suite output even when post-run fixture validation fails.
writeFileSync(join(scratch, 'stdout.txt'), result.stdout ?? '');
writeFileSync(join(scratch, 'stderr.txt'), result.stderr ?? '');
const fixtureAfterDigest = assertFixtureUnchanged(fixture, fixtureIdentity.digest);
const git = args => execFileSync('/usr/bin/git', ['-C', source, ...args], { encoding: 'utf8', env: process.env }).trim();
writeFileSync(join(scratch, 'run.json'), JSON.stringify({ platformProfile: bootstrap.platformProfile, fixtureIdentity, fixtureAfterDigest, toolchain, cycle: 'core-runtime-validation',
  scope: 'T12 initial WP-03 only; Apply self-check, not independent Verify',
  sourceRevision: git(['rev-parse', 'HEAD']), dirtyStatus: git(['status', '--short']), sourceDigests,
  environment: { node: process.version, versions: process.versions, os: release(), arch: arch(),
    workspace: realpathSync(work), filesystemType: statfsSync(work).type, fixture,
    networkNamespace: readlinkSync('/proc/self/ns/net'), lockDigest },
  command: [process.execPath, ...args], env, started, ended, durationMs,
  exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT',
  error: result.error?.message ?? null,
  limitations: ['Synthetic three-row in-memory workload; no persistence or benchmark claim',
    'No checkpoint saver, migrations, scoped retrieval, concurrency, backup, or platform matrix',
    'Parent must retain exact-revision evidence in canonical directories after review'] }, null, 2) + '\n');
process.stdout.write(result.stdout ?? '');
process.stderr.write(result.stderr ?? '');
console.log(JSON.stringify({ scratch, exit: result.status, signal: result.signal,
  timeout: result.error?.code === 'ETIMEDOUT', durationMs }));
process.exitCode = result.status === 0 && !result.error && !result.signal ? 0 : 1;
