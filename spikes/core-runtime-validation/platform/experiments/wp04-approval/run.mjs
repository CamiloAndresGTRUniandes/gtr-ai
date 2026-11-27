import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, readFileSync, realpathSync, readlinkSync, statfsSync, statSync, symlinkSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { release } from 'node:os';
import { execFileSync, spawnSync } from 'node:child_process';

import { readRunnerBootstrap, assertProfile, assertScratchFilesystem, validateFixture,
  validateScratchParent, validateScratchRoot, assertFixtureUnchanged, toolchainIdentity,
  assertContained, assertSeparatePaths } from '../runner-bootstrap.mjs';

const source = dirname(fileURLToPath(import.meta.url));
const bootstrap = readRunnerBootstrap(process.argv.slice(2));
assert.equal(bootstrap.runnerArgs.length, 1, 'Expected one scratch root argument');
const scratchParent = validateScratchParent(bootstrap.scratchParent);
const root = validateScratchRoot(bootstrap.runnerArgs[0], scratchParent, 'gtr-crv-wp04-approval.');
const fixtureIdentity = validateFixture({ fixture: bootstrap.fixture, platformRoot: join(source, '../..'),
  expectedLockSha256: '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455' });
const fixture = fixtureIdentity.realpath;
assertSeparatePaths(fixture, scratchParent);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal(process.version, 'v24.22.3');
assert.equal(process.platform, 'linux');
assert.equal(process.arch, 'x64');
assertProfile(bootstrap.platformProfile, { release: release() });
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
const binding = join(fixture, 'node_modules/better-sqlite3/build/Release/better_sqlite3.node');
const packages = ['@langchain/langgraph', '@langchain/langgraph-checkpoint-sqlite', 'better-sqlite3', 'zod'];
const metadata = { cycle: 'core-runtime-validation', scope: 'T17 S11/S13 Apply self-check; not independent Verify',
  sourceRevision: git(['rev-parse', 'HEAD']), dirtyStatus: git(['status', '--short']), sourceDigests,
  standaloneCommand: ['bash', 'spikes/core-runtime-validation/platform/experiments/wp04-approval/run.sh',
    '--fixture', fixture, '--scratch-parent', scratchParent, '--platform-profile', bootstrap.platformProfile]
    .map(arg => "'" + arg.replaceAll("'", "'\\''") + "'").join(' '),
  bootstrap: { platformProfile: bootstrap.platformProfile, scratchParent, fixture: fixtureIdentity, toolchain: toolchainIdentity() },
  environment: { node: process.version, versions: process.versions, os: release(), workspace: source, scratch: root,
    filesystemType: statfsSync(root).type, fixture, lockDigest, bindingSha256: sha(readFileSync(binding)),
    packages: Object.fromEntries(packages.map(name => [name, JSON.parse(readFileSync(join(fixture, 'node_modules', name, 'package.json'))).version])),
    networkNamespace: readlinkSync('/proc/self/ns/net'), env: process.env, limits: readFileSync('/proc/self/limits', 'utf8') },
  limits: { outerSeconds: 120, suiteMs: 110000, childMs: 8000, streamBytes: 1048576 }, started: new Date().toISOString() };
writeFileSync(join(root, 'run.json'), JSON.stringify(metadata, null, 2));
const start = performance.now();
const args = ['--test', '--test-concurrency=1', join(work, 'contract.test.mjs')];
let result;
try {
  result = spawnSync(process.execPath, args, { cwd: root, env: process.env, encoding: 'utf8', timeout: 110000, killSignal: 'SIGKILL', maxBuffer: 1048576 });
  // Keep raw suite output even when post-run fixture validation fails.
  writeFileSync(join(root, 'stdout.txt'), result.stdout ?? '');
  writeFileSync(join(root, 'stderr.txt'), result.stderr ?? '');
} finally {
  metadata.bootstrap.fixtureAfterDigest = assertFixtureUnchanged(fixture, fixtureIdentity.digest);
}
Object.assign(metadata, { command: [process.execPath, ...args], ended: new Date().toISOString(), durationMs: performance.now() - start,
  exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT', error: result.error?.message ?? null });
writeFileSync(join(root, 'run.json'), JSON.stringify(metadata, null, 2) + '\n');
// Independent scoped manifest of retained private observations; never traverse dependency symlink.
const manifest = [];
function collect(dir, prefix = '') {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isSymbolicLink() || (!prefix && (entry.name.startsWith('outer') || entry.name === 'resources.txt'))) continue;
    const relative = prefix + entry.name;
    if (entry.isDirectory()) collect(join(dir, entry.name), relative + '/');
    else manifest.push(`${sha(readFileSync(join(dir, entry.name)))}  ${relative}`);
  }
}
collect(root);
writeFileSync(join(root, 'SHA256SUMS'), manifest.sort().join('\n') + '\n');
process.stdout.write(result.stdout ?? '');
process.stderr.write(result.stderr ?? '');
process.exitCode = result.status === 0 && !result.error && !result.signal ? 0 : 1;
