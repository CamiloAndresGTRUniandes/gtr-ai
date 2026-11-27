import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, readdirSync, readlinkSync, realpathSync, statSync, statfsSync, symlinkSync, writeFileSync } from 'node:fs';
import { release } from 'node:os';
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
assert.equal(process.platform, 'linux'); assert.equal(process.arch, 'x64');
assert.deepEqual(Object.keys(process.env).sort(), ['HOME', 'PATH', 'TMPDIR', 'XDG_CACHE_HOME', 'XDG_CONFIG_HOME']);
const root = validateScratchRoot(process.env.TMPDIR, scratchParent, 'gtr-crv-wp03-recovery.');
assertScratchFilesystem(statfsSync(root).type);
for (const [key, directory] of [['HOME', 'home'], ['XDG_CONFIG_HOME', 'config'], ['XDG_CACHE_HOME', 'cache']]) {
  assert.equal(process.env[key], join(root, directory)); mkdirSync(process.env[key], { mode: 0o700 });
}
assert.deepEqual(readFileSync('/proc/net/dev', 'utf8').trim().split('\n').slice(2).map(line => line.split(':')[0].trim()), ['lo']);
assert.equal(readFileSync('/proc/net/route', 'utf8').trim().split('\n').length, 1);
assert.equal(sha(readFileSync(join(fixture, 'package-lock.json'))), lockDigest);
assert.equal(sha(readFileSync(join(source, '../../package-lock.json'))), lockDigest);
assert.equal(JSON.parse(readFileSync(join(fixture, 'node_modules/better-sqlite3/package.json'))).version, '12.11.1');
const work = join(root, 'source'); mkdirSync(work);
const sourceDigests = {};
for (const file of ['actor.mjs', 'contract.test.mjs', 'run.mjs', 'run.sh', 'README.md']) {
  cpSync(join(source, file), join(work, file)); sourceDigests[file] = sha(readFileSync(join(work, file)));
}
symlinkSync(join(fixture, 'node_modules'), join(work, 'node_modules'), 'dir');
assertContained(fixture, realpathSync(join(work, 'node_modules')));
const git = args => execFileSync('/usr/bin/git', ['-C', source, ...args], { encoding: 'utf8', env: process.env, timeout: 3000 }).trim();
const command = [process.execPath, '--test', '--test-concurrency=1', join(work, 'contract.test.mjs')];
const metadata = { platformProfile: bootstrap.platformProfile, fixtureIdentity, toolchain, cycle: 'core-runtime-validation', scope: 'T16 Apply public contracts, not independent Verify',
  sourceRevision: git(['rev-parse', 'HEAD']), dirtyStatus: git(['status', '--short']), sourceDigests, command,
  invocation: ['bash', 'spikes/core-runtime-validation/platform/experiments/wp03-recovery/run.sh',
    '--fixture', fixture, '--scratch-parent', scratchParent, '--platform-profile', bootstrap.platformProfile],
  environment: { node: process.version, versions: process.versions, os: release(), arch: process.arch,
    workspace: source, scratch: root, filesystemType: statfsSync(root).type, fixture, lockDigest,
    networkNamespace: readlinkSync('/proc/self/ns/net'), env: process.env,
    bindingVersion: '12.11.1', nativeAddonDigest: sha(readFileSync(join(fixture, 'node_modules/better-sqlite3/build/Release/better_sqlite3.node'))),
    inheritedLimits: readFileSync('/proc/self/limits', 'utf8') },
  limits: { outerSeconds: 60, suiteMilliseconds: 50000, testMilliseconds: 12000, actorMilliseconds: 12000, maxBufferBytes: 4194304 },
  started: new Date().toISOString() };
writeFileSync(join(root, 'run-start.json'), JSON.stringify(metadata, null, 2) + '\n');
const start = performance.now();
const r = spawnSync(command[0], command.slice(1), { cwd: work, env: process.env, encoding: 'utf8', timeout: 50000, killSignal: 'SIGKILL', maxBuffer: 4194304 });
writeFileSync(join(root, 'stdout.txt'), r.stdout ?? ''); writeFileSync(join(root, 'stderr.txt'), r.stderr ?? '');
Object.assign(metadata, { ended: new Date().toISOString(), durationMs: performance.now() - start,
  exit: r.status, signal: r.signal, timeout: r.error?.code === 'ETIMEDOUT', error: r.error?.message ?? null,
  supervisorResources: process.resourceUsage(), limitations: ['Parent must rerun exact revision and retain canonical evidence',
    'Selected platform profile only; process SIGKILL is not power-loss testing', 'No comparative benchmark, node:sqlite, retrieval or full WP-03 claim'],
  cleanup: 'Tracked actors reaped by test teardown; private databases and raw evidence intentionally retained; no deletion' });
metadata.fixtureAfterDigest = assertFixtureUnchanged(fixture, fixtureIdentity.digest);
writeFileSync(join(root, 'run.json'), JSON.stringify(metadata, null, 2) + '\n');
const artifacts = [...readdirSync(root).filter(name => /^(actor-\d+\.json|run(-start)?\.json|std(out|err)\.txt)$/.test(name)), ...Object.keys(sourceDigests).map(file => `source/${file}`)];
writeFileSync(join(root, 'SHA256SUMS'), artifacts.map(file => `${sha(readFileSync(join(root, file)))}  ${file}\n`).join(''));
process.stdout.write(r.stdout ?? ''); process.stderr.write(r.stderr ?? '');
console.log(JSON.stringify({ root, exit: r.status, signal: r.signal, timeout: metadata.timeout }));
process.exitCode = r.status === 0 && !r.error && !r.signal ? 0 : 1;
