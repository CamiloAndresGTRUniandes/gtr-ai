import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, realpathSync, statfsSync, symlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import os from 'node:os';

import { readRunnerBootstrap, assertProfile, assertScratchFilesystem, validateFixture,
  validateScratchParent, assertFixtureUnchanged, toolchainIdentity, assertContained, assertSeparatePaths, validateScratchRoot } from '../runner-bootstrap.mjs';
const bootstrap = readRunnerBootstrap(process.argv.slice(2));
assert.ok(bootstrap.runnerArgs.length >= 2 && bootstrap.runnerArgs.length <= 3);
const [root, stage, pattern = '.*'] = bootstrap.runnerArgs;
assertProfile(bootstrap.platformProfile, { release: os.release() });
if (bootstrap.platformProfile === 'wsl2') assert.match(os.release(), /WSL2/i);
const scratchParent = validateScratchParent(bootstrap.scratchParent);
assert.equal(process.version, 'v24.22.3');
assert.equal(process.platform, 'linux');
assert.equal(process.arch, 'x64');
assert.ok(Object.values(os.networkInterfaces()).flat().every(address => address.internal));
validateScratchRoot(root, scratchParent, 'gtr-crv-wp03-retrieval.');
assert.match(stage, /^[A-Za-z0-9-]+$/);
const source = dirname(fileURLToPath(import.meta.url));
const fixtureIdentity = validateFixture({ fixture: bootstrap.fixture, platformRoot: join(source, '../..'),
  expectedLockSha256: '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455' });
const fixture = fixtureIdentity.realpath;
assertSeparatePaths(fixture, scratchParent);
const toolchain = toolchainIdentity();
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const snapshot = join(root, 'source');
mkdirSync(snapshot, { mode: 0o700 });
for (const name of readdirSync(source)) {
  if (/\.(mjs|sh|md)$/.test(name)) copyFileSync(join(source, name), join(snapshot, name));
}
symlinkSync(join(fixture, 'node_modules'), join(snapshot, 'node_modules'), 'dir');
assertContained(fixture, realpathSync(join(snapshot, 'node_modules')));
const git = (...args) => {
  const result = spawnSync('/usr/bin/git', ['-C', source, ...args], { encoding: 'utf8', timeout: 5000 });
  assert.equal(result.status, 0);
  return result.stdout.trim();
};
const metadata = { platformProfile: bootstrap.platformProfile, fixtureIdentity, toolchain, stage, sourceRevision: git('rev-parse', 'HEAD'), sourceStatus: git('status', '--short'),
  workspace: process.cwd(), evidence: root, node: process.version, versions: process.versions,
  os: { type: os.type(), release: os.release(), arch: os.arch(), metadata: readFileSync('/etc/os-release', 'utf8') },
  filesystem: { root: statfsSync(root), workspace: statfsSync(source), expectedType: '0xef53 (ext4 family)' },
  fixture, identities: Object.fromEntries(['package.json', 'package-lock.json'].map(name => [name, hash(join(fixture, name))])),
  dependencies: Object.fromEntries(['better-sqlite3', 'sqlite-vec'].map(name => [name,
    JSON.parse(readFileSync(join(fixture, 'node_modules', name, 'package.json'), 'utf8')).version])),
  command: ['/usr/bin/node', '--disable-warning=ExperimentalWarning', '--test', `--test-name-pattern=${pattern}`, join(snapshot, 'contract.test.mjs')],
  start: new Date().toISOString(), limitations: ['Selected platform profile Apply only, not independent Verify.',
    'Synthetic serial warm-cache queries; no production performance or authorization/security-boundary claim.',
    'Project is a selected query scope, not caller authentication. No workflow checkpoints or saver database.',
    'Separate database per backend, sequential execution; SQLite versions differ; order/cache effects uncontrolled.'] };
assertScratchFilesystem(metadata.filesystem.root.type);
assertScratchFilesystem(metadata.filesystem.workspace.type);
assert.equal(metadata.identities['package-lock.json'], '784b2200236df8f7f00a4caf439b48db29a528821b4be6128141d55d47929455');
assert.equal(metadata.dependencies['better-sqlite3'], '12.11.1');
assert.equal(metadata.dependencies['sqlite-vec'], '0.1.9');
const start = performance.now();
const result = spawnSync(metadata.command[0], metadata.command.slice(1), {
  encoding: 'utf8', timeout: 45000, maxBuffer: 4 * 1024 * 1024, env: process.env });
writeFileSync(join(root, 'test.stdout'), result.stdout ?? '');
writeFileSync(join(root, 'test.stderr'), result.stderr ?? '');
Object.assign(metadata, { end: new Date().toISOString(), durationMs: performance.now() - start,
  exit: result.status, signal: result.signal, timeout: result.error?.code === 'ETIMEDOUT', error: result.error?.message ?? null });
metadata.fixtureAfterDigest = assertFixtureUnchanged(fixture, fixtureIdentity.digest);
writeFileSync(join(root, 'result.json'), JSON.stringify(metadata, null, 2) + '\n');
const files = ['test.stdout', 'test.stderr', 'result.json', ...readdirSync(snapshot).filter(name => name !== 'node_modules').map(name => `source/${name}`)];
writeFileSync(join(root, 'SHA256SUMS'), files.map(name => `${hash(join(root, name))}  ${name}\n`).join(''));
console.log(JSON.stringify({ root, stage, exit: result.status, signal: result.signal, timeout: metadata.timeout, durationMs: metadata.durationMs }));
process.exitCode = result.status ?? 1;
