import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, realpathSync, readlinkSync, statfsSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { release } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';

const source = dirname(fileURLToPath(import.meta.url));
import { readRunnerBootstrap, assertProfile, assertScratchFilesystem, validateFixture,
  validateScratchParent, assertFixtureUnchanged, toolchainIdentity, assertContained, assertSeparatePaths, validateScratchRoot } from '../runner-bootstrap.mjs';
const bootstrap = readRunnerBootstrap(process.argv.slice(2));
assert.equal(bootstrap.runnerArgs.length, 1);
assertProfile(bootstrap.platformProfile, { release: release() });
if (bootstrap.platformProfile === 'wsl2') assert.match(release(), /WSL2/i);
const scratchParent = validateScratchParent(bootstrap.scratchParent);
const fixtureIdentity = validateFixture({ fixture: bootstrap.fixture, platformRoot: join(source, '../..'),
  expectedLockSha256: '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455' });
const fixture = fixtureIdentity.realpath;
assertSeparatePaths(fixture, scratchParent);
const toolchain = toolchainIdentity();
const root = validateScratchRoot(bootstrap.runnerArgs[0], scratchParent, 'gtr-crv-wp03-saver.');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal(process.version, 'v24.22.3');
assert.equal(process.platform, 'linux');
assert.equal(process.arch, 'x64');
assertScratchFilesystem(statfsSync(root).type);
assertScratchFilesystem(statfsSync(source).type);
assert.deepEqual(readFileSync('/proc/net/dev', 'utf8').trim().split('\n').slice(2).map(x => x.split(':')[0].trim()), ['lo']);
assert.equal(readFileSync('/proc/net/route', 'utf8').trim().split('\n').length, 1);
assert.deepEqual(Object.keys(process.env).sort(), ['HOME', 'PATH', 'TMPDIR', 'XDG_CACHE_HOME', 'XDG_CONFIG_HOME', 'XDG_DATA_HOME']);
for (const key of ['HOME', 'TMPDIR', 'XDG_CACHE_HOME', 'XDG_CONFIG_HOME', 'XDG_DATA_HOME']) assert.ok(process.env[key].startsWith(root + '/'));
const lockDigest = sha(readFileSync(join(fixture, 'package-lock.json')));
assert.equal(lockDigest, '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455');
assert.equal(sha(readFileSync(join(source, '../../package-lock.json'))), lockDigest);
const work = join(root, 'source');
mkdirSync(work);
const sourceDigests = {};
for (const name of ['run.sh', 'run.mjs', 'contract.test.mjs', 'child.mjs', 'supervisor.mjs', 'README.md']) {
  cpSync(join(source, name), join(work, name));
  sourceDigests[name] = sha(readFileSync(join(source, name)));
}
symlinkSync(join(fixture, 'node_modules'), join(work, 'node_modules'), 'dir');
assertContained(fixture, realpathSync(join(work, 'node_modules')));
const git = args => execFileSync('/usr/bin/git', ['-C', source, ...args], { env: process.env, encoding: 'utf8' }).trim();
const metadata = { platformProfile: bootstrap.platformProfile, fixtureIdentity, toolchain, cycle: 'core-runtime-validation', scope: 'T13 Apply self-check; not independent Verify',
  sourceRevision: git(['rev-parse', 'HEAD']), dirtyStatus: git(['status', '--short']), sourceDigests,
  standaloneCommand: ['bash', 'spikes/core-runtime-validation/platform/experiments/wp03-saver/run.sh',
    '--fixture', fixture, '--scratch-parent', scratchParent, '--platform-profile', bootstrap.platformProfile],
  environment: { node: process.version, versions: process.versions, os: release(), workspace: source,
    scratch: root, filesystemType: statfsSync(root).type, fixture, lockDigest,
    networkNamespace: readlinkSync('/proc/self/ns/net'), env: process.env,
    limits: readFileSync('/proc/self/limits', 'utf8') },
  cleanup: 'Connections explicitly closed; natural child exits required; all private scratch retained for parent; fixture read-only by convention, not OS mount',
  limits: { outerSeconds: 45, outerKillAfterSeconds: 2, suiteMs: 35000, childMs: 8000, streamBytes: 1048576 },
  started: new Date().toISOString() };
writeFileSync(join(root, 'run.json'), JSON.stringify(metadata, null, 2));
const start = performance.now();
const args = ['--test', '--test-concurrency=1', join(work, 'contract.test.mjs')];
const result = spawnSync(process.execPath, args, { cwd: root, env: process.env, encoding: 'utf8', timeout: 35000, killSignal: 'SIGKILL', maxBuffer: 1048576 });
writeFileSync(join(root, 'stdout.txt'), result.stdout ?? '');
writeFileSync(join(root, 'stderr.txt'), result.stderr ?? '');
Object.assign(metadata, { command: [process.execPath, ...args], ended: new Date().toISOString(), durationMs: performance.now() - start,
  exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT', error: result.error?.message ?? null });
metadata.fixtureAfterDigest = assertFixtureUnchanged(fixture, fixtureIdentity.digest);
writeFileSync(join(root, 'run.json'), JSON.stringify(metadata, null, 2) + '\n');
process.stdout.write(result.stdout ?? '');
process.stderr.write(result.stderr ?? '');
process.exitCode = result.status === 0 && !result.error && !result.signal ? 0 : 1;
